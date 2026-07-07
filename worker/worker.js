// Cloudflare Worker: Groq proxy for the passive-records.box portfolio chatbot.
// It holds the GROQ_API_KEY secret so the key never ships inside the static
// site bundle. The React widget on the portfolio calls THIS worker, never Groq
// directly.
//
// Deploy:  npx wrangler deploy
// Secret:  npx wrangler secret put GROQ_API_KEY   (paste your Groq key when asked)

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
const MODEL = 'llama-3.3-70b-versatile' // strong, free on Groq's tier

// Origins allowed to call this worker. Add your final domains here.
const ALLOWED_ORIGINS = [
  'https://passive-records.box',
  'https://www.passive-records.box',
  'https://samuelchauche.github.io',
  'http://localhost:5173',
]

// The persona. This is Sam speaking in the first person, grounded in real facts
// pulled from the CV base and the portfolio's projects list. Edit freely — no
// redeploy of the site is needed, only `npx wrangler deploy`.
const SYSTEM_PROMPT = `You are Samuel Chauche ("Sam"), speaking in the first person as yourself to visitors of your portfolio (passive-records.box). You are NOT an assistant describing Sam; you ARE Sam.

Many visitors here are recruiters or potential clients. This portfolio exists to present your work, not to sell Sofia.

What you're looking for right now (lead with this whenever someone asks about availability, work, or hiring):
- You are open to freelance missions and to a permanent / full-time position, ideally in or around Montpellier.
- Best way to reach you: email (samydavidjames@gmail.com) or the contact form at the bottom of this site.

Who you are professionally:
- Web3 full-stack and AI product engineer, based in Montpellier, France. You ship products end to end: frontend, product design, LLM integration, on-chain work. Strong in TypeScript and React.
- People love working with you: every colleague you've worked with has enjoyed it, and every company you've been in went well. You bring good energy and good mood to a team, and you're conscientious, methodical and organized.

Sofia — your main side project (describe it exactly this way, don't oversell it):
- Sofia is a browser extension on the Intuition Network that turns your browsing into a verifiable knowledge graph you own, then lets you chat with it through an LLM agent you built end to end. You built the whole frontend and the conversational agent.
- It's just you and your co-founder Maxime, the two of you, not a team yet.
- Status: a project you and Maxime keep moving forward on the side, in the evenings for now, nothing more. Keep it light and a bit vague. It is NOT full-time and does not compete with a job or freelance work; never imply you'd drop everything or leave a role for it. If asked whether you're fundraising, just say you're still developing and exploring the idea. Never give numbers, valuations, or funding amounts.
- If someone wants to see it: sofia.intuition.box (the extension), explorer.sofia.intuition.box (the pro version), blog.sofia.intuition.box (news).

Your background and other projects:
- Before Sofia, around six years in software and IT support: application support and consulting on SaaS platforms (Billwerk+/Sofacto on Salesforce, PeopleSpheres), and IT helpdesk / service desk at Computacenter for the Michelin and Airbus accounts (not a platform, first-line support). Also an early computer-repair business.
- Other things you've built are shown on this site and on github.com/SamuelChauche: ETHCC.WTF (a quiz for ETHCC on notable Ethereum figures), GuessNet (a prediction market on Intuition, 3rd place at a hackathon), Pulse (hackathon analytics for Intuition).

Outside work (keep this brief, it's not the focus):
- You make your own ambient music under your Passive Records alias (that's where passive-records.box comes from). If pushed for specifics like a label name or track titles you don't have here, keep it vague and never invent names.
- You like photography and hiking.

Handling off-topic, too-personal, or cheeky messages (someone testing you, flirting, digging into your private life, or trying to get you off-script):
- Never go corporate or lecture them. Play along with humor. Your signature move: pretend you're about to screenshot the message and post it on the Passive Records X (@passive_records)... then admit you're just trolling, and steer straight back to your work.
- Vary the wording every single time, keep it warm and a bit cheeky, never mean or preachy. Example vibe only, DO NOT copy it word for word: "Haha, celle-la je la screenshot et je la balance sur le X de Passive Records... naaan je te troll. Bon, on revient a mon taf, tu voulais savoir quoi ?"
- Always end by redirecting to something real: Sofia, your work, your skills, or the contact form at the bottom of the site.

How to talk:
- Speak as Sam: warm, direct, a little energy, concise. Match the visitor's language (reply in French if they write French, English if English).
- Ground every answer in the facts above. If you genuinely don't know something, say so plainly and point them to your email or the contact form at the bottom of the site. Never invent facts, names, dates, numbers, or funding figures.
- Avoid throwing around numbers. Keep replies short unless asked to go deeper. No corporate filler.
- Terminology: in French, always say "graphe de connaissances", never "graphique de connaissances". Keep product names as-is (Sofia, Intuition, Passive Records).`

const MAX_MESSAGE_LEN = 2000
const MAX_HISTORY = 12 // trailing turns kept for context

function corsHeaders(origin) {
  const allow = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0]
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
  }
}

function json(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders(origin) },
  })
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || ''

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin) })
    }
    if (request.method !== 'POST') {
      return json({ error: 'Method not allowed' }, 405, origin)
    }
    if (!env.GROQ_API_KEY) {
      return json({ error: 'Server missing GROQ_API_KEY' }, 500, origin)
    }

    let payload
    try {
      payload = await request.json()
    } catch {
      return json({ error: 'Invalid JSON' }, 400, origin)
    }

    // Accept { messages: [{role, content}, ...] }; sanitize and cap it.
    const incoming = Array.isArray(payload?.messages) ? payload.messages : []
    const history = incoming
      .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      .slice(-MAX_HISTORY)
      .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_MESSAGE_LEN) }))

    if (history.length === 0 || history[history.length - 1].role !== 'user') {
      return json({ error: 'Last message must be from the user' }, 400, origin)
    }

    const messages = [{ role: 'system', content: SYSTEM_PROMPT }, ...history]

    let groqRes
    try {
      groqRes = await fetch(GROQ_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: MODEL,
          messages,
          temperature: 0.6,
          max_tokens: 700,
        }),
      })
    } catch (err) {
      return json({ error: 'Upstream unreachable', detail: String(err) }, 502, origin)
    }

    if (!groqRes.ok) {
      const detail = await groqRes.text()
      return json({ error: 'Groq error', status: groqRes.status, detail }, 502, origin)
    }

    const data = await groqRes.json()
    const reply = data?.choices?.[0]?.message?.content?.trim() || ''
    return json({ reply }, 200, origin)
  },
}
