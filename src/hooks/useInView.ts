import { useEffect, useState } from 'react'

/** 모션 줄이기 설정 여부. 켜져 있으면 애니메이션 없이 곧바로 최종 상태를 보여 준다. */
export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

/**
 * 요소가 뷰포트에 처음 들어올 때 한 번만 true가 된다. (once: true)
 * - IntersectionObserver가 없거나 모션 줄이기 설정이면 바로 true: 내용이 숨은 채로 남지 않게 한다.
 * - 콜백 ref를 돌려주므로 div·li 등 어떤 요소에도 붙일 수 있고, 언마운트 시 observer를 해제한다.
 */
export function useInView(rootMargin = '0px 0px -8% 0px') {
  const [node, setNode] = useState<Element | null>(null)
  const [seen, setSeen] = useState(false)
  // 관찰이 필요 없는 환경은 렌더 중에 정해 effect 안의 setState를 피한다.
  const [instant] = useState(() => typeof IntersectionObserver === 'undefined' || prefersReducedMotion())

  useEffect(() => {
    if (!node || instant) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setSeen(true)
          observer.disconnect()
        }
      },
      { rootMargin, threshold: 0.1 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [node, instant, rootMargin])

  return [setNode, instant || seen] as const
}
