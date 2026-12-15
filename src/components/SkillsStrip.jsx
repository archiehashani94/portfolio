import { Coins } from 'lucide-react'
import {
  SiExpress,
  SiFastapi,
  SiGit,
  SiHuggingface,
  SiNextdotjs,
  SiNodedotjs,
  SiOpensourceinitiative,
  SiPython,
  SiReact,
  SiRust,
  SiSolana,
  SiSolidity,
  SiTypescript,
  SiVercel,
} from 'react-icons/si'
import './SkillsStrip.css'

const GROUPS = [
  {
    label: 'Languages',
    skills: [
      { name: 'TypeScript', Icon: SiTypescript, color: '#3178C6' },
      { name: 'Python', Icon: SiPython, color: '#3776AB' },
      { name: 'Rust', Icon: SiRust, color: '#000000' },
    ],
  },
  {
    label: 'Frontend',
    skills: [
      { name: 'React', Icon: SiReact, color: '#61DAFB' },
      { name: 'Next.js', Icon: SiNextdotjs, color: '#000000' },
    ],
  },
  {
    label: 'Backend',
    skills: [
      { name: 'Node.js', Icon: SiNodedotjs, color: '#5FA04E' },
      { name: 'Express', Icon: SiExpress, color: '#000000' },
      { name: 'FastAPI', Icon: SiFastapi, color: '#009688' },
    ],
  },
  {
    label: 'AI / ML',
    skills: [{ name: 'Hugging Face', Icon: SiHuggingface, color: '#FFD21E' }],
  },
  {
    label: 'Web3',
    skills: [
      { name: 'Solana', Icon: SiSolana, color: '#9945FF' },
      { name: 'Solidity', Icon: SiSolidity, color: '#363636' },
      { name: 'DeFi', Icon: Coins, color: '#F2A93B' },
    ],
  },
  {
    label: 'Tools',
    skills: [
      { name: 'Git & GitHub', Icon: SiGit, color: '#F05032' },
      { name: 'Vercel', Icon: SiVercel, color: '#000000' },
      { name: 'Open source', Icon: SiOpensourceinitiative, color: '#3DA639' },
    ],
  },
]

function SkillChip({ name, Icon, color }) {
  // Lucide icons are stroked, react-icons brand marks are filled.
  const iconProps = Icon === Coins ? { color, strokeWidth: 2 } : { fill: color }

  return (
    <li className="skills__chip">
      <span className="skills__logo">
        <Icon className="skills__icon" aria-hidden="true" focusable="false" {...iconProps} />
      </span>
      {name}
    </li>
  )
}

export default function SkillsStrip() {
  return (
    <section id="skills" className="skills fade-in-section" aria-labelledby="skills-heading">
      <h2 className="section-heading skills__heading" id="skills-heading">
        What I work with
      </h2>
      <div className="skills__groups">
        {GROUPS.map((group) => (
          <div className="skills__group" key={group.label}>
            <h3 className="skills__label">{group.label}</h3>
            <ul className="skills__chips" aria-label={group.label}>
              {group.skills.map((skill) => (
                <SkillChip key={skill.name} {...skill} />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
