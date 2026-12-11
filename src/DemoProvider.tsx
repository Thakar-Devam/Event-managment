import { useCallback, useState, type ReactNode } from 'react'
import { seed, type DB } from './data'
import { DemoContext } from './store'

export function DemoProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState(seed)
  const update = useCallback((fn: (draft: DB) => void) => {
    setDb((prev) => {
      const next = structuredClone(prev)
      fn(next)
      return next
    })
  }, [])
  return <DemoContext value={{ db, update }}>{children}</DemoContext>
}
