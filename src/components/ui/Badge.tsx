type Props = {
  children: React.ReactNode
  variant?: 'gold' | 'ok' | 'danger' | 'neutral' | 'info'
}

export default function Badge({ children, variant = 'neutral' }: Props) {
  const styles = {
    gold:    'bg-[var(--color-gold-dim)] text-[var(--color-gold)] border-[var(--color-gold)]/25',
    ok:      'bg-[var(--color-ok-dim)] text-[var(--color-ok)] border-[var(--color-ok)]/25',
    danger:  'bg-[var(--color-danger-dim)] text-[var(--color-danger)] border-[var(--color-danger)]/25',
    neutral: 'bg-[var(--color-bg4)] text-[var(--color-subtle)] border-[var(--color-line2)]',
    info:    'bg-blue-500/10 text-blue-300 border-blue-500/25',
  }
  return (
    <span className={`inline-flex items-center border rounded-[2px] px-2 py-0.5 text-[0.68rem] font-medium uppercase tracking-wider ${styles[variant]}`}>
      {children}
    </span>
  )
}
