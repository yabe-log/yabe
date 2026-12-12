'use client'
import { useCallback, useMemo, useReducer, type MouseEvent } from 'react'
import { useYooptaEditor, Blocks, Elements, type PluginElementRenderProps, type SlateElement } from '@yoopta/editor'
import { Editor, Element, Transforms, Path, type Location } from 'slate'
import { Plus, Trash2 } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'

const iconButtonClass = 'flex items-center justify-center rounded-sm opacity-70 transition-opacity hover:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-(--text)/30 p-1'

export const AccordionList = ({ attributes, children, blockId, element }: PluginElementRenderProps) => {
  const editor = useYooptaEditor()

  const values = useMemo(() => {
    const expandedIds: string[] = []
    for (const listItem of element.children as SlateElement[]) {
      if (listItem.type === 'accordion-list-item' && listItem.props?.isExpanded) {
        expandedIds.push(listItem.id as string)
      }
    }
    return expandedIds
  }, [element])

  const onValueChange = (value: string[]) => {
    const slate = Blocks.getBlockSlate(editor, { id: blockId })
    if (!slate) return

    const itemNodes = Editor.nodes<SlateElement>(slate, {
      match: (n) => Element.isElement(n) && (n as SlateElement).type === 'accordion-list-item',
    })

    Editor.withoutNormalizing(slate, () => {
      for (const [node, path] of itemNodes) {
        const shouldBeExpanded = value.includes(node.id as string)
        if (node.props?.isExpanded !== shouldBeExpanded) {
          Transforms.setNodes<SlateElement>(
            slate,
            { props: { ...node.props, isExpanded: shouldBeExpanded } },
            { at: path }
          )
        }
      }
    })
  }

  return (
    <Accordion
      className='w-full mt-2' value={values}
      onValueChange={onValueChange} {...attributes}
    >
      {children}
    </Accordion>
  )
}

export const AccordionListItem = ({ attributes, children, element }: PluginElementRenderProps) => (
  <AccordionItem
    value={element.id}
    data-state={element.props?.isExpanded ? 'open' : 'closed'}
    {...attributes}
  >
    {children}
  </AccordionItem>
)

export const AccordionListItemContent = ({ attributes, children }: PluginElementRenderProps) => (
  <AccordionContent {...attributes}>
    {children}
  </AccordionContent>
)

export const AccordionListItemHeading = ({ attributes, children, element, blockId }: PluginElementRenderProps) => {
  const editor = useYooptaEditor()
  const [, forceRerender] = useReducer((x: number) => x + 1, 0)

  const parentListItem = useMemo(() => {
    const slate = Blocks.getBlockSlate(editor, { id: blockId })
    if (!slate) return undefined

    try {
      const elementPath = Elements.getElementPath(editor, { blockId, element })
      return Editor.parent(slate, elementPath as Location)[0] as SlateElement
    } catch {
      // The element may not be mounted in the slate tree yet.
      return undefined
    }
  }, [editor, blockId, element])

  const parentListItemPath = useMemo(() => {
    if (!parentListItem) return undefined

    try {
      return Elements.getElementPath(editor, { blockId, element: parentListItem })
    } catch {
      return undefined
    }
  }, [editor, blockId, parentListItem])

  const isExpanded = parentListItem?.props?.isExpanded ?? false

  const toggleListItem = useCallback(() => {
    if (parentListItem && parentListItemPath) {
      Elements.updateElement(editor, {
        blockId,
        type: parentListItem.type,
        props: { ...parentListItem.props, isExpanded: !isExpanded },
        path: parentListItemPath,
      })
    }
    forceRerender()
  }, [editor, blockId, parentListItem, parentListItemPath, isExpanded])

  const deleteListItem = useCallback((e: MouseEvent) => {
    if (editor.readOnly) return
    e.preventDefault()
    e.stopPropagation()

    if (!parentListItem || !parentListItemPath) return

    const listItems = Elements.getElementChildren(editor, { blockId, type: 'accordion-list' })
    if (listItems?.length === 1) {
      Blocks.deleteBlock(editor, { blockId })
      return
    }

    Elements.deleteElement(editor, { blockId, type: 'accordion-list-item', path: parentListItemPath })
  }, [editor, blockId, parentListItem, parentListItemPath])

  const addListItem = useCallback((e: MouseEvent) => {
    if (editor.readOnly) return
    e.preventDefault()
    e.stopPropagation()

    const slate = Blocks.getBlockSlate(editor, { id: blockId })
    if (!slate || !parentListItemPath) return

    const newListItem = editor.y('accordion-list-item', {
      props: { isExpanded: false },
      children: [
        editor.y('accordion-list-item-heading'),
        editor.y('accordion-list-item-content'),
      ],
    })

    Editor.withoutNormalizing(slate, () => {
      const nextListItemPath = Path.next(parentListItemPath)
      Transforms.insertNodes(slate, newListItem, { at: nextListItemPath })
      const nextLeafPath = [...nextListItemPath, 0, 0]

      setTimeout(() => {
        Transforms.select(slate, { offset: 0, path: nextLeafPath })
      }, 0)
    })
  }, [editor, blockId, parentListItemPath])

  return (
    <div
      {...attributes}
      data-expanded={isExpanded || undefined}
      className='flex flex-1 items-start justify-between gap-4 rounded-md py-4 text-left text-sm font-medium px-5'
    >
      <div className='flex-1 min-w-0'>{children}</div>

      <div className='flex shrink-0 items-center gap-1' contentEditable={false}>
        {!editor.readOnly && (
          <>
            <button type='button' onClick={addListItem} className={iconButtonClass} title='Add accordion item'>
              <Plus className='size-4 shrink-0 text-(--text)/40' />
            </button>
            <button type='button' onClick={deleteListItem} className={iconButtonClass} title='Delete accordion item'>
              <Trash2 className='size-4 shrink-0 text-(--text)/40' />
            </button>
          </>
        )}
        {/* AccordionTrigger already renders its own animated chevron */}
        <AccordionTrigger type='button' onClick={toggleListItem} className='p-1 py-1 flex-none' />
      </div>
    </div>
  )
}
