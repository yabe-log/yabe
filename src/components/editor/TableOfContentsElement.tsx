'use client'
import { useCallback, useState } from 'react'
import { Elements, useYooptaEditor, type PluginElementRenderProps } from '@yoopta/editor'
import {
  DEFAULT_HEADING_TYPES,
  useTableOfContentsItems,
  type TableOfContentsDepth,
  type TableOfContentsElementProps,
} from '@yoopta/table-of-contents'
import { ChevronDown, ListTree, Settings2 } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/utils/cn'

const DEPTH_PADDING: Record<number, string> = {
  1: 'pl-0',
  2: 'pl-4',
  3: 'pl-8',
}

export const TableOfContentsElement = ({ attributes, children, element, blockId }: PluginElementRenderProps) => {
  const editor = useYooptaEditor()
  const props = element.props as Partial<TableOfContentsElementProps> | undefined
  const depth: TableOfContentsDepth = props?.depth ?? 3
  const title = props?.title ?? 'Table of Contents'
  const headingTypes = props?.headingTypes ?? DEFAULT_HEADING_TYPES
  const showNumbers = props?.showNumbers ?? false
  const collapsible = props?.collapsible ?? true

  const [collapsed, setCollapsed] = useState(false)
  const items = useTableOfContentsItems(editor, blockId, { depth, headingTypes })

  const updateProps = useCallback((patch: Partial<TableOfContentsElementProps>) => {
    if (editor.readOnly) return
    Elements.updateElement(editor, {
      blockId,
      type: 'table-of-contents',
      props: {
        depth,
        title,
        headingTypes,
        showNumbers,
        collapsible,
        ...patch,
      },
    })
  }, [editor, blockId, depth, title, headingTypes, showNumbers, collapsible])

  const scrollToHeading = (targetBlockId: string) => {
    const el = document.querySelector(`[data-yoopta-block-id="${targetBlockId}"]`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div {...attributes} className='my-3 w-full'>
      <div
        contentEditable={false}
        className='rounded-2xl bg-(--text)/4 p-4 select-none'
      >
        <div className='flex items-center justify-between gap-2'>
          <button
            type='button'
            disabled={!collapsible}
            onClick={() => collapsible && setCollapsed((prev) => !prev)}
            className='flex items-center gap-2 text-sm font-semibold text-(--text) disabled:cursor-default'
          >
            <ListTree className='size-4 text-(--text)/56' aria-hidden='true' />
            <span>{title || 'Table of Contents'}</span>
            {collapsible && (
              <ChevronDown
                className={cn(
                  'size-4 text-(--text)/40 transition-transform duration-200',
                  collapsed && '-rotate-90'
                )}
                aria-hidden='true'
              />
            )}
          </button>

          {!editor.readOnly && (
            <Popover>
              <PopoverTrigger
                render={
                  <button
                    type='button'
                    title='TOC settings'
                    aria-label='Table of contents settings'
                    className='inline-flex size-7 cursor-pointer items-center justify-center rounded-xl text-(--text)/56 transition-colors hover:bg-(--text)/8 hover:text-(--text)'
                  >
                    <Settings2 className='size-3.5' aria-hidden='true' />
                  </button>
                }
              />
              <PopoverContent align='end' className='w-64 space-y-3 p-4'>
                <div className='space-y-1.5'>
                  <label className='text-xs font-medium text-(--text)/64'>Title</label>
                  <Input
                    value={title}
                    onChange={(e) => updateProps({ title: e.target.value })}
                    placeholder='Table of Contents'
                    className='h-9 text-xs'
                  />
                </div>
                <div className='space-y-1.5'>
                  <label className='text-xs font-medium text-(--text)/64'>Heading depth</label>
                  <Select
                    value={String(depth)}
                    onValueChange={(val) => {
                      if (!val) return
                      const parsed = Number(val) as TableOfContentsDepth
                      updateProps({ depth: parsed })
                    }}
                  >
                    <SelectTrigger className='h-9 w-full text-xs'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='1'>H1 only</SelectItem>
                      <SelectItem value='2'>Up to H2</SelectItem>
                      <SelectItem value='3'>Up to H3</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <label className='flex cursor-pointer items-center gap-2 text-xs text-(--text)/80'>
                  <Checkbox
                    checked={showNumbers}
                    onCheckedChange={(checked) => updateProps({ showNumbers: Boolean(checked) })}
                  />
                  <span>Show numbers</span>
                </label>
              </PopoverContent>
            </Popover>
          )}
        </div>

        {!collapsed && (
          <nav aria-label='Table of contents' className='mt-3'>
            {items.length === 0
              ? (
                <p className='text-xs text-(--text)/48'>
                  Add headings to generate a table of contents.
                </p>
                )
              : (
                <ul className='space-y-1'>
                  {items.map((item, idx) => (
                    <li key={item.id} className={DEPTH_PADDING[item.level] ?? 'pl-0'}>
                      <button
                        type='button'
                        onClick={() => scrollToHeading(item.id)}
                        className='w-full cursor-pointer truncate rounded-lg px-2 py-1 text-left text-sm text-(--text)/72 transition-colors hover:bg-(--text)/6 hover:text-(--text)'
                      >
                        {showNumbers && (
                          <span className='mr-1.5 tabular-nums text-(--text)/44'>{idx + 1}.</span>
                        )}
                        {item.text || 'Untitled heading'}
                      </button>
                    </li>
                  ))}
                </ul>
                )}
          </nav>
        )}
      </div>
      {children}
    </div>
  )
}
