import { createContext, use } from 'react'
import type { DB } from './data'

export interface DemoStore {
  db: DB
  /** Mutate a deep copy of the data; the screen re-renders with the result. Keep side effects (toasts) outside `fn`. */
  update: (fn: (draft: DB) => void) => void
}

export const DemoContext = createContext<DemoStore | null>(null)

export function useDemo() {
  const store = use(DemoContext)
  if (!store) throw new Error('useDemo must be used inside <DemoProvider>')
  return store
}
