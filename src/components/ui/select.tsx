import { Select as SelectPrimitive } from '@base-ui/react/select'
import { CheckIcon, ChevronsUpDownIcon } from 'lucide-react'
import { cn } from '@/utils/utils'
import { Separator } from '@/components/ui/separator'

export function Select<Value = string, Multiple extends boolean | undefined = false> (props: SelectPrimitive.Root.Props<Value, Multiple>) {
  return <SelectPrimitive.Root {...props} />
}

export function SelectValue ({ ...props }: SelectPrimitive.Value.Props) {
  return <SelectPrimitive.Value data-slot='select-value' {...props} />
}

export function SelectTrigger ({ className, children, ...props }: SelectPrimitive.Trigger.Props) {
  return (
    <SelectPrimitive.Trigger
      data-slot='select-trigger'
      className={cn(
        'lily-select-trigger-1 flex h-10 w-fit min-w-44 cursor-pointer items-center justify-between gap-2 rounded-3xl bg-(--text)/5 px-4 py-2 text-sm tracking-[-0.39px] transition-colors duration-150 outline-none hover:bg-(--text)/8 focus-visible:bg-(--text)/12 disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon
        render={<ChevronsUpDownIcon className='lily-select-trigger-2 size-4 shrink-0 text-(--text)/40' aria-hidden='true' />}
      />
    </SelectPrimitive.Trigger>
  )
}

export function SelectContent ({ className, sideOffset = 6, children, portalProps, ...props }: SelectPrimitive.Popup.Props & {
  sideOffset?: SelectPrimitive.Positioner.Props['sideOffset']
  portalProps?: SelectPrimitive.Portal.Props
}) {
  return (
    <SelectPrimitive.Portal {...portalProps}>
      <SelectPrimitive.Positioner sideOffset={sideOffset} alignItemWithTrigger={false} className='z-50'>
        <SelectPrimitive.Popup
          data-slot='select-content'
          className={cn(
            'lily-select-content-1 relative max-h-72 min-w-(--anchor-width) origin-(--transform-origin) overflow-y-auto overscroll-contain rounded-2xl bg-(--bg-elevated) p-1.5 shadow-lg outline-none data-ending-style:animate-out data-ending-style:fade-out-0 data-ending-style:zoom-out-95 data-starting-style:animate-in data-starting-style:fade-in-0 data-starting-style:zoom-in-95',
            className
          )}
          {...props}
        >
          <SelectPrimitive.List>
            {children}
          </SelectPrimitive.List>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

export function SelectItem ({ className, children, ...props }: SelectPrimitive.Item.Props) {
  return (
    <SelectPrimitive.Item
      data-slot='select-item'
      className={cn(
        'lily-select-item-1 relative flex w-full cursor-default items-center rounded-xl py-2 ps-3 pe-8 text-sm tracking-[-0.39px] outline-none select-none data-highlighted:bg-(--text)/8 data-disabled:pointer-events-none data-disabled:opacity-50',
        className
      )}
      {...props}
    >
      <SelectPrimitive.ItemText className='lily-select-item-2 grow whitespace-nowrap'>
        {children}
      </SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator
        className='lily-select-item-3 absolute end-2.5 flex size-4 items-center justify-center'
      >
        <CheckIcon className='lily-select-item-4 size-4' aria-hidden='true' />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}

export function SelectGroup ({ className, ...props }: SelectPrimitive.Group.Props) {
  return (
    <SelectPrimitive.Group
      data-slot='select-group'
      className={cn('[&:not(:first-child)]:mt-1', className)}
      {...props}
    />
  )
}

export function SelectGroupHeading ({ className, ...props }: SelectPrimitive.GroupLabel.Props) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot='select-group-heading'
      className={cn('lily-select-group-heading-1 px-3 py-1.5 text-xs tracking-[-0.3px] text-(--text)/40 select-none', className)}
      {...props}
    />
  )
}

// bleeds past the menu's p-1.5 so the rule spans the full popover
export function SelectSeparator ({ className, ...props }: React.ComponentProps<typeof Separator>) {
  return (
    <Separator data-slot='select-separator' className={cn('-mx-1.5 my-1.5 w-auto', className)} {...props} />
  )
}
