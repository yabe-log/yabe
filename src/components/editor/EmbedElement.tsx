'use client'
import { useCallback, useState } from 'react'
import { Blocks, Elements, useYooptaEditor, type PluginElementRenderProps } from '@yoopta/editor'
import { parseEmbedUrl, type EmbedElementProps } from '@yoopta/embed'
import { ExternalLink, Globe, Pencil, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

export const EmbedElement = ({ attributes, children, element, blockId }: PluginElementRenderProps) => {
  const editor = useYooptaEditor()
  const props = element.props as EmbedElementProps | undefined
  const provider = props?.provider ?? null

  const [urlInput, setUrlInput] = useState('')
  const [editOpen, setEditOpen] = useState(false)
  const [editUrl, setEditUrl] = useState(provider?.url ?? '')

  const applyUrl = useCallback((rawUrl: string) => {
    const trimmed = rawUrl.trim()
    if (!trimmed || editor.readOnly) return

    const parsed = parseEmbedUrl(trimmed)
    const nextProvider = parsed ?? {
      type: 'unknown' as const,
      id: trimmed,
      url: trimmed,
      embedUrl: trimmed,
    }

    Elements.updateElement(editor, {
      blockId,
      type: 'embed',
      props: {
        sizes: props?.sizes ?? { width: 650, height: 400 },
        nodeType: 'void',
        ...props,
        provider: nextProvider,
      },
    })
  }, [editor, blockId, props])

  const handleSubmit = useCallback(() => {
    applyUrl(urlInput)
    setUrlInput('')
  }, [applyUrl, urlInput])

  const handleDelete = useCallback(() => {
    if (editor.readOnly) return
    Blocks.deleteBlock(editor, { blockId })
  }, [editor, blockId])

  if (!provider?.embedUrl) {
    return (
      <div {...attributes} className='my-3 w-full'>
        <div contentEditable={false} className='rounded-3xl bg-(--text)/4 p-4 select-none'>
          {editor.readOnly
            ? (
              <div className='flex h-28 items-center justify-center gap-2 text-sm text-(--text)/48'>
                <Globe className='size-5' aria-hidden='true' />
                <span>No embed configured</span>
              </div>
              )
            : (
              <div className='space-y-2.5'>
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-2 text-sm font-medium text-(--text)/72'>
                    <Globe className='size-4' aria-hidden='true' />
                    <span>Embed external content</span>
                  </div>
                  <Button
                    type='button'
                    variant='ghost'
                    size='icon-sm'
                    onClick={handleDelete}
                    title='Remove block'
                    aria-label='Remove embed block'
                  >
                    <Trash2 className='size-3.5' />
                  </Button>
                </div>
                <div className='flex items-center gap-2'>
                  <Input
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        handleSubmit()
                      }
                    }}
                    placeholder='Paste YouTube, Figma, CodePen, Spotify, or iframe URL...'
                  />
                  <Button type='button' size='sm' onClick={handleSubmit} disabled={!urlInput.trim()}>
                    Embed
                  </Button>
                </div>
              </div>
              )}
        </div>
        {children}
      </div>
    )
  }

  return (
    <div {...attributes} className='group/embed my-3 w-full'>
      <div contentEditable={false} className='overflow-hidden rounded-2xl border border-(--text)/10 bg-(--bg-elevated) select-none'>
        <div className='flex items-center justify-between gap-2 border-b border-(--text)/8 px-3.5 py-2'>
          <div className='flex min-w-0 items-center gap-2'>
            <Badge variant='soft' size='sm' className='capitalize'>
              {provider.type === 'unknown' ? 'Embed' : provider.type}
            </Badge>
            <span className='truncate text-xs text-(--text)/56'>{provider.url}</span>
          </div>

          <div className='flex shrink-0 items-center gap-1'>
            <Button
              variant='ghost'
              size='icon-sm'
              href={provider.url}
              target='_blank'
              rel='noopener noreferrer'
              title='Open original URL'
              aria-label='Open original URL'
              className='size-7'
            >
              <ExternalLink className='size-3.5' />
            </Button>
            {!editor.readOnly && (
              <>
                <Popover
                  open={editOpen}
                  onOpenChange={(nextOpen) => {
                    if (nextOpen) setEditUrl(provider.url)
                    setEditOpen(nextOpen)
                  }}
                >
                  <PopoverTrigger
                    render={
                      <button
                        type='button'
                        title='Edit embed URL'
                        aria-label='Edit embed URL'
                        className='inline-flex size-7 cursor-pointer items-center justify-center rounded-xl text-(--text)/64 hover:bg-(--text)/8 hover:text-(--text)'
                      >
                        <Pencil className='size-3.5' />
                      </button>
                    }
                  />
                  <PopoverContent align='end' className='w-80 space-y-3 p-4'>
                    <div className='space-y-1.5'>
                      <label className='text-xs font-medium text-(--text)/64'>Embed URL</label>
                      <Input
                        value={editUrl}
                        onChange={(e) => setEditUrl(e.target.value)}
                        className='h-9 text-xs'
                      />
                    </div>
                    <div className='flex justify-end gap-1.5'>
                      <Button type='button' variant='ghost' size='sm' onClick={() => setEditOpen(false)}>
                        Cancel
                      </Button>
                      <Button
                        type='button'
                        size='sm'
                        onClick={() => {
                          applyUrl(editUrl)
                          setEditOpen(false)
                        }}
                      >
                        Save
                      </Button>
                    </div>
                  </PopoverContent>
                </Popover>

                <button
                  type='button'
                  onClick={handleDelete}
                  title='Delete embed'
                  aria-label='Delete embed'
                  className='inline-flex size-7 cursor-pointer items-center justify-center rounded-xl text-red-600/80 hover:bg-red-500/10 hover:text-red-600 dark:text-red-400'
                >
                  <Trash2 className='size-3.5' />
                </button>
              </>
            )}
          </div>
        </div>

        <div className='aspect-video w-full bg-(--text)/4'>
          <iframe
            src={provider.embedUrl}
            title={provider.meta?.title ?? 'Embedded content'}
            allowFullScreen
            className='size-full border-0'
          />
        </div>
      </div>
      {children}
    </div>
  )
}
