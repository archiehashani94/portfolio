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
    length: 0.27,
    speed: 0.34,
    maxTurn: 1.1,
    wander: [0.37, 0.91],
    seed: 0,
    start: { x: 0.74, y: 0.2, heading: 2.3 },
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
    length: 0.25,
    speed: 0.3,
    maxTurn: 1.3,
    wander: [0.29, 0.73],
    seed: 13,
    start: { x: 0.6, y: 0.5, heading: -0.25 },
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
    id: 'ogon',
    length: 0.23,
    speed: 0.38,
    maxTurn: 1.2,
    wander: [0.43, 0.81],
    seed: 29,
    start: { x: 0.5, y: 0.78, heading: -0.3 },
    body: '#f2922c',
    fin: '#f8d5ae',
    patches: [
      { t: 0.2, offset: 0, radius: 0.08, color: '#f8c27a' },
      { t: 0.4, offset: 0.3, radius: 0.06, color: '#e86a1c' },
      { t: 0.55, offset: -0.3, radius: 0.07, color: '#f8c27a' },
      { t: 0.7, offset: 0.2, radius: 0.04, color: '#e86a1c' },
    ],
  },
]
