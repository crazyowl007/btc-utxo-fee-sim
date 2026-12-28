import { useEffect, useState } from 'react'
import {
  loadProgress,
  saveProgress,
  toggleProgress,
  type TrackedModuleId,
} from '../lib/progress'

export function useProgress() {
  const [done, setDone] = useState<TrackedModuleId[]>(() => loadProgress(window.localStorage))

  useEffect(() => {
    saveProgress(window.localStorage, done)
  }, [done])

  return {
    done,
    isDone: (id: TrackedModuleId) => done.includes(id),
    toggle: (id: TrackedModuleId) => setDone((prev) => toggleProgress(prev, id)),
  }
}
