import type { ReactNode } from 'react'

// Warm cream-paper speech bubble. `tail` picks where Vestibu stands relative to it.
export default function SpeechBubble({ children, tail = 'down', className }: { children: ReactNode; tail?: 'down' | 'left' | 'none'; className?: string }) {
  return (
    <div className={`g-bubble ${tail === 'down' ? 'g-bubble--down' : tail === 'left' ? 'g-bubble--left' : ''} ${className ?? ''}`}>
      {children}
    </div>
  )
}
