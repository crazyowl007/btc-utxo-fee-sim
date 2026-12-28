import { tokenizeRich } from '../lib/richtext'

export function RichText({ text }: { text: string }) {
  return (
    <>
      {tokenizeRich(text).map((part, index) => {
        const key = `${part.kind}-${index}`
        if (part.kind === 'strong') return <strong key={key}>{part.text}</strong>
        if (part.kind === 'code') return <code key={key}>{part.text}</code>
        return <span key={key}>{part.text}</span>
      })}
    </>
  )
}
