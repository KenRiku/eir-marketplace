import { clsx } from 'clsx'

type CardVariant = 'default' | 'bordered' | 'navy' | 'elevated'

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant
}

const variantClasses: Record<CardVariant, string> = {
  default: 'bg-white border border-[var(--border)] rounded-xl',
  bordered: 'bg-white border-2 border-[var(--border-dark)] rounded-xl',
  navy: 'bg-[var(--navy)] text-white rounded-xl',
  elevated: 'bg-white rounded-xl shadow-lg border border-[var(--border)]',
}

export function Card({ variant = 'default', className, children, ...props }: CardProps) {
  return (
    <div className={clsx(variantClasses[variant], className)} {...props}>
      {children}
    </div>
  )
}

export function CardHeader({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={clsx('px-6 pt-6 pb-4', className)} {...props}>
      {children}
    </div>
  )
}

export function CardContent({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={clsx('px-6 pb-6', className)} {...props}>
      {children}
    </div>
  )
}

export function CardFooter({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={clsx('px-6 py-4 border-t border-[var(--border)]', className)} {...props}>
      {children}
    </div>
  )
}

export function CardTitle({ className, children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={clsx('font-display text-xl font-semibold text-[var(--navy)]', className)} {...props}>
      {children}
    </h3>
  )
}
