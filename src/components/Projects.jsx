import { ArrowUpRight } from 'lucide-react'
import { SiFastapi, SiGithub, SiHuggingface, SiPython, SiReact, SiVercel } from 'react-icons/si'
import './Projects.css'

// TODO: point each githubUrl at its specific repository (currently the profile).
const PROJECTS = [
  {
    id: 'startup-validator',
    title: 'Startup Validator',
    pitch: 'Paste your startup idea, get a brutally honest report card in 30 seconds.',
    image: '/images/startup-validator.png',
    imageAlt: 'Startup Validator landing page with the headline "your startup idea, validated in 30 seconds" beside a chrome humanoid head',
    bullets: [
      'Searches the web for real competitors',
      'Scores your idea across 5 dimensions',
      'Honest report card, no fluff',
    ],
    stack: [
      { name: 'React', Icon: SiReact, color: '#61DAFB' },
      { name: 'FastAPI', Icon: SiFastapi, color: '#009688' },
      { name: 'Vercel', Icon: SiVercel, color: '#000000' },
    ],
    liveUrl: 'https://startup-validator-zeta.vercel.app/',
    githubUrl: 'https://github.com/archiehashani94',
  },
  {
    id: 'jan-seva-env',
    title: 'JanSevaEnv',
    pitch:
      'An RL environment where AI agents investigate Indian welfare and pension grievances and diagnose the root cause.',
    image: '/images/jan-seva-env.png',
    imageAlt: 'JanSevaEnv dashboard showing case stats, available tasks and recent episodes on a dark theme',
    bullets: [
      'Three difficulty levels: PM-KISAN, pensions, MGNREGA',
      'Agents ask diagnostic questions, then submit a root cause',
      'Rewards favour efficient, accurate diagnosis',
    ],
    stack: [
      { name: 'Python', Icon: SiPython, color: '#3776AB' },
      { name: 'FastAPI', Icon: SiFastapi, color: '#009688' },
      { name: 'Hugging Face', Icon: SiHuggingface, color: '#FFD21E' },
    ],
    liveUrl: 'https://jan-seva-env.vercel.app/',
    githubUrl: 'https://github.com/archiehashani94',
  },
]

function ProjectCard({ project }) {
  const { id, title, pitch, image, imageAlt, bullets, stack, liveUrl, githubUrl } = project
  const titleId = `${id}-title`

  return (
    <article className="projects__card" id={id} aria-labelledby={titleId}>
      <div className="projects__media">
        <img className="projects__image" src={image} alt={imageAlt} width="1568" height="980" loading="lazy" />
      </div>

      <div className="projects__body">
        <div className="projects__heading-row">
          <h3 className="projects__title" id={titleId}>
            {title}
          </h3>
          <span className="projects__live">
            <span className="projects__live-dot" aria-hidden="true" />
            Live
          </span>
        </div>

        <p className="projects__pitch">{pitch}</p>

        <ul className="projects__bullets">
          {bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>

        <ul className="projects__chips" aria-label={`${title} tech stack`}>
          {stack.map(({ name, Icon, color }) => (
            <li className="projects__chip" key={name}>
              <span className="projects__chip-logo">
                <Icon fill={color} aria-hidden="true" focusable="false" />
              </span>
              {name}
            </li>
          ))}
        </ul>

        <div className="projects__actions">
          <a
            className="projects__button projects__button--filled"
            href={liveUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Live site
            <ArrowUpRight aria-hidden="true" />
          </a>
          <a
            className="projects__button projects__button--outline"
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <SiGithub aria-hidden="true" />
            GitHub
          </a>
        </div>
      </div>
    </article>
  )
}

export default function Projects() {
  return (
    <section className="projects fade-in-section" aria-labelledby="projects-heading">
      <h2 className="section-heading" id="projects-heading">
        Projects
      </h2>
      <div className="projects__list">
        {PROJECTS.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </section>
  )
}
