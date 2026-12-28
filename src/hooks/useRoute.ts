import { useEffect, useState } from 'react'
import { hashForPathname, resolveRoute, type Route } from '../lib/routes'

function readHash(): string {
  if (window.location.hash) return window.location.hash
  return hashForPathname(window.location.pathname) ?? ''
}

export function useRoute(): Route | undefined {
  const [hash, setHash] = useState(readHash)

  useEffect(() => {
    const rewritten = hashForPathname(window.location.pathname)
    if (rewritten && window.location.hash === '') {
      window.history.replaceState(null, '', `/${rewritten}`)
    }
    const onChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return resolveRoute(hash)
}
