'use client'
import { useCallback } from 'react'
import { Elements, useYooptaEditor, type PluginElementRenderProps } from '@yoopta/editor'
import type { CalloutElementProps } from '@yoopta/callout'
import { AlertCircle, AlertTriangle, CheckCircle2, Info, Lightbulb } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/utils/cn'

type CalloutTheme = CalloutElementProps['theme']

const CALLOUT_THEMES: Record<CalloutTheme, {
  label: string
  containerClass: string
  iconClass: string
  Icon: typeof Info
}> = {
  default: {
    label: 'Note',
    containerClass: 'bg-(--text)/5 text-(--text)',
    iconClass: 'text-(--text)/64',
    Icon: Lightbulb,
  },
  info: {
    label: 'Info',
    containerClass: 'bg-blue-500/8 text-(--text)',
    iconClass: 'text-blue-600 dark:text-blue-400',
    Icon: Info,
  },
  success: {
    label: 'Success',
    containerClass: 'bg-emerald-500/8 text-(--text)',
    iconClass: 'text-emerald-600 dark:text-emerald-400',
    Icon: CheckCircle2,
  },
  warning: {
    label: 'Warning',
    containerClass: 'bg-amber-500/10 text-(--text)',
    iconClass: 'text-amber-600 dark:text-amber-400',
    Icon: AlertTriangle,
  },
  error: {
    label: 'Error',
    containerClass: 'bg-red-500/10 text-(--text)',
    iconClass: 'text-red-600 dark:text-red-400',
    Icon: AlertCircle,
  },
}

const THEME_KEYS: CalloutTheme[] = ['default', 'info', 'success', 'warning', 'error']

export const CalloutElement = ({ attributes, children, element, blockId }: PluginElementRenderProps) => {
  const editor = useYooptaEditor()
  const props = element.props as CalloutElementProps | undefined
  const theme: CalloutTheme = props?.theme && props.theme in CALLOUT_THEMES ? props.theme : 'default'
  const current = CALLOUT_THEMES[theme]
  const Icon = current.Icon

  const handleSelectTheme = useCallback((nextTheme: CalloutTheme) => {
    if (editor.readOnly) return
    Elements.updateElement(editor, {
      blockId,
      type: 'callout',
      props: { ...props, theme: nextTheme },
    })
  }, [editor, blockId, props])

  return (
    <div
      {...attributes}
      data-slot='callout'
      data-theme={theme}
      className={cn(
        'my-2 flex items-start gap-3 rounded-2xl px-4 py-3.5 text-sm leading-relaxed transition-colors duration-150',
        current.containerClass
      )}
    >
      <div contentEditable={false} className='mt-0.5 shrink-0 select-none'>
        {editor.readOnly
          ? (
            <span className={cn('inline-flex size-6 items-center justify-center rounded-xl', current.iconClass)}>
              <Icon className='size-4' aria-hidden='true' />
            </span>
            )
          : (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type='button'
                    title='Change callout theme'
                    aria-label='Change callout theme'
                    className={cn(
                      'inline-flex size-6 cursor-pointer items-center justify-center rounded-xl transition-colors hover:bg-(--text)/8',
                      current.iconClass
                    )}
                  >
                    <Icon className='size-4' aria-hidden='true' />
                  </button>
                }
              />
              <DropdownMenuContent align='start' sideOffset={6}>
                {THEME_KEYS.map((key) => {
                  const ItemIcon = CALLOUT_THEMES[key].Icon
                  return (
                    <DropdownMenuItem
                      key={key}
                      onClick={() => handleSelectTheme(key)}
                      className={cn(key === theme && 'bg-(--text)/6 font-medium')}
                    >
                      <ItemIcon className={cn('size-4', CALLOUT_THEMES[key].iconClass)} />
                      <span>{CALLOUT_THEMES[key].label}</span>
                    </DropdownMenuItem>
                  )
                })}
              </DropdownMenuContent>
            </DropdownMenu>
            )}
      </div>
      <div className='min-w-0 flex-1'>{children}</div>
    </div>
  )
}
