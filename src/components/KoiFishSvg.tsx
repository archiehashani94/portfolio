import { memo } from 'react'
import type { KoiConfig } from './koiFish'

type KoiFishSvgProps = {
  config: KoiConfig
}

/**
 * Static markup for one koi. Every element is positioned each frame by
 * `bindKoi`, so React only renders this once.
 */
function KoiFishSvg({ config }: KoiFishSvgProps) {
  const { id, body, fin, patches } = config

  const projectName = id === 'sanke' ? 'Startup Validator' : 'JanSevaEnv'
  const colorName = id === 'sanke' ? 'White' : 'Orange'

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      const projectId = id === 'sanke' ? 'startup-validator' : 'jan-seva-env'
      const el = document.getElementById(projectId)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' })
        el.classList.remove('projects__card--highlighted')
        void el.offsetWidth
        el.classList.add('projects__card--highlighted')
        setTimeout(() => el.classList.remove('projects__card--highlighted'), 2400)
      }
    }
  }

  return (
    <g
      data-koi={id}
      role="button"
      tabIndex={0}
      aria-label={`${colorName} koi fish: View ${projectName}`}
      onKeyDown={handleKeyDown}
    >
      <title>{`${colorName} koi: Touch to view ${projectName}`}</title>
      <defs>
        <linearGradient id={`koi-fin-${id}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={fin} stopOpacity="0.9" />
          <stop offset="1" stopColor={fin} stopOpacity="0.35" />
        </linearGradient>
        <clipPath id={`koi-clip-${id}`}>
          <path data-part="clip" />
        </clipPath>
      </defs>

      <g data-part="shadow" opacity="0.3" filter="url(#koi-shadow)">
        <path data-part="shadow-fin" fill="#06130d" />
        <path data-part="shadow-body" fill="#06130d" />
      </g>

      <path data-part="fin" fill={`url(#koi-fin-${id})`} />
      <path data-part="pectoral-left" fill={`url(#koi-fin-${id})`} />
      <path data-part="pectoral-right" fill={`url(#koi-fin-${id})`} />
      <path data-part="body" fill={body} />

      <g clipPath={`url(#koi-clip-${id})`}>
        {patches.map((patch, index) => (
          <ellipse key={index} data-part="patch" fill={patch.color} />
        ))}
        <path data-part="sheen" fill="none" stroke="#0b1a12" strokeOpacity="0.1" strokeLinecap="round" />
      </g>

      <circle data-part="eye" fill="#17110d" />
      <circle data-part="eye" fill="#17110d" />
    </g>
  )
}

export default memo(KoiFishSvg)
