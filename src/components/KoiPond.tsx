import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import KoiFishSvg from './KoiFishSvg'
import styles from './KoiPond.module.css'
import { koiFish } from './koiFish'
import { bindKoi } from './koiRenderer'
import {
  buildGeometry,
  createKoiState,
  rescaleKoi,
  stepKoi,
  type PondSize,
  type Point,
} from './koiSimulation'

const pondImage =
  'https://images.unsplash.com/photo-1623185832866-0be1ecb938f0?auto=format&fit=crop&w=1200&q=85'

export default function KoiPond() {
  const pondRef = useRef<HTMLDivElement>(null)
  const fishSvgRef = useRef<SVGSVGElement>(null)
  const rippleLayerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const pond = pondRef.current
    const fishSvg = fishSvgRef.current
    if (!pond || !fishSvg) return undefined

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let size: PondSize = { width: pond.clientWidth, height: pond.clientHeight }
    let pointer: Point | null = null
    let pointerRelease: gsap.core.Tween | null = null

    const roots = Array.from(fishSvg.querySelectorAll<SVGGElement>('[data-koi]'))
    const fish = koiFish.map((config, index) => ({
      config,
      state: createKoiState(config, size),
      view: bindKoi(roots[index]),
    }))

    const applySize = () => {
      fishSvg.setAttribute('viewBox', `0 0 ${size.width} ${size.height}`)
      const blur = fishSvg.querySelector('#koi-shadow feGaussianBlur')
      blur?.setAttribute('stdDeviation', (size.width * 0.008).toFixed(2))
      fish.forEach(({ config, view }) => view.resize(config.length * size.width))
    }

    const draw = () => {
      fish.forEach(({ config, state, view }) => {
        view.render(buildGeometry(state, config, config.length * size.width))
      })
    }

    const tick = (_time: number, deltaTime: number) => {
      const dt = Math.min(deltaTime / 1000, 0.05)
      fish.forEach(({ config, state }, index) => {
        const others = fish.filter((_, other) => other !== index).map((item) => item.state.spine[0])
        stepKoi(state, config, dt, size, pointer, others)
      })
      draw()
    }

    applySize()
    draw()

    const context = gsap.context(() => {
      gsap.fromTo(
        pond,
        { autoAlpha: 0, y: 18, scale: 0.985 },
        { autoAlpha: 1, y: 0, scale: 1, duration: reducedMotion ? 0 : 1.1, ease: 'sine.out' },
      )
      gsap.fromTo(
        fishSvg,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: reducedMotion ? 0 : 1.4, delay: reducedMotion ? 0 : 0.3, ease: 'sine.out' },
      )
    }, pond)

    if (!reducedMotion) gsap.ticker.add(tick)

    let resizeFrame = 0
    const resizeObserver = new ResizeObserver(() => {
      cancelAnimationFrame(resizeFrame)
      resizeFrame = requestAnimationFrame(() => {
        const next = { width: pond.clientWidth, height: pond.clientHeight }
        if (!next.width || !next.height) return
        fish.forEach(({ state }) => rescaleKoi(state, next.width / size.width, next.height / size.height))
        size = next
        applySize()
        draw()
      })
    })
    resizeObserver.observe(pond)

    const toLocal = (event: PointerEvent): Point => {
      const rect = pond.getBoundingClientRect()
      return { x: event.clientX - rect.left, y: event.clientY - rect.top }
    }

    const onPointerMove = (event: PointerEvent) => {
      pointerRelease?.kill()
      pointer = toLocal(event)
    }

    const releasePointer = (event: PointerEvent) => {
      pointerRelease?.kill()
      if (event.pointerType === 'mouse') {
        pointer = null
        return
      }
      // Touch: let the fish keep fleeing for a moment after the finger lifts.
      pointerRelease = gsap.delayedCall(0.6, () => {
        pointer = null
      })
    }

    const onPointerDown = (event: PointerEvent) => {
      if (reducedMotion) return
      pointerRelease?.kill()
      pointer = toLocal(event)

      fish.forEach(({ state }) => {
        const head = state.spine[0]
        const distance = Math.hypot(head.x - pointer!.x, head.y - pointer!.y)
        const reach = size.width * 0.45
        if (distance > reach) return
        state.burst = 0.6 + 0.4 * (1 - distance / reach)
        gsap.to(state, { burst: 0, duration: 1.8, ease: 'power2.out', overwrite: true })
      })

      const layer = rippleLayerRef.current
      if (!layer) return
      const ripple = document.createElement('span')
      ripple.className = styles.ripple
      ripple.style.left = `${pointer.x}px`
      ripple.style.top = `${pointer.y}px`
      layer.appendChild(ripple)
      gsap.fromTo(
        ripple,
        { scale: 0.2, autoAlpha: 0.55 },
        { scale: 2.8, autoAlpha: 0, duration: 0.9, ease: 'power1.out', onComplete: () => ripple.remove() },
      )
    }

    pond.addEventListener('pointermove', onPointerMove, { passive: true })
    pond.addEventListener('pointerdown', onPointerDown, { passive: true })
    pond.addEventListener('pointerup', releasePointer, { passive: true })
    pond.addEventListener('pointerleave', releasePointer, { passive: true })
    pond.addEventListener('pointercancel', releasePointer, { passive: true })

    return () => {
      gsap.ticker.remove(tick)
      pointerRelease?.kill()
      resizeObserver.disconnect()
      cancelAnimationFrame(resizeFrame)
      pond.removeEventListener('pointermove', onPointerMove)
      pond.removeEventListener('pointerdown', onPointerDown)
      pond.removeEventListener('pointerup', releasePointer)
      pond.removeEventListener('pointerleave', releasePointer)
      pond.removeEventListener('pointercancel', releasePointer)
      fish.forEach(({ state }) => gsap.killTweensOf(state))
      context.revert()
    }
  }, [])

  return (
    <div
      className={styles.pond}
      ref={pondRef}
      role="group"
      aria-label="A sunlit pond with three swimming koi. Move or touch the pond to watch them swim away."
    >
      <img
        className={styles.water}
        src={pondImage}
        alt="Sunlit green water rippling over river stones, photographed by Pawel Szmudrowski on Unsplash"
        width="1200"
        height="800"
        fetchPriority="high"
      />
      <div className={styles.waterTint} aria-hidden="true" />
      <svg className={styles.fishLayer} ref={fishSvgRef} aria-hidden="true" focusable="false">
        <defs>
          <filter id="koi-shadow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>
        {koiFish.map((config) => (
          <KoiFishSvg key={config.id} config={config} />
        ))}
      </svg>
      <div className={styles.ripples} ref={rippleLayerRef} aria-hidden="true" />
      <div className={styles.feather} aria-hidden="true" />
    </div>
  )
}
