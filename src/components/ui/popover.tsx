import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import { cn } from '@/utils/utils'

export function Popover ({ ...props }: PopoverPrimitive.Root.Props) {
  return (
    <PopoverPrimitive.Root {...props} />
  )
}

export function PopoverTrigger ({ ...props }: PopoverPrimitive.Trigger.Props) {
  return (
    <PopoverPrimitive.Trigger data-slot='popover-trigger' {...props} />
  )
}

export function PopoverContent ({ className, sideOffset = 6, align = 'center', portalProps, children, ...props }: PopoverPrimitive.Popup.Props & {
  align?: PopoverPrimitive.Positioner.Props['align']
  sideOffset?: PopoverPrimitive.Positioner.Props['sideOffset']
  portalProps?: PopoverPrimitive.Portal.Props
}) {
  return (
    <PopoverPrimitive.Portal {...portalProps}>
      <PopoverPrimitive.Positioner sideOffset={sideOffset} align={align}>
        <PopoverPrimitive.Popup data-slot='popover-content' className={cn('lily-popover-content-1 z-50 w-72 origin-(--transform-origin) rounded-3xl bg-(--bg-elevated) p-5 shadow-lg outline-none data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95', className)} {...props}>
          <PopoverPrimitive.Viewport>
            {children}
          </PopoverPrimitive.Viewport>
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}
