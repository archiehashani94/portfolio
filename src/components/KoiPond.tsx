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
  const hoverPillRef = useRef<HTMLDivElement>(null)
  const hoverPillTextRef = useRef<HTMLSpanElement>(null)
  const emptyNoticeRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const pond = pondRef.current
    const fishSvg = fishSvgRef.current
    if (!pond || !fishSvg) return undefined

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let size: PondSize = { width: pond.clientWidth, height: pond.clientHeight }
    let pointer: Point | null = null
    let pointerRelease: gsap.core.Tween | null = null
    let hoveredFishId: string | null = null
    let emptyNoticeTimer: number | null = null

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

      // Keep hover pill aligned above the hovered koi in motion
      if (hoveredFishId && hoverPillRef.current) {
        const hovered = fish.find((f) => f.config.id === hoveredFishId)
        if (hovered) {
          const pt = hovered.state.spine[2] || hovered.state.spine[0]
          const pillWidth = hoverPillRef.current.offsetWidth || 120
          const clampedX = Math.max(pillWidth / 2 + 10, Math.min(size.width - pillWidth / 2 - 10, pt.x))
          const clampedY = Math.max(34, Math.min(size.height - 18, pt.y - 24))
          hoverPillRef.current.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0) translate(-50%, -100%)`
        }
      }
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

    const updateHoverState = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const target = event.target as Element | null
      const koi = target?.closest?.('[data-koi]')
      const hitId = koi?.getAttribute('data-koi') || null

      if (hitId !== hoveredFishId) {
        hoveredFishId = hitId
        if (hoverPillRef.current && hoverPillTextRef.current) {
          if (hitId) {
            hoverPillTextRef.current.textContent = hitId === 'sanke' ? 'Startup Validator' : 'JanSevaEnv'
            hoverPillRef.current.classList.add(styles.hoverPillVisible)
          } else {
            hoverPillRef.current.classList.remove(styles.hoverPillVisible)
          }
        }
      }
    }

    const onPointerMove = (event: PointerEvent) => {
      pointerRelease?.kill()
      pointer = toLocal(event)
      updateHoverState(event)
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

    const onPointerLeave = (event: PointerEvent) => {
      releasePointer(event)
      hoveredFishId = null
      if (hoverPillRef.current) {
        hoverPillRef.current.classList.remove(styles.hoverPillVisible)
      }
    }

    const navigateToProject = (projectId: string) => {
      const el = document.getElementById(projectId)
      if (!el) return

      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      el.classList.remove('projects__card--highlighted')
      void el.offsetWidth
      el.classList.add('projects__card--highlighted')

      setTimeout(() => {
        el.classList.remove('projects__card--highlighted')
      }, 2400)
    }

    const onPointerDown = (event: PointerEvent) => {
      pointerRelease?.kill()
      pointer = toLocal(event)

      if (!reducedMotion) {
        fish.forEach(({ state }) => {
          const head = state.spine[0]
          const distance = Math.hypot(head.x - pointer!.x, head.y - pointer!.y)
          const reach = size.width * 0.45
          if (distance > reach) return
          state.burst = 0.6 + 0.4 * (1 - distance / reach)
          gsap.to(state, { burst: 0, duration: 1.8, ease: 'power2.out', overwrite: true })
        })

        const layer = rippleLayerRef.current
        if (layer) {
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
      }

      // Detect touched fish:
      let hitFishId: string | null = null
      const targetKoi = (event.target as Element | null)?.closest?.('[data-koi]')
      if (targetKoi) {
        hitFishId = targetKoi.getAttribute('data-koi')
      }

      const currentPointer = pointer
      if (!hitFishId && currentPointer) {
        let closestDist = Infinity
        fish.forEach(({ config, state }) => {
          const fishLength = config.length * size.width
          const hitRadius = fishLength * 0.28
          for (let i = 0; i < state.spine.length; i += 2) {
            const p = state.spine[i]
            const d = Math.hypot(p.x - currentPointer.x, p.y - currentPointer.y)
            if (d < hitRadius && d < closestDist) {
              closestDist = d
              hitFishId = config.id
            }
          }
        })
      }

      if (hitFishId) {
        // Dismiss empty water notice if visible
        if (emptyNoticeRef.current) {
          emptyNoticeRef.current.classList.remove(styles.emptyNoticeVisible)
        }
        if (emptyNoticeTimer) {
          window.clearTimeout(emptyNoticeTimer)
          emptyNoticeTimer = null
        }

        const touchedFish = fish.find((f) => f.config.id === hitFishId)
        if (touchedFish && !reducedMotion) {
          touchedFish.state.burst = 1.0
          gsap.to(touchedFish.state, { burst: 0, duration: 2.0, ease: 'power2.out', overwrite: true })
        }

        const projectId = hitFishId === 'sanke' ? 'startup-validator' : 'jan-seva-env'
        navigateToProject(projectId)
      } else if (currentPointer && emptyNoticeRef.current) {
        // Empty water clicked: show "Reserved for the next thing I build." for 2 seconds
        const notice = emptyNoticeRef.current
        const noticeWidth = notice.offsetWidth || 230
        const clampedX = Math.max(noticeWidth / 2 + 12, Math.min(size.width - noticeWidth / 2 - 12, currentPointer.x))
        const clampedY = Math.max(38, Math.min(size.height - 20, currentPointer.y))

        notice.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0) translate(-50%, -120%)`
        notice.classList.add(styles.emptyNoticeVisible)

        if (emptyNoticeTimer) window.clearTimeout(emptyNoticeTimer)
        emptyNoticeTimer = window.setTimeout(() => {
          notice.classList.remove(styles.emptyNoticeVisible)
          emptyNoticeTimer = null
        }, 2000)
      }
    }

    pond.addEventListener('pointermove', onPointerMove, { passive: true })
    pond.addEventListener('pointerdown', onPointerDown, { passive: true })
    pond.addEventListener('pointerup', releasePointer, { passive: true })
    pond.addEventListener('pointerleave', onPointerLeave, { passive: true })
    pond.addEventListener('pointercancel', onPointerLeave, { passive: true })

    return () => {
      gsap.ticker.remove(tick)
      pointerRelease?.kill()
      if (emptyNoticeTimer) window.clearTimeout(emptyNoticeTimer)
      resizeObserver.disconnect()
      cancelAnimationFrame(resizeFrame)
      pond.removeEventListener('pointermove', onPointerMove)
      pond.removeEventListener('pointerdown', onPointerDown)
      pond.removeEventListener('pointerup', releasePointer)
      pond.removeEventListener('pointerleave', onPointerLeave)
      pond.removeEventListener('pointercancel', onPointerLeave)
      fish.forEach(({ state }) => gsap.killTweensOf(state))
      context.revert()
    }
  }, [])

  return (
    <div
      className={styles.pond}
      ref={pondRef}
      role="group"
      aria-label="A sunlit pond with two swimming koi representing projects. Touch the white koi for Startup Validator, or the orange koi for JanSevaEnv."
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

      <div ref={hoverPillRef} className={styles.hoverPill} aria-hidden="true">
        <span ref={hoverPillTextRef} />
      </div>

      <div ref={emptyNoticeRef} className={styles.emptyNotice} aria-live="polite">
        Reserved for the next thing I build.
      </div>
    </div>
  )
}
