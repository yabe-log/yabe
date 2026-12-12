'use client'
import { useCallback, useMemo, type MouseEvent } from 'react'
import { Blocks, Elements, useYooptaEditor, type PluginElementRenderProps, type SlateElement } from '@yoopta/editor'
import { Editor, Path, Transforms, type Location } from 'slate'
import { Plus, Trash2 } from 'lucide-react'

const iconButtonClass = 'inline-flex size-6 cursor-pointer items-center justify-center rounded-xl text-(--text)/48 transition-colors hover:bg-(--text)/8 hover:text-(--text)'

export const StepContainerElement = ({ attributes, children }: PluginElementRenderProps) => {
  return (
    <div {...attributes} className='my-3 w-full'>
      {children}
    </div>
  )
}

export const StepListElement = ({ attributes, children }: PluginElementRenderProps) => {
  return (
    <ol {...attributes} className='relative m-0 flex list-none flex-col gap-4 p-0'>
      {children}
    </ol>
  )
}

export const StepListItemElement = ({ attributes, children, element }: PluginElementRenderProps) => {
  const order = (element.props as { order?: number } | undefined)?.order ?? 1

  return (
    <li
      {...attributes}
      className='group/step relative flex gap-3.5 pl-9 before:absolute before:left-3 before:top-7 before:bottom-[-16px] before:w-px before:bg-(--text)/12 last:before:hidden'
    >
      <span
        contentEditable={false}
        className='absolute left-0 top-0.5 flex size-6 select-none items-center justify-center rounded-full bg-(--text)/8 text-xs font-semibold tabular-nums text-(--text)/72'
      >
        {order}
      </span>
      <div className='min-w-0 flex-1'>{children}</div>
    </li>
  )
}

export const StepListItemHeadingElement = ({ attributes, children, element, blockId }: PluginElementRenderProps) => {
  const editor = useYooptaEditor()

  const parentStepItem = useMemo(() => {
    const slate = Blocks.getBlockSlate(editor, { id: blockId })
    if (!slate) return undefined
    try {
      const elementPath = Elements.getElementPath(editor, { blockId, element })
      return Editor.parent(slate, elementPath as Location)[0] as SlateElement
    } catch {
      return undefined
    }
  }, [editor, blockId, element])

  const parentStepItemPath = useMemo(() => {
    if (!parentStepItem) return undefined
    try {
      return Elements.getElementPath(editor, { blockId, element: parentStepItem })
    } catch {
      return undefined
    }
  }, [editor, blockId, parentStepItem])

  const addStep = useCallback((e: MouseEvent) => {
    if (editor.readOnly) return
    e.preventDefault()
    e.stopPropagation()

    const slate = Blocks.getBlockSlate(editor, { id: blockId })
    if (!slate || !parentStepItemPath) return

    const currentOrder = (parentStepItem?.props as { order?: number } | undefined)?.order ?? 1
    const newStep = editor.y('step-list-item', {
      props: { order: currentOrder + 1 },
      children: [
        editor.y('step-list-item-heading'),
        editor.y('step-list-item-content'),
      ],
    })

    Editor.withoutNormalizing(slate, () => {
      const nextPath = Path.next(parentStepItemPath)
      Transforms.insertNodes(slate, newStep, { at: nextPath })
      const nextLeafPath = [...nextPath, 0, 0]
      setTimeout(() => {
        Transforms.select(slate, { offset: 0, path: nextLeafPath })
      }, 0)
    })
  }, [editor, blockId, parentStepItem, parentStepItemPath])

  const deleteStep = useCallback((e: MouseEvent) => {
    if (editor.readOnly) return
    e.preventDefault()
    e.stopPropagation()

    if (!parentStepItem || !parentStepItemPath) return

    const items = Elements.getElementChildren(editor, { blockId, type: 'step-list' })
    if (items?.length === 1) {
      Blocks.deleteBlock(editor, { blockId })
      return
    }

    Elements.deleteElement(editor, { blockId, type: 'step-list-item', path: parentStepItemPath })
  }, [editor, blockId, parentStepItem, parentStepItemPath])

  return (
    <div {...attributes} className='flex items-start justify-between gap-2 text-base font-semibold leading-7 text-(--text)'>
      <div className='min-w-0 flex-1'>{children}</div>
      {!editor.readOnly && (
        <div
          contentEditable={false}
          className='flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover/step:opacity-100'
        >
          <button type='button' onClick={addStep} className={iconButtonClass} title='Add step' aria-label='Add step'>
            <Plus className='size-3.5' aria-hidden='true' />
          </button>
          <button type='button' onClick={deleteStep} className={iconButtonClass} title='Delete step' aria-label='Delete step'>
            <Trash2 className='size-3.5' aria-hidden='true' />
          </button>
        </div>
      )}
    </div>
  )
}

export const StepListItemContentElement = ({ attributes, children }: PluginElementRenderProps) => {
  return (
    <div {...attributes} className='mt-1 text-sm leading-relaxed text-(--text)/72'>
      {children}
    </div>
  )
}
