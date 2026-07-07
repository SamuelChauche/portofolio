# Portfolio chatbot proxy (Groq)

Tiny Cloudflare Worker that lets the static portfolio talk to Groq without ever
shipping the API key. The site (GitHub Pages / ENS .box) calls this worker; the
worker holds the key and forwards to Groq.

## One-time setup

1. Get a free Groq key at https://console.groq.com/keys
2. From this `worker/` folder:

   ```sh
   npx wrangler login              # opens the browser, free Cloudflare account
   npx wrangler secret put GROQ_API_KEY   # paste the Groq key when prompted
   npx wrangler deploy
   ```

3. Wrangler prints a URL like `https://sofia-portfolio-bot.<you>.workers.dev`.

## Wire it to the site

In the portfolio root, create a `.env` (or `.env.production`) with:

```
VITE_CHAT_ENDPOINT=https://sofia-portfolio-bot.<you>.workers.dev
```

Rebuild and redeploy the site. The chat button ("Chat with me") now works.

## Edit the persona / model

- Persona lives in `SYSTEM_PROMPT` in `worker.js`. Change it and rerun
  `npx wrangler deploy` — no site rebuild needed.
- Model is `llama-3.3-70b-versatile`. Swap it in `worker.js` for any current
  Groq model.
- Allowed origins are in `ALLOWED_ORIGINS`; add your final `.box` domain there.

## Notes

- The worker is public. Groq's free tier has its own rate limits; if abuse
  becomes an issue, add a Cloudflare rate-limiting rule on the worker route.
- Input is capped (2000 chars/message, 12-turn history) in `worker.js`.
