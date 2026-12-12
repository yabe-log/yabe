'use client'
import { useCallback } from 'react'
import { Elements, useBlockData, useYooptaEditor, type PluginElementRenderProps } from '@yoopta/editor'
import { useNumberListCount, type TodoListElementProps } from '@yoopta/lists'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/utils/cn'

export const BulletedListElement = ({ attributes, children }: PluginElementRenderProps) => {
  return (
    <div {...attributes} className='my-1 flex items-start gap-2.5 pl-1 text-(--text)'>
      <span
        contentEditable={false}
        aria-hidden='true'
        className='mt-2.5 size-1.5 shrink-0 select-none rounded-full bg-(--text)/56'
      />
      <div className='min-w-0 flex-1 leading-7'>{children}</div>
    </div>
  )
}

export const NumberedListElement = ({ attributes, children, blockId }: PluginElementRenderProps) => {
  const block = useBlockData(blockId)
  const count = useNumberListCount(block)

  return (
    <div {...attributes} className='my-1 flex items-start gap-2.5 pl-1 text-(--text)'>
      <span
        contentEditable={false}
        className='min-w-5 shrink-0 select-none text-right text-sm font-medium leading-7 tabular-nums text-(--text)/56'
      >
        {count}.
      </span>
      <div className='min-w-0 flex-1 leading-7'>{children}</div>
    </div>
  )
}

export const TodoListElement = ({ attributes, children, element, blockId }: PluginElementRenderProps) => {
  const editor = useYooptaEditor()
  const props = element.props as TodoListElementProps | undefined
  const checked = Boolean(props?.checked)

  const handleCheckedChange = useCallback((nextChecked: boolean) => {
    if (editor.readOnly) return
    Elements.updateElement(editor, {
      blockId,
      type: 'todo-list',
      props: { ...props, checked: nextChecked },
    })
  }, [editor, blockId, props])

  return (
    <div {...attributes} className='my-1 flex items-start gap-2.5 pl-1 text-(--text)'>
      <span contentEditable={false} className='mt-1 shrink-0 select-none'>
        <Checkbox
          checked={checked}
          disabled={editor.readOnly}
          onCheckedChange={handleCheckedChange}
          aria-label='Toggle task completion'
        />
      </span>
      <div
        className={cn(
          'min-w-0 flex-1 leading-7 transition-colors',
          checked && 'text-(--text)/45 line-through'
        )}
      >
        {children}
      </div>
    </div>
  )
}
