// Button.tsx
type BtnProps = {
  children: React.ReactNode
  onClick?: () => void
  disabled?: boolean
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  fullWidth?: boolean
  type?: 'button' | 'submit' | 'reset'
  size?: 'sm' | 'md' | 'lg'
}

export default function Button({
  children, onClick, disabled = false, variant = 'primary',
  fullWidth = false, type = 'button', size = 'md'
}: BtnProps) {
  const base = 'inline-flex items-center justify-center gap-2 font-medium transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed tracking-wide'

  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-[var(--radius-btn)]',
    md: 'px-4 py-2 text-sm rounded-[var(--radius-btn)]',
    lg: 'px-6 py-2.5 text-sm rounded-[var(--radius-btn)]',
  }

  const variants = {
    primary: 'bg-[var(--color-gold)] text-[#0e0e0f] hover:bg-[var(--color-gold2)] border border-[var(--color-gold2)]',
    secondary: 'bg-transparent text-[var(--color-muted)] border border-[var(--color-line2)] hover:text-[var(--color-text)] hover:border-[var(--color-subtle)]',
    ghost: 'bg-transparent text-[var(--color-muted)] hover:text-[var(--color-text)]',
    danger: 'bg-transparent text-[var(--color-danger)] border border-[var(--color-danger)]/40 hover:bg-[var(--color-danger-dim)]',
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${sizes[size]} ${variants[variant]} ${fullWidth ? 'w-full' : ''}`}
    >
      {children}
    </button>
  )
}
