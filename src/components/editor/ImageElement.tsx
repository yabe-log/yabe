'use client'
import { useCallback, useState } from 'react'
import { Blocks, Elements, useYooptaEditor, type PluginElementRenderProps } from '@yoopta/editor'
import {
  useImageDelete,
  useImageUpload,
  type ImageElement as ImageSlateElement,
  type ImageElementProps,
  type ImagePluginOptions,
} from '@yoopta/image'
import { AlignCenter, AlignLeft, AlignRight, ImageIcon, Link2, Settings2, Trash2, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ACCEPT_IMAGE, FileDropZone, FileDropZoneTrigger } from '@/components/ui/file-drop-zone'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/utils/cn'

type Alignment = 'left' | 'center' | 'right'

const ALIGN_CLASS: Record<Alignment, string> = {
  left: 'items-start',
  center: 'items-center',
  right: 'items-end',
}

export const ImageElement = ({ attributes, children, element, blockId }: PluginElementRenderProps) => {
  const editor = useYooptaEditor()
  const props = element.props as (ImageElementProps & { alignment?: Alignment }) | undefined
  const pluginOptions = editor.plugins.Image?.options as ImagePluginOptions | undefined

  const { upload, loading, progress, error } = useImageUpload(pluginOptions?.upload)
  const { deleteImage } = useImageDelete(pluginOptions?.delete)

  const [urlInput, setUrlInput] = useState('')
  const [altInput, setAltInput] = useState(props?.alt ?? '')
  const [editOpen, setEditOpen] = useState(false)
  const [editSrc, setEditSrc] = useState(props?.src ?? '')
  const [editAlt, setEditAlt] = useState(props?.alt ?? '')

  const alignment: Alignment = props?.alignment ?? 'center'

  const updateProps = useCallback((patch: Partial<ImageElementProps & { alignment?: Alignment }>) => {
    if (editor.readOnly) return
    Elements.updateElement(editor, {
      blockId,
      type: 'image',
      props: { ...props, ...patch },
    })
  }, [editor, blockId, props])

  const currentSizes = props?.sizes

  const handleUploadFiles = useCallback(async (files: File[]) => {
    const file = files[0]
    if (!file || editor.readOnly) return
    try {
      const result = await upload(file)
      updateProps({
        id: result.id ?? null,
        src: result.url,
        alt: file.name,
        sizes: result.width && result.height
          ? { width: result.width, height: result.height }
          : currentSizes,
      })
    } catch {
      // Handled via hook error state
    }
  }, [editor.readOnly, upload, updateProps, currentSizes])

  const handleSubmitUrl = useCallback(() => {
    const trimmed = urlInput.trim()
    if (!trimmed || editor.readOnly) return
    updateProps({
      id: `url-image-${Date.now()}`,
      src: trimmed,
      alt: altInput.trim() || null,
    })
    setUrlInput('')
    setAltInput('')
  }, [urlInput, altInput, editor.readOnly, updateProps])

  const handleDelete = useCallback(async () => {
    if (editor.readOnly) return
    if (pluginOptions?.delete && props?.src) {
      try {
        await deleteImage(element as ImageSlateElement)
      } catch {
        // Still remove block even if remote delete fails
      }
    }
    Blocks.deleteBlock(editor, { blockId })
  }, [editor, blockId, pluginOptions?.delete, props?.src, deleteImage, element])

  if (!props?.src) {
    return (
      <div {...attributes} className='my-3 w-full'>
        <div contentEditable={false} className='rounded-3xl bg-(--text)/4 p-4 select-none'>
          {editor.readOnly
            ? (
              <div className='flex h-36 flex-col items-center justify-center gap-2 text-sm text-(--text)/48'>
                <ImageIcon className='size-6' aria-hidden='true' />
                <span>No image</span>
              </div>
              )
            : (
              <Tabs defaultValue='upload'>
                <div className='flex items-center justify-between gap-2'>
                  <TabsList>
                    <TabsTrigger value='upload'>
                      <Upload className='size-3.5' />
                      Upload
                    </TabsTrigger>
                    <TabsTrigger value='url'>
                      <Link2 className='size-3.5' />
                      URL
                    </TabsTrigger>
                  </TabsList>
                  <Button
                    type='button'
                    variant='ghost'
                    size='icon-sm'
                    onClick={handleDelete}
                    title='Remove block'
                    aria-label='Remove image block'
                  >
                    <Trash2 className='size-3.5' />
                  </Button>
                </div>

                <TabsContent value='upload' className='mt-2'>
                  <FileDropZone
                    accept={ACCEPT_IMAGE}
                    maxFiles={1}
                    disabled={loading}
                    onUpload={handleUploadFiles}
                  >
                    <FileDropZoneTrigger className='h-36' />
                  </FileDropZone>
                  {loading && (
                    <div className='mt-3 space-y-1.5'>
                      <Progress value={progress?.percentage ?? 30} />
                      <p className='text-xs text-(--text)/56'>Uploading image...</p>
                    </div>
                  )}
                  {error && (
                    <p className='mt-2 text-xs text-red-600 dark:text-red-400'>{error.message}</p>
                  )}
                </TabsContent>

                <TabsContent value='url' className='mt-2 space-y-2.5'>
                  <Input
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        handleSubmitUrl()
                      }
                    }}
                    placeholder='https://example.com/image.jpg'
                  />
                  <div className='flex items-center gap-2'>
                    <Input
                      value={altInput}
                      onChange={(e) => setAltInput(e.target.value)}
                      placeholder='Alt text (optional)'
                    />
                    <Button type='button' size='sm' onClick={handleSubmitUrl} disabled={!urlInput.trim()}>
                      Embed
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
              )}
        </div>
        {children}
      </div>
    )
  }

  return (
    <div {...attributes} className='group/image relative my-3 w-full'>
      <figure contentEditable={false} className={cn('flex flex-col select-none', ALIGN_CLASS[alignment])}>
        <div className='relative max-w-full overflow-hidden rounded-2xl bg-(--text)/4'>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={props.src}
            alt={props.alt ?? ''}
            className={cn(
              'block max-h-[540px] max-w-full rounded-2xl',
              props.fit === 'cover' ? 'object-cover' : props.fit === 'fill' ? 'object-fill' : 'object-contain'
            )}
          />

          {!editor.readOnly && (
            <div className='absolute right-2 top-2 flex items-center gap-1 rounded-2xl bg-(--bg-elevated)/90 p-1 shadow-md backdrop-blur-sm opacity-0 transition-opacity group-hover/image:opacity-100'>
              <button
                type='button'
                onClick={() => updateProps({ alignment: 'left' })}
                title='Align left'
                aria-label='Align left'
                className={cn('inline-flex size-7 cursor-pointer items-center justify-center rounded-xl text-(--text)/64 hover:bg-(--text)/8 hover:text-(--text)', alignment === 'left' && 'bg-(--text)/10 text-(--text)')}
              >
                <AlignLeft className='size-3.5' />
              </button>
              <button
                type='button'
                onClick={() => updateProps({ alignment: 'center' })}
                title='Align center'
                aria-label='Align center'
                className={cn('inline-flex size-7 cursor-pointer items-center justify-center rounded-xl text-(--text)/64 hover:bg-(--text)/8 hover:text-(--text)', alignment === 'center' && 'bg-(--text)/10 text-(--text)')}
              >
                <AlignCenter className='size-3.5' />
              </button>
              <button
                type='button'
                onClick={() => updateProps({ alignment: 'right' })}
                title='Align right'
                aria-label='Align right'
                className={cn('inline-flex size-7 cursor-pointer items-center justify-center rounded-xl text-(--text)/64 hover:bg-(--text)/8 hover:text-(--text)', alignment === 'right' && 'bg-(--text)/10 text-(--text)')}
              >
                <AlignRight className='size-3.5' />
              </button>

              <Popover
                open={editOpen}
                onOpenChange={(nextOpen) => {
                  if (nextOpen) {
                    setEditSrc(props.src ?? '')
                    setEditAlt(props.alt ?? '')
                  }
                  setEditOpen(nextOpen)
                }}
              >
                <PopoverTrigger
                  render={
                    <button
                      type='button'
                      title='Image settings'
                      aria-label='Image settings'
                      className='inline-flex size-7 cursor-pointer items-center justify-center rounded-xl text-(--text)/64 hover:bg-(--text)/8 hover:text-(--text)'
                    >
                      <Settings2 className='size-3.5' />
                    </button>
                  }
                />
                <PopoverContent align='end' className='w-80 space-y-3 p-4'>
                  <div className='space-y-1.5'>
                    <label className='text-xs font-medium text-(--text)/64'>Image URL</label>
                    <Input
                      value={editSrc}
                      onChange={(e) => setEditSrc(e.target.value)}
                      className='h-9 text-xs'
                    />
                  </div>
                  <div className='space-y-1.5'>
                    <label className='text-xs font-medium text-(--text)/64'>Alt / Caption</label>
                    <Input
                      value={editAlt}
                      onChange={(e) => setEditAlt(e.target.value)}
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
                        updateProps({ src: editSrc.trim() || props.src, alt: editAlt.trim() || null })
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
                title='Delete image'
                aria-label='Delete image'
                className='inline-flex size-7 cursor-pointer items-center justify-center rounded-xl text-red-600/80 hover:bg-red-500/10 hover:text-red-600 dark:text-red-400'
              >
                <Trash2 className='size-3.5' />
              </button>
            </div>
          )}
        </div>
        {props.alt && (
          <figcaption className='mt-2 text-xs text-(--text)/56'>{props.alt}</figcaption>
        )}
      </figure>
      {children}
    </div>
  )
}
