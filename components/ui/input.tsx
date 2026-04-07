'use client'

import { forwardRef } from 'react'
import { clsx } from 'clsx'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, className, id, ...props },
  ref
) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-[var(--navy)]"
        >
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        className={clsx(
          'w-full rounded-md border px-3.5 py-2.5 text-sm text-[var(--navy)] bg-white placeholder:text-[var(--slate-light)] transition-colors',
          'focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent',
          error
            ? 'border-red-400 focus:ring-red-400'
            : 'border-[var(--border)] hover:border-[var(--border-dark)]',
          className
        )}
        {...props}
      />
      {hint && !error && (
        <p className="text-xs text-[var(--slate-light)]">{hint}</p>
      )}
      {error && (
        <p className="text-xs text-red-500">{error}</p>
      )}
    </div>
  )
})
