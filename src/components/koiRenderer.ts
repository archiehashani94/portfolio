import { finShape, pectoralShape, type KoiGeometry } from './koiSimulation'

export type KoiView = {
  /** Call when the fish length (in pond pixels) changes. */
  resize: (length: number) => void
  /** Write one frame of geometry into the DOM. */
  render: (geometry: KoiGeometry) => void
}

/** Connects the markup from `KoiFishSvg` to the simulation geometry. */
export function bindKoi(root: SVGGElement): KoiView {
  const part = (name: string) => root.querySelector<SVGElement>(`[data-part="${name}"]`)
  const parts = (name: string) => Array.from(root.querySelectorAll<SVGElement>(`[data-part="${name}"]`))

  const body = part('body')
  const clip = part('clip')
  const fin = part('fin')
  const pectoralLeft = part('pectoral-left')
  const pectoralRight = part('pectoral-right')
  const shadow = part('shadow')
  const shadowBody = part('shadow-body')
  const shadowFin = part('shadow-fin')
  const sheen = part('sheen')
  const patches = parts('patch')
  const eyes = parts('eye')

  return {
    resize(length) {
      const finPath = finShape(length)
      const pectoralPath = pectoralShape(length)
      fin?.setAttribute('d', finPath)
      shadowFin?.setAttribute('d', finPath)
      pectoralLeft?.setAttribute('d', pectoralPath)
      pectoralRight?.setAttribute('d', pectoralPath)
      shadow?.setAttribute('transform', `translate(${(length * 0.05).toFixed(2)} ${(length * 0.09).toFixed(2)})`)
      sheen?.setAttribute('stroke-width', (length * 0.06).toFixed(2))
      eyes.forEach((eye) => eye.setAttribute('r', (length * 0.013).toFixed(2)))
    },

    render(geometry) {
      body?.setAttribute('d', geometry.body)
      clip?.setAttribute('d', geometry.body)
      shadowBody?.setAttribute('d', geometry.body)
      sheen?.setAttribute('d', geometry.sheen)

      fin?.setAttribute('transform', geometry.fin)
      shadowFin?.setAttribute('transform', geometry.fin)
      pectoralLeft?.setAttribute('transform', geometry.pectoralLeft)
      pectoralRight?.setAttribute('transform', geometry.pectoralRight)

      patches.forEach((element, index) => {
        const patch = geometry.patches[index]
        if (!patch) return
        element.setAttribute('cx', patch.cx.toFixed(2))
        element.setAttribute('cy', patch.cy.toFixed(2))
        element.setAttribute('rx', patch.rx.toFixed(2))
        element.setAttribute('ry', patch.ry.toFixed(2))
        element.setAttribute('transform', `rotate(${patch.rotation.toFixed(2)} ${patch.cx.toFixed(2)} ${patch.cy.toFixed(2)})`)
      })

      eyes.forEach((eye, index) => {
        eye.setAttribute('cx', geometry.eyes[index].x.toFixed(2))
        eye.setAttribute('cy', geometry.eyes[index].y.toFixed(2))
      })
    },
  }
}
