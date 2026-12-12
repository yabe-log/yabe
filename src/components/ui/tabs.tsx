import { createContext, useContext } from 'react'
import { Tabs as TabsPrimitive } from '@base-ui/react/tabs'
import { cn } from '@/utils/utils'

type TabsPresentation = { variant: 'default' | 'segmented', size: 'sm' | 'lg' }

const TabsContext = createContext<TabsPresentation>({ variant: 'default', size: 'sm' })

export function Tabs ({ className, variant = 'default', size = 'sm', ...props }: TabsPrimitive.Root.Props & Partial<TabsPresentation>) {
  return (
    <TabsContext.Provider value={{ variant, size }}>
      <TabsPrimitive.Root
        data-slot='tabs'
        className={cn('lily-tabs-1 flex flex-col gap-3', className)}
        {...props}
      />
    </TabsContext.Provider>
  )
}

export function TabsList ({ className, ...props }: TabsPrimitive.List.Props) {
  const { variant, size } = useContext(TabsContext)
  return (
    <TabsPrimitive.List
      data-slot='tabs-list'
      className={cn(
        variant === 'segmented'
          ? 'lily-tabs-list-segmented inline-flex w-fit items-center gap-1 rounded-3xl bg-(--text)/5 p-1'
          : 'lily-tabs-list-1 inline-flex w-fit items-center gap-1 rounded-3xl bg-(--text)/5 p-1',
        variant === 'segmented' && size === 'lg' && 'lily-tabs-list-segmented-large p-1',
        className
      )}
      {...props}
    />
  )
}

export function TabsTrigger ({ className, ...props }: TabsPrimitive.Tab.Props) {
  const { variant, size } = useContext(TabsContext)
  return (
    <TabsPrimitive.Tab
      data-slot='tabs-trigger'
      className={cn(
        variant === 'segmented'
          ? 'lily-tabs-trigger-segmented inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-1.5 text-sm tracking-[-0.39px] whitespace-nowrap text-(--text)/56 transition-colors duration-150 outline-none hover:text-(--text) disabled:pointer-events-none disabled:opacity-50 data-active:bg-(--bg-elevated) data-active:font-medium data-active:text-(--text) data-active:shadow-sm'
          : 'lily-tabs-trigger-1 inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-1.5 text-sm tracking-[-0.39px] whitespace-nowrap text-(--text)/56 transition-colors duration-150 outline-none hover:text-(--text) disabled:pointer-events-none disabled:opacity-50 data-active:bg-(--bg-elevated) data-active:font-medium data-active:text-(--text) data-active:shadow-sm',
        variant === 'segmented' && size === 'lg' && 'lily-tabs-trigger-segmented-large px-5 py-2 text-base',
        className
      )}
      {...props}
    />
  )
}

export function TabsContent ({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot='tabs-content'
      className={cn('outline-none', className)}
      {...props}
    />
  )
}
