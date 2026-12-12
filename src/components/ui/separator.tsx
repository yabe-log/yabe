import { Separator as SeparatorPrimitive } from '@base-ui/react/separator'
import { cn } from '@/utils/utils'

export function Separator ({ className, orientation = 'horizontal', ...props }: SeparatorPrimitive.Props) {
  return (
    <SeparatorPrimitive
      data-slot='separator'
      orientation={orientation}
      className={cn(
        'lily-separator-1 shrink-0 bg-(--text)/8',
        orientation === 'horizontal' ? 'lily-separator-2 h-px w-full' : 'lily-separator-3 h-full w-px',
        className
      )}
      {...props}
    />
  )
}
