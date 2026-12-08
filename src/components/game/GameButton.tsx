import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

type Variant = 'gold' | 'teal' | 'cream'

type Props = {
  children: ReactNode
  variant?: Variant
  block?: boolean
  to?: string
  onClick?: () => void
  type?: 'button' | 'submit'
  disabled?: boolean
  'aria-label'?: string
  className?: string
}

// Primary game-object button. Gold = main action, teal = secondary, cream = quiet.
// Depth is the thick bottom edge + press-down from game.css; no dark border.
export default function GameButton({ children, variant = 'gold', block, to, onClick, type = 'button', disabled, className, ...rest }: Props) {
  const cls = `g-btn ${variant === 'teal' ? 'g-btn--teal' : variant === 'cream' ? 'g-btn--cream' : ''} ${block ? 'g-btn--block' : ''} ${className ?? ''}`
  if (to && !disabled) {
    return (
      <Link to={to} className={cls} aria-label={rest['aria-label']}>
        {children}
      </Link>
    )
  }
  return (
    <button type={type} className={cls} onClick={onClick} disabled={disabled} aria-label={rest['aria-label']}>
      {children}
    </button>
  )
}
