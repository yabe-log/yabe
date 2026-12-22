import { cn } from '@/utils/utils'

export function Spinner ({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot='spinner'
      role='status'
      aria-label='Loading'
      className={cn(
        // currentColor, so the spinner reads correctly on any surface it is dropped onto —
        // a solid button, a destructive button, a coloured banner
        'lily-spinner-1 size-5 animate-spin rounded-full border-2 border-current/12 border-t-current',
        className
      )}
      {...props}
    />
  )
}
