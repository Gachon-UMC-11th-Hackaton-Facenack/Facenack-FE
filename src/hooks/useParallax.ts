import { useEffect, useState } from 'react'
import { prefersReducedMotion } from './useInView'

/**
 * 스크롤 위치에 따른 미세한 시차. 요소의 CSS 변수 --onb-py(px)만 갱신하고,
 * 실제 이동은 CSS의 transform(.onb-parallax)이 맡는다. (레이아웃을 건드리지 않는다.)
 * 요소가 화면 아래에 있을 때 위로, 위에 있을 때 아래로 amplitude만큼 밀어 스크롤보다 살짝 느리게 보이게 한다.
 */
export function useParallax(amplitude = 14) {
  const [node, setNode] = useState<HTMLElement | null>(null)

  useEffect(() => {
    if (!node || prefersReducedMotion()) return

    let frame = 0
    const update = () => {
      frame = 0
      const rect = node.getBoundingClientRect()
      const half = window.innerHeight / 2
      const progress = (rect.top + rect.height / 2 - half) / (half + rect.height / 2)
      const clamped = Math.max(-1, Math.min(1, progress))
      node.style.setProperty('--onb-py', `${(-clamped * amplitude).toFixed(1)}px`)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [node, amplitude])

  return setNode
}
