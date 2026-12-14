import { useEffect, useRef, useState } from 'react'

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window === 'undefined'
      ? false
      : window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(query.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  return reduced
}

/**
 * Anima um número até o alvo com easing out-cubic.
 * O valor animado nunca "salta": se um novo filtro chegar no meio
 * da animação, ele parte do valor que está na tela.
 */
export function useAnimatedNumber(target: number, duration = 620): number {
  const reduced = usePrefersReducedMotion()
  const [value, setValue] = useState(target)
  const current = useRef(target)
  const immediate = reduced || !Number.isFinite(target)

  useEffect(() => {
    if (immediate) {
      current.current = target
      // oxlint-disable-next-line react/set-state-in-effect -- com movimento reduzido o valor final precisa ir para o estado antes de a preferência mudar
      setValue(target)
      return
    }

    const from = current.current
    if (Math.abs(from - target) < 0.0001) return

    let frame = 0
    const started = performance.now()

    const tick = (now: number) => {
      const progress = Math.min(1, (now - started) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      const next = from + (target - from) * eased
      current.current = next
      setValue(next)
      if (progress < 1) frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, duration, immediate])

  return immediate ? target : value
}

export function useSyncAge(lastSync: number): string {
  // O relógio vive em estado e só avança no intervalo. Assim o render
  // continua puro e não chama Date.now() a cada re-render.
  const [now, setNow] = useState(lastSync)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [lastSync])

  const seconds = Math.max(0, Math.floor((now - lastSync) / 1000))
  if (seconds < 5) return 'agora'
  if (seconds < 60) return `há ${seconds}s`
  const minutes = Math.floor(seconds / 60)
  return `há ${minutes}min`
}
