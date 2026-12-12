import type { ComponentProps } from 'react'
import { cn } from '@/utils/utils'

export function Input ({ className, type, variant = 'box', ...props }: ComponentProps<'input'> & { variant?: 'box' | 'line' }) {
  const base = 'flex h-10 w-full min-w-0 rounded-3xl bg-(--text)/5 px-4 py-2 text-sm tracking-[-0.39px] outline-none transition-colors duration-150 placeholder:text-(--text)/40 hover:bg-(--text)/8 focus-visible:bg-(--text)/12 disabled:pointer-events-none disabled:opacity-50'

  const line = 'rounded-none border-b border-(--text)/24 bg-transparent px-0 hover:bg-transparent focus-visible:border-(--text) focus-visible:bg-transparent'

  return (
    (type === 'file'
      ? (
        <input
          data-slot='input'
          className={cn(base, variant === 'line' && line, 'file:mr-3 file:inline-flex file:border-0 file:bg-transparent file:text-sm file:font-medium', className)}
          type={type}
          {...props}
        />
        )
      : (
        <input
          data-slot='input'
          className={cn(base, variant === 'line' && line, className)}
          type={type}
          {...props}
        />
        ))
  )
}
