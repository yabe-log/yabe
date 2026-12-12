'use client'
import { useCallback, useState } from 'react'
import { Blocks, Elements, useYooptaEditor, type PluginElementRenderProps } from '@yoopta/editor'
import type { LinkElementProps } from '@yoopta/link'
import { Transforms } from 'slate'
import { ExternalLink, Pencil, Unlink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

export const LinkElement = ({ attributes, children, element, blockId }: PluginElementRenderProps) => {
  const editor = useYooptaEditor()
  const props = element.props as LinkElementProps | undefined
  const url = props?.url ?? ''
  const title = props?.title ?? ''
  const target = props?.target ?? '_blank'
  const rel = props?.rel ?? 'noopener noreferrer'

  const [open, setOpen] = useState(false)
  const [draftUrl, setDraftUrl] = useState(url)
  const [draftTitle, setDraftTitle] = useState(title)

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setDraftUrl(url)
      setDraftTitle(title)
    }
    setOpen(nextOpen)
  }

  const handleSave = useCallback(() => {
    if (editor.readOnly) return
    const path = Elements.getElementPath(editor, { blockId, element })
    Elements.updateElement(editor, {
      blockId,
      type: 'link',
      props: {
        ...props,
        url: draftUrl.trim() || null,
        title: draftTitle.trim() || null,
      },
      path: path ?? undefined,
    })
    setOpen(false)
  }, [editor, blockId, element, props, draftUrl, draftTitle])

  const handleUnlink = useCallback(() => {
    if (editor.readOnly) return
    const slate = Blocks.getBlockSlate(editor, { id: blockId })
    if (!slate) return
    const path = Elements.getElementPath(editor, { blockId, element })
    if (!path) return
    Transforms.unwrapNodes(slate, { at: path })
    setOpen(false)
  }, [editor, blockId, element])

  if (editor.readOnly) {
    return (
      <a
        {...attributes}
        href={url || undefined}
        title={title || undefined}
        target={target}
        rel={rel}
        className='link text-(--text) underline decoration-(--text)/30 underline-offset-4 hover:decoration-(--text)'
      >
        {children}
      </a>
    )
  }

  return (
    <span {...attributes} className='inline'>
      <a
        href={url || undefined}
        title={title || url || undefined}
        target={target}
        rel={rel}
        onClick={(e) => {
          if (!e.metaKey && !e.ctrlKey) {
            e.preventDefault()
          }
        }}
        className='link text-(--text) underline decoration-(--text)/35 underline-offset-4 hover:decoration-(--text)'
      >
        {children}
      </a>
      <span contentEditable={false} className='ml-0.5 inline-flex align-middle select-none'>
        <Popover open={open} onOpenChange={handleOpenChange}>
          <PopoverTrigger
            render={
              <button
                type='button'
                title='Edit link'
                aria-label='Edit link'
                className='inline-flex size-4 cursor-pointer items-center justify-center rounded text-(--text)/44 transition-colors hover:bg-(--text)/8 hover:text-(--text)'
              >
                <Pencil className='size-2.5' aria-hidden='true' />
              </button>
            }
          />
          <PopoverContent align='start' className='w-80 space-y-3 p-4'>
            <div className='space-y-1.5'>
              <label className='text-xs font-medium text-(--text)/64'>URL</label>
              <Input
                value={draftUrl}
                onChange={(e) => setDraftUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleSave()
                  }
                }}
                placeholder='https://example.com'
                className='h-9 text-xs'
              />
            </div>
            <div className='space-y-1.5'>
              <label className='text-xs font-medium text-(--text)/64'>Title (optional)</label>
              <Input
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                placeholder='Link tooltip title'
                className='h-9 text-xs'
              />
            </div>
            <div className='flex items-center justify-between gap-2 pt-1'>
              <div className='flex items-center gap-1'>
                {url && (
                  <Button
                    type='button'
                    variant='ghost'
                    size='icon-sm'
                    href={url}
                    target='_blank'
                    rel='noopener noreferrer'
                    title='Open link'
                    aria-label='Open link'
                  >
                    <ExternalLink className='size-3.5' />
                  </Button>
                )}
                <Button
                  type='button'
                  variant='ghost'
                  size='icon-sm'
                  onClick={handleUnlink}
                  title='Remove link'
                  aria-label='Remove link'
                >
                  <Unlink className='size-3.5' />
                </Button>
              </div>
              <div className='flex items-center gap-1.5'>
                <Button type='button' variant='ghost' size='sm' onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type='button' size='sm' onClick={handleSave}>
                  Save
                </Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </span>
    </span>
  )
}
