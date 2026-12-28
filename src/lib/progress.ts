export const PROGRESS_KEY = 'btc-learn-progress-v1'

export const TRACKED_MODULES = ['utxo', 'fees', 'addresses', 'security', 'lab'] as const

export type TrackedModuleId = (typeof TRACKED_MODULES)[number]

export interface KeyValueStore {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

const ALLOWED = new Set<string>(TRACKED_MODULES)

export function sanitizeProgress(value: unknown): TrackedModuleId[] {
  if (!Array.isArray(value)) return []
  const out: TrackedModuleId[] = []
  for (const item of value) {
    if (typeof item !== 'string' || !ALLOWED.has(item)) continue
    const id = item as TrackedModuleId
    if (!out.includes(id)) out.push(id)
  }
  return out
}

export function loadProgress(store: KeyValueStore): TrackedModuleId[] {
  try {
    const raw = store.getItem(PROGRESS_KEY)
    if (!raw) return []
    return sanitizeProgress(JSON.parse(raw) as unknown)
  } catch {
    return []
  }
}

export function saveProgress(store: KeyValueStore, ids: TrackedModuleId[]): void {
  try {
    store.setItem(PROGRESS_KEY, JSON.stringify(sanitizeProgress(ids)))
  } catch {
    // Private mode or quota errors should not break the lesson pages.
  }
}

export function toggleProgress(ids: TrackedModuleId[], id: TrackedModuleId): TrackedModuleId[] {
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]
}
