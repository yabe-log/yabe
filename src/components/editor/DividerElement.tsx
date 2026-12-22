'use client'
import { useCallback } from 'react'
import { Elements, useYooptaEditor, type PluginElementRenderProps } from '@yoopta/editor'
import type { DividerElementProps, DividerTheme } from '@yoopta/divider'
import { SlidersHorizontal } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/utils/cn'

const DIVIDER_THEMES: Array<{ value: DividerTheme, label: string }> = [
  { value: 'solid', label: 'Solid' },
  { value: 'dashed', label: 'Dashed' },
  { value: 'dotted', label: 'Dotted' },
  { value: 'gradient', label: 'Gradient' },
]

export const DividerElement = ({ attributes, children, element, blockId }: PluginElementRenderProps) => {
  const editor = useYooptaEditor()
  const props = element.props as DividerElementProps | undefined
  const theme: DividerTheme = props?.theme ?? 'solid'

  const handleSelectTheme = useCallback((nextTheme: DividerTheme) => {
    if (editor.readOnly) return
    Elements.updateElement(editor, {
      blockId,
      type: 'divider',
      props: { ...props, theme: nextTheme },
    })
  }, [editor, blockId, props])

  return (
    <div
      {...attributes}
      className='group/divider relative my-4 flex items-center py-2'
    >
      <div contentEditable={false} className='w-full select-none'>
        {theme === 'solid' && (
          <Separator className='bg-(--text)/14' />
        )}
        {theme === 'dashed' && (
          <hr className='w-full border-0 border-t border-dashed border-(--text)/20' />
        )}
        {theme === 'dotted' && (
          <hr className='w-full border-0 border-t-2 border-dotted border-(--text)/24' />
        )}
        {theme === 'gradient' && (
          <div className='h-px w-full bg-gradient-to-r from-transparent via-(--text)/32 to-transparent' />
        )}

        {!editor.readOnly && (
          <div className='absolute right-1 top-1/2 -translate-y-1/2 opacity-0 transition-opacity group-hover/divider:opacity-100'>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type='button'
                    title='Divider style'
                    aria-label='Divider style'
                    className='inline-flex size-6 cursor-pointer items-center justify-center rounded-xl bg-(--bg-elevated) text-(--text)/56 shadow-sm transition-colors hover:bg-(--text)/8 hover:text-(--text)'
                  >
                    <SlidersHorizontal className='size-3.5' aria-hidden='true' />
                  </button>
                }
              />
              <DropdownMenuContent align='end' sideOffset={6}>
                {DIVIDER_THEMES.map((item) => (
                  <DropdownMenuItem
                    key={item.value}
                    onClick={() => handleSelectTheme(item.value)}
                    className={cn(item.value === theme && 'bg-(--text)/6 font-medium')}
                  >
                    {item.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>
      {children}
    </div>
  )
}
