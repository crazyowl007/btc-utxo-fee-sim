export type RichPart = { kind: 'text' | 'strong' | 'code'; text: string }

/** `**bold**` and `{{code}}` only. Unmatched markers stay as plain text. */
export function tokenizeRich(input: string): RichPart[] {
  const parts: RichPart[] = []
  const pattern = /\*\*([^*]+)\*\*|\{\{([^}]+)\}\}/g
  let last = 0
  for (const match of input.matchAll(pattern)) {
    const index = match.index ?? 0
    if (index > last) parts.push({ kind: 'text', text: input.slice(last, index) })
    if (match[1] !== undefined) parts.push({ kind: 'strong', text: match[1] })
    else parts.push({ kind: 'code', text: match[2] ?? '' })
    last = index + match[0].length
  }
  if (last < input.length) parts.push({ kind: 'text', text: input.slice(last) })
  return parts
}
