import { clsx } from 'clsx'

type BadgeVariant = 'default' | 'accent' | 'gold' | 'outline' | 'success' | 'warning' | 'danger' | 'navy'

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
}

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-[var(--cream)] text-[var(--slate)] border border-[var(--border)]',
  accent: 'bg-[var(--accent-pale)] text-[var(--accent)] border border-[var(--accent-pale)]',
  gold: 'bg-amber-50 text-[var(--gold)] border border-amber-100',
  outline: 'bg-transparent text-[var(--navy)] border border-[var(--navy)]',
  success: 'bg-emerald-50 text-emerald-700 border border-emerald-100',
  warning: 'bg-amber-50 text-amber-700 border border-amber-100',
  danger: 'bg-red-50 text-red-700 border border-red-100',
  navy: 'bg-[var(--navy)] text-white border border-[var(--navy)]',
}

export function Badge({ variant = 'default', className, children, ...props }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium',
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  )
}
