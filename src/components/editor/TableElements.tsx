'use client'
import { useYooptaEditor, type PluginElementRenderProps } from '@yoopta/editor'
import { TableCommands, type TableElement as TableSlateElement } from '@yoopta/table'
import { Columns2, MoreHorizontal, Plus, Rows2, Trash2 } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/utils/cn'

type TableElementProps = TableSlateElement['props']

export const TableElement = ({ attributes, children, element, blockId }: PluginElementRenderProps) => {
  const editor = useYooptaEditor()
  const props = element.props as TableElementProps | undefined

  return (
    <div {...attributes} className='group/table relative my-3 w-full'>
      {!editor.readOnly && (
        <div
          contentEditable={false}
          className='mb-1.5 flex items-center justify-end gap-1 opacity-0 transition-opacity group-hover/table:opacity-100'
        >
          <button
            type='button'
            onClick={() => TableCommands.insertTableRow(editor, blockId, { insertMode: 'after' })}
            className='inline-flex h-7 cursor-pointer items-center gap-1 rounded-xl bg-(--text)/5 px-2.5 text-xs font-medium text-(--text)/72 transition-colors hover:bg-(--text)/10 hover:text-(--text)'
          >
            <Plus className='size-3' aria-hidden='true' />
            Row
          </button>
          <button
            type='button'
            onClick={() => TableCommands.insertTableColumn(editor, blockId, { insertMode: 'after' })}
            className='inline-flex h-7 cursor-pointer items-center gap-1 rounded-xl bg-(--text)/5 px-2.5 text-xs font-medium text-(--text)/72 transition-colors hover:bg-(--text)/10 hover:text-(--text)'
          >
            <Plus className='size-3' aria-hidden='true' />
            Col
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type='button'
                  aria-label='Table options'
                  title='Table options'
                  className='inline-flex size-7 cursor-pointer items-center justify-center rounded-xl bg-(--text)/5 text-(--text)/72 transition-colors hover:bg-(--text)/10 hover:text-(--text)'
                >
                  <MoreHorizontal className='size-3.5' aria-hidden='true' />
                </button>
              }
            />
            <DropdownMenuContent align='end' sideOffset={6}>
              <DropdownMenuItem onClick={() => TableCommands.toggleHeaderRow(editor, blockId)}>
                <Rows2 className='size-4' />
                <span>{props?.headerRow ? 'Disable header row' : 'Enable header row'}</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => TableCommands.toggleHeaderColumn(editor, blockId)}>
                <Columns2 className='size-4' />
                <span>{props?.headerColumn ? 'Disable header column' : 'Enable header column'}</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => TableCommands.deleteTableRow(editor, blockId)}>
                <Trash2 className='size-4' />
                <span>Delete last row</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => TableCommands.deleteTableColumn(editor, blockId)}>
                <Trash2 className='size-4' />
                <span>Delete last column</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant='destructive' onClick={() => TableCommands.deleteTable(editor, blockId)}>
                <Trash2 className='size-4' />
                <span>Delete table</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}

      <div className='w-full overflow-x-auto rounded-2xl border border-(--text)/10 bg-(--bg-elevated)'>
        <table className='w-full border-collapse text-sm'>
          <tbody className='divide-y divide-(--text)/8'>{children}</tbody>
        </table>
      </div>
    </div>
  )
}

export const TableRowElement = ({ attributes, children }: PluginElementRenderProps) => {
  return (
    <tr {...attributes} className='transition-colors hover:bg-(--text)/[0.02]'>
      {children}
    </tr>
  )
}

export const TableDataCellElement = ({ attributes, children, element }: PluginElementRenderProps) => {
  const cellProps = element.props as {
    asHeader?: boolean
    align?: 'left' | 'center' | 'right' | 'justify'
    colSpan?: number
    rowSpan?: number
    backgroundColor?: string
    color?: string
  } | undefined

  const isHeader = Boolean(cellProps?.asHeader)
  const Tag = isHeader ? 'th' : 'td'

  return (
    <Tag
      {...attributes}
      colSpan={cellProps?.colSpan}
      rowSpan={cellProps?.rowSpan}
      style={{
        textAlign: cellProps?.align,
        backgroundColor: cellProps?.backgroundColor,
        color: cellProps?.color,
      }}
      className={cn(
        'min-w-28 border-r border-(--text)/8 px-3.5 py-2.5 text-left align-top last:border-r-0',
        isHeader ? 'bg-(--text)/4 font-semibold text-(--text)' : 'text-(--text)/88'
      )}
    >
      {children}
    </Tag>
  )
}
