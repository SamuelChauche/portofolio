import portrait from '../assets/portrait.jpg'
import reactLogo from '../assets/logos/react.svg'
import tsLogo from '../assets/logos/typescript.svg'
import nodeLogo from '../assets/logos/nodedotjs.svg'
import figmaLogo from '../assets/logos/figma.svg'
import claudeLogo from '../assets/logos/claude.svg'
import jiraLogo from '../assets/logos/jira.svg'
import notionLogo from '../assets/logos/notion.svg'
import framerLogo from '../assets/logos/framer.svg'
import linearLogo from '../assets/logos/linear.svg'
import tailwindLogo from '../assets/logos/tailwindcss.svg'
import githubLogo from '../assets/logos/github.svg'
import './Bento.css'

const tools = [
  { name: 'React', logo: reactLogo },
  { name: 'TypeScript', logo: tsLogo },
  { name: 'Node.js', logo: nodeLogo },
  { name: 'Figma', logo: figmaLogo },
  { name: 'Claude', logo: claudeLogo },
  { name: 'Jira', logo: jiraLogo },
  { name: 'Notion', logo: notionLogo },
  { name: 'Framer', logo: framerLogo },
  { name: 'Linear', logo: linearLogo },
  { name: 'Tailwind CSS', logo: tailwindLogo },
  { name: 'GitHub', logo: githubLogo },
]

const milestones = [
  'Sofia: an LLM agent over a knowledge graph you own, live in alpha',
  'AI-native workflow: agentic coding with Claude Code, custom skills and automations',
  'Regular hackathon builder, ETHGlobal Cannes 2025 and 2026',
  'Previously Application Support @ Billwerk+, Salesforce Ranger',
]

function Bento() {
  return (
    <>
      <section id="about" className="about">
        <div className="about__portrait field field--panel" data-reveal>
          <span className="label">About</span>
          <img src={portrait} alt="Portrait of Samuel Chauche" className="about__photo" />
          <p className="about__name">Product designer &amp; developer</p>
          <p className="about__role">
            I design the flows, write the copy, and ship the code.
          </p>
        </div>

        <div className="about__body field field--paper" data-reveal>
          <p className="about__lede">
            AI can fake almost anything. What it can&apos;t fake is human
            interaction, and that is exactly what I design for. I work as a product
            designer and developer, building products that carry real emotion
            instead of just generated output.
          </p>

          <div className="about__block">
            <span className="about__grouplabel">Tools &amp; stack</span>
            <ul className="about__stack">
              {tools.map((t) => (
                <li key={t.name} className="about__tool" title={t.name}>
                  <img src={t.logo} alt={t.name} loading="lazy" />
                </li>
              ))}
            </ul>
          </div>

          <div className="about__block">
            <span className="about__grouplabel">Contributions</span>
            <ul className="about__list">
              {milestones.map((m) => (
                <li key={m} className="about__milestone">{m}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  )
}

export default Bento
