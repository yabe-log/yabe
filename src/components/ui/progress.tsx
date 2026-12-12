import { Progress as ProgressPrimitive } from '@base-ui/react/progress'
import { cn } from '@/utils/utils'

export function Progress ({ className, max = 100, value, ...props }: Omit<ProgressPrimitive.Root.Props, 'children'>) {
  return (
    <ProgressPrimitive.Root data-slot='progress' value={value} max={max} {...props}>
      <ProgressPrimitive.Track
        className={cn('lily-progress-1 relative h-2 w-full overflow-hidden rounded-full bg-(--text)/8', className)}
      >
        <ProgressPrimitive.Indicator
          data-slot='progress-indicator'
          className='lily-progress-2 h-full rounded-full bg-(--text) transition-[width] duration-300'
        />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  )
}
