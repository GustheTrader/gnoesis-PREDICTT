import { useEffect, useState } from 'react'

/** Load once, then refresh every `everyMs` (0 = never). Keeps the last good data on an error. */
export function useFetch<T>(load: () => Promise<T>, deps: unknown[], everyMs = 0) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<unknown>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    const run = async () => {
      try {
        const out = await load()
        if (alive) { setData(out); setError(null) }
      } catch (e) {
        if (alive) setError(e)
      } finally {
        if (alive) setLoading(false)
      }
    }
    setLoading(true)
    void run()
    const id = everyMs > 0 ? window.setInterval(() => void run(), everyMs) : undefined
    return () => { alive = false; if (id) window.clearInterval(id) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { data, error, loading }
}
