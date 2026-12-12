'use client'
import { useCallback, useMemo, useState, type MouseEvent } from 'react'
import { useYooptaEditor, Blocks, Elements, type PluginElementRenderProps, type SlateElement } from '@yoopta/editor'
import { Editor, Element, Transforms, Path, type Location } from 'slate'
import { Plus, Trash2 } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'

const iconButtonClass = 'flex items-center justify-center rounded-lg opacity-70 transition-opacity hover:opacity-100 hover:bg-(--text)/8 focus:outline-none focus-visible:ring-2 focus-visible:ring-(--text)/30 p-1'

const getExpandedIds = (element: SlateElement): string[] => {
  const expandedIds: string[] = []
  for (const listItem of element.children as SlateElement[]) {
    if (listItem.type === 'accordion-list-item' && listItem.props?.isExpanded) {
      expandedIds.push(listItem.id as string)
    }
  }
  return expandedIds
}

export const AccordionList = ({ attributes, children, blockId, element }: PluginElementRenderProps) => {
  const editor = useYooptaEditor()
  const [readOnlyValues, setReadOnlyValues] = useState<string[]>(() => getExpandedIds(element))

  const slateValues = useMemo(() => getExpandedIds(element), [element])
  const values = editor.readOnly ? readOnlyValues : slateValues

  const onValueChange = useCallback((value: string[]) => {
    if (editor.readOnly) {
      setReadOnlyValues(value)
      return
    }

    const slate = Blocks.getBlockSlate(editor, { id: blockId })
    if (!slate) return

    const itemNodes = Array.from(
      Editor.nodes<SlateElement>(slate, {
        match: (n) => Element.isElement(n) && (n as SlateElement).type === 'accordion-list-item',
      })
    )

    Editor.withoutNormalizing(slate, () => {
      for (const [node, path] of itemNodes) {
        const shouldBeExpanded = value.includes(node.id as string)
        if (Boolean(node.props?.isExpanded) !== shouldBeExpanded) {
          Transforms.setNodes<SlateElement>(
            slate,
            { props: { ...node.props, isExpanded: shouldBeExpanded } },
            { at: path }
          )
        }
      }
    })
  }, [editor, blockId])

  return (
    <Accordion
      multiple
      keepMounted
      className='my-2 w-full rounded-2xl border border-(--text)/8 bg-(--bg-elevated)'
      value={values}
      onValueChange={onValueChange}
      {...attributes}
    >
      {children}
    </Accordion>
  )
}

export const AccordionListItem = ({ attributes, children, element }: PluginElementRenderProps) => (
  <AccordionItem
    value={element.id}
    className='last:border-b-0'
    {...attributes}
  >
    {children}
  </AccordionItem>
)

export const AccordionListItemContent = ({ attributes, children }: PluginElementRenderProps) => (
  <AccordionContent keepMounted className='px-5' {...attributes}>
    {children}
  </AccordionContent>
)

export const AccordionListItemHeading = ({ attributes, children, element, blockId }: PluginElementRenderProps) => {
  const editor = useYooptaEditor()

  const parentListItem = useMemo(() => {
    const slate = Blocks.getBlockSlate(editor, { id: blockId })
    if (!slate) return undefined

    try {
      const elementPath = Elements.getElementPath(editor, { blockId, element })
      return Editor.parent(slate, elementPath as Location)[0] as SlateElement
    } catch {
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
      props: { isExpanded: true },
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
      className='flex flex-1 items-center justify-between gap-4 px-5 py-3.5 text-left text-sm font-medium text-(--text)'
    >
      <div className='min-h-5 min-w-0 flex-1'>{children}</div>

      <div className='flex shrink-0 items-center gap-1 select-none' contentEditable={false}>
        {!editor.readOnly && (
          <>
            <button type='button' onClick={addListItem} className={iconButtonClass} title='Add accordion item' aria-label='Add accordion item'>
              <Plus className='size-4 shrink-0 text-(--text)/48' />
            </button>
            <button type='button' onClick={deleteListItem} className={iconButtonClass} title='Delete accordion item' aria-label='Delete accordion item'>
              <Trash2 className='size-4 shrink-0 text-(--text)/48' />
            </button>
          </>
        )}
        <AccordionTrigger type='button' className='flex-none p-1 py-1' aria-label='Toggle accordion item' />
      </div>
    </div>
  )
}
