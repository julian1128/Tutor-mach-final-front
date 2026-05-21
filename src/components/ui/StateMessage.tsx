import Button from './Button'

type Props = {
  type: 'loading' | 'error' | 'empty'
  title: string
  description?: string
  actionText?: string
  onAction?: () => void
  children?: React.ReactNode
}

export default function StateMessage({ type, title, description, actionText, onAction, children }: Props) {
  const ring = type === 'error'
    ? 'border-[var(--color-danger)]/30 text-[var(--color-danger)]'
    : type === 'loading'
    ? 'border-[var(--color-gold)]/30 text-[var(--color-gold)]'
    : 'border-[var(--color-line2)] text-[var(--color-muted)]'

  const icon = type === 'error' ? '✕' : type === 'loading' ? '···' : '○'

  return (
    <div className={`rounded-[var(--radius-md)] border border-dashed p-8 text-center ${ring}`}>
      <div className="text-2xl mb-3 opacity-60">{icon}</div>
      <p className="text-sm font-medium">{title}</p>
      {description && <p className="mt-1.5 text-xs text-[var(--color-subtle)]">{description}</p>}
      {actionText && onAction && (
        <div className="mt-4 flex justify-center">
          <Button variant="secondary" size="sm" onClick={onAction}>{actionText}</Button>
        </div>
      )}
      {children}
    </div>
  )
}
