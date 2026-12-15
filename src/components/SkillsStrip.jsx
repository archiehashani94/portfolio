import { useEffect, useRef, useState } from 'react'
import { Coins, Pause, Play } from 'lucide-react'
import {
  SiExpress,
  SiFastapi,
  SiGit,
  SiHuggingface,
  SiNextdotjs,
  SiNodedotjs,
  SiOpensourceinitiative,
  SiReact,
  SiSolana,
  SiTypescript,
  SiVercel,
} from 'react-icons/si'
import './SkillsStrip.css'

const SOLANA_GRADIENT_ID = 'skills-solana-gradient'

const TOP_ROW = [
  { name: 'TypeScript', Icon: SiTypescript, color: '#3178C6' },
  { name: 'React', Icon: SiReact, color: '#61DAFB' },
  { name: 'Next.js', Icon: SiNextdotjs, color: '#000000' },
  { name: 'Node.js', Icon: SiNodedotjs, color: '#5FA04E' },
  { name: 'Express.js', Icon: SiExpress, color: '#000000' },
  { name: 'FastAPI', Icon: SiFastapi, color: '#009688' },
]

const BOTTOM_ROW = [
  { name: 'Solana', Icon: SiSolana, color: `url(#${SOLANA_GRADIENT_ID})` },
  { name: 'DeFi', Icon: Coins, color: '#F2A93B' },
  { name: 'Git & GitHub', Icon: SiGit, color: '#F05032' },
  { name: 'Open source', Icon: SiOpensourceinitiative, color: '#3DA639' },
  { name: 'Vercel', Icon: SiVercel, color: '#000000' },
  { name: 'Hugging Face', Icon: SiHuggingface, color: '#FFD21E' },
]

/** How many copies of a set are needed so the row never shows a gap. */
function useCopies(rowRef, setRef) {
  const [copies, setCopies] = useState(3)

  useEffect(() => {
    const row = rowRef.current
    const set = setRef.current
    if (!row || !set) return undefined

    const update = () => {
      const setWidth = set.offsetWidth
      if (!setWidth) return
      setCopies(Math.max(2, Math.ceil(row.clientWidth / setWidth) + 1))
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(row)
    return () => observer.disconnect()
  }, [rowRef, setRef])

  return copies
}

function Skill({ name, Icon, color }) {
  // Lucide icons are stroked, react-icons brand marks are filled.
  const iconProps = Icon === Coins ? { color, strokeWidth: 2 } : { fill: color }

  return (
    <li className="skills-strip__skill">
      <span className="skills-strip__logo">
        <Icon className="skills-strip__icon" aria-hidden="true" focusable="false" {...iconProps} />
      </span>
      <span className="skills-strip__name">{name}</span>
    </li>
  )
}

function SkillsRow({ label, skills, direction }) {
  const rowRef = useRef(null)
  const firstSetRef = useRef(null)
  const copies = useCopies(rowRef, firstSetRef)

  return (
    <div className="skills-strip__row" ref={rowRef}>
      <div className={`skills-strip__track skills-strip__track--${direction}`}>
        {Array.from({ length: copies }, (_, copy) => (
          <ul
            key={copy}
            className="skills-strip__set"
            ref={copy === 0 ? firstSetRef : undefined}
            aria-label={copy === 0 ? label : undefined}
            aria-hidden={copy === 0 ? undefined : 'true'}
          >
            {skills.map((skill) => (
              <Skill key={skill.name} {...skill} />
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}

export default function SkillsStrip() {
  const [paused, setPaused] = useState(false)

  return (
    <section id="skills" className="skills-strip fade-in-section" aria-labelledby="skills-heading" data-paused={paused}>
      <h2 className="section-heading skills-strip__heading" id="skills-heading">
        What I work with
      </h2>
      <svg className="skills-strip__defs" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={SOLANA_GRADIENT_ID} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#9945FF" />
            <stop offset="1" stopColor="#14F195" />
          </linearGradient>
        </defs>
      </svg>

      <div className="skills-strip__rows">
        <SkillsRow label="Frontend and backend" skills={TOP_ROW} direction="right" />
        <SkillsRow label="Web3 and tooling" skills={BOTTOM_ROW} direction="left" />
      </div>

      <button
        className="skills-strip__toggle"
        type="button"
        aria-pressed={paused}
        onClick={() => setPaused((value) => !value)}
      >
        {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
        {paused ? 'Play' : 'Pause'}
      </button>
    </section>
  )
}
