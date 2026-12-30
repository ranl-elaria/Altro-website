import { useEffect, useRef, useState } from 'react'

/** Fixed canvas behind the story. Until it draws, or without WebGL, the poster in the hero stays. */
export default function DayScene({ pageRef, rtl }) {
  const canvasRef = useRef(null)
  const clockRef = useRef(null)
  const [state, setState] = useState('loading') // loading | live | none

  useEffect(() => {
    const page = pageRef.current
    let cleanup = null
    let cancelled = false
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const start = () => import('../lib/day-scene').then(({ mountDayScene }) => {
      if (cancelled) return
      cleanup?.()
      cleanup = mountDayScene({
        canvas: canvasRef.current,
        clock: clockRef.current,
        page,
        stops: [...page.querySelectorAll('[data-stop]')],
        texts: [...page.querySelectorAll('.day-leg:not(.day-fin) > div')],
        rtl,
        still: reduce.matches,
        onReady: () => setState('live'),
      })
    }).catch(() => {
      if (!cancelled) setState('none')
    })
    start()
    reduce.addEventListener('change', start)
    return () => {
      cancelled = true
      reduce.removeEventListener('change', start)
      cleanup?.()
    }
  }, [pageRef, rtl])

  useEffect(() => {
    const page = pageRef.current
    page.dataset.scene = state
  }, [pageRef, state])

  return (
    <>
      {state !== 'none' && <canvas ref={canvasRef} className="day-canvas" aria-hidden="true" />}
      <div ref={clockRef} className="day-clock" aria-hidden="true">07:40</div>
    </>
  )
}
