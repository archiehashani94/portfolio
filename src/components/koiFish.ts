export type KoiPatch = {
  /** Position along the body, 0 = head, 1 = tail. */
  t: number
  /** Sideways offset, -1 to 1 of the local half width. */
  offset: number
  /** Radius as a fraction of the fish length. */
  radius: number
  color: string
}

export type KoiConfig = {
  id: string
  /** DOM id of the project card this koi swims to. */
  projectId: string
  /** Project title shown in the hover pill and accessible labels. */
  label: string
  /** Fish length as a fraction of the pond width. */
  length: number
  /** Cruising speed in body lengths per second. */
  speed: number
  /** Maximum turn rate in radians per second. */
  maxTurn: number
  /** Frequencies of the two wander waves. */
  wander: [number, number]
  seed: number
  /** Start position as a fraction of the pond, heading in radians. */
  start: { x: number; y: number; heading: number }
  body: string
  fin: string
  patches: KoiPatch[]
}

const ORANGE = '#e8561f'
const SOFT_ORANGE = '#f28b3c'
const CREAM = '#f6efe3'
const INK = '#2b2723'

export const koiFish: KoiConfig[] = [
  {
    id: 'sanke',
    projectId: 'startup-validator',
    label: 'Startup Validator',
    length: 0.33,
    speed: 0.28,
    maxTurn: 1.15,
    wander: [0.35, 0.88],
    seed: 0,
    start: { x: 0.35, y: 0.42, heading: 0.5 },
    body: '#f4f0e7',
    fin: '#f1cfae',
    patches: [
      { t: 0.1, offset: 0, radius: 0.055, color: ORANGE },
      { t: 0.17, offset: 0.1, radius: 0.05, color: ORANGE },
      { t: 0.36, offset: 0.55, radius: 0.045, color: SOFT_ORANGE },
      { t: 0.42, offset: -0.3, radius: 0.07, color: ORANGE },
      { t: 0.52, offset: 0.35, radius: 0.06, color: ORANGE },
      { t: 0.62, offset: -0.1, radius: 0.05, color: SOFT_ORANGE },
      { t: 0.3, offset: 0.2, radius: 0.014, color: INK },
      { t: 0.56, offset: -0.45, radius: 0.012, color: INK },
      { t: 0.7, offset: 0.1, radius: 0.01, color: INK },
    ],
  },
  {
    id: 'showa',
    projectId: 'jan-seva-env',
    label: 'JanSevaEnv',
    length: 0.31,
    speed: 0.26,
    maxTurn: 1.25,
    wander: [0.28, 0.72],
    seed: 13,
    start: { x: 0.68, y: 0.56, heading: 3.4 },
    body: '#e5581e',
    fin: '#f6c9a6',
    patches: [
      { t: 0.15, offset: 0.2, radius: 0.05, color: SOFT_ORANGE },
      { t: 0.3, offset: 0.1, radius: 0.07, color: CREAM },
      { t: 0.38, offset: -0.35, radius: 0.05, color: CREAM },
      { t: 0.6, offset: 0.3, radius: 0.05, color: CREAM },
      { t: 0.72, offset: -0.1, radius: 0.04, color: CREAM },
    ],
  },
  {
    id: 'kohaku',
    projectId: 'apni-awaaz',
    label: 'Apni Awaaz',
    length: 0.3,
    speed: 0.3,
    maxTurn: 1.2,
    wander: [0.32, 0.8],
    seed: 27,
    start: { x: 0.52, y: 0.28, heading: 2.1 },
    body: '#f2ede2',
    fin: '#f1cfae',
    patches: [
      { t: 0.12, offset: 0.05, radius: 0.06, color: SOFT_ORANGE },
      { t: 0.28, offset: -0.2, radius: 0.055, color: ORANGE },
      { t: 0.46, offset: 0.3, radius: 0.05, color: ORANGE },
      { t: 0.6, offset: -0.15, radius: 0.045, color: SOFT_ORANGE },
      { t: 0.34, offset: 0.4, radius: 0.012, color: INK },
      { t: 0.66, offset: 0, radius: 0.01, color: INK },
    ],
  },
  {
    id: 'karasu',
    projectId: 'mohar',
    label: 'Mohar',
    length: 0.28,
    speed: 0.24,
    maxTurn: 1.3,
    wander: [0.26, 0.68],
    seed: 41,
    start: { x: 0.3, y: 0.7, heading: 5.6 },
    body: '#2f2a26',
    fin: '#8a7d70',
    patches: [
      { t: 0.2, offset: 0.1, radius: 0.06, color: ORANGE },
      { t: 0.4, offset: -0.25, radius: 0.05, color: CREAM },
      { t: 0.58, offset: 0.3, radius: 0.05, color: ORANGE },
      { t: 0.7, offset: -0.1, radius: 0.04, color: CREAM },
    ],
  },
]
