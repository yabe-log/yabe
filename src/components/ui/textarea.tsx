import { cn } from '@/utils/utils'

export function Textarea ({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot='textarea'
      className={cn(
        'lily-textarea-1 flex field-sizing-content min-h-20 w-full resize-none rounded-3xl bg-(--text)/5 px-4 py-2.5 text-sm leading-[1.5] tracking-[-0.39px] transition-colors duration-150 outline-none placeholder:text-(--text)/40 hover:bg-(--text)/8 focus-visible:bg-(--text)/12 disabled:pointer-events-none disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
}
