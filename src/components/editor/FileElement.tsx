'use client'
import { useCallback, useState } from 'react'
import { Blocks, Elements, useYooptaEditor, type PluginElementRenderProps } from '@yoopta/editor'
import {
  useFileDelete,
  useFileUpload,
  type FileElement as FileSlateElement,
  type FileElementProps,
  type FilePluginOptions,
} from '@yoopta/file'
import { Download, FileIcon, Link2, Trash2, Upload } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { FileDropZone, FileDropZoneTrigger } from '@/components/ui/file-drop-zone'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatFileSize } from '@/components/editor/uploadHelpers'

export const FileElement = ({ attributes, children, element, blockId }: PluginElementRenderProps) => {
  const editor = useYooptaEditor()
  const props = element.props as FileElementProps | undefined
  const pluginOptions = editor.plugins.File?.options as FilePluginOptions | undefined

  const { upload, loading, progress, error } = useFileUpload(pluginOptions?.upload)
  const { deleteFile } = useFileDelete(pluginOptions?.delete)

  const [urlInput, setUrlInput] = useState('')
  const [nameInput, setNameInput] = useState('')

  const updateProps = useCallback((patch: Partial<FileElementProps>) => {
    if (editor.readOnly) return
    Elements.updateElement(editor, {
      blockId,
      type: 'file',
      props: {
        src: null,
        name: null,
        size: null,
        ...props,
        ...patch,
      },
    })
  }, [editor, blockId, props])

  const handleUploadFiles = useCallback(async (files: File[]) => {
    const file = files[0]
    if (!file || editor.readOnly) return
    try {
      const result = await upload(file)
      const ext = file.name.includes('.') ? file.name.split('.').pop()?.toLowerCase() : undefined
      updateProps({
        id: result.id ?? null,
        src: result.url,
        name: result.name ?? file.name,
        size: result.size ?? file.size,
        format: result.format ?? ext ?? null,
      })
    } catch {
      // Handled via hook error state
    }
  }, [editor.readOnly, upload, updateProps])

  const handleSubmitUrl = useCallback(() => {
    const trimmed = urlInput.trim()
    if (!trimmed || editor.readOnly) return
    const fallbackName = trimmed.split('/').pop()?.split('?')[0] || 'Attachment'
    const name = nameInput.trim() || fallbackName
    const ext = name.includes('.') ? name.split('.').pop()?.toLowerCase() : undefined
    updateProps({
      id: `url-file-${Date.now()}`,
      src: trimmed,
      name,
      size: null,
      format: ext ?? null,
    })
    setUrlInput('')
    setNameInput('')
  }, [urlInput, nameInput, editor.readOnly, updateProps])

  const handleDelete = useCallback(async () => {
    if (editor.readOnly) return
    if (pluginOptions?.delete && props?.src) {
      try {
        await deleteFile(element as FileSlateElement)
      } catch {
        // Still remove block
      }
    }
    Blocks.deleteBlock(editor, { blockId })
  }, [editor, blockId, pluginOptions?.delete, props?.src, deleteFile, element])

  if (!props?.src) {
    return (
      <div {...attributes} className='my-3 w-full'>
        <div contentEditable={false} className='rounded-3xl bg-(--text)/4 p-4 select-none'>
          {editor.readOnly
            ? (
              <div className='flex h-24 items-center justify-center gap-2 text-sm text-(--text)/48'>
                <FileIcon className='size-5' aria-hidden='true' />
                <span>No file attached</span>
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
                    aria-label='Remove file block'
                  >
                    <Trash2 className='size-3.5' />
                  </Button>
                </div>

                <TabsContent value='upload' className='mt-2'>
                  <FileDropZone
                    maxFiles={1}
                    disabled={loading}
                    onUpload={handleUploadFiles}
                  >
                    <FileDropZoneTrigger className='h-32' />
                  </FileDropZone>
                  {loading && (
                    <div className='mt-3 space-y-1.5'>
                      <Progress value={progress?.percentage ?? 30} />
                      <p className='text-xs text-(--text)/56'>Uploading file...</p>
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
                    placeholder='https://example.com/document.pdf'
                  />
                  <div className='flex items-center gap-2'>
                    <Input
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder='Display name (optional)'
                    />
                    <Button type='button' size='sm' onClick={handleSubmitUrl} disabled={!urlInput.trim()}>
                      Attach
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

  const sizeLabel = formatFileSize(props.size)

  return (
    <div {...attributes} className='group/file my-2 w-full'>
      <div
        contentEditable={false}
        className='flex items-center justify-between gap-3 rounded-2xl bg-(--text)/5 px-4 py-3 select-none transition-colors hover:bg-(--text)/7'
      >
        <div className='flex min-w-0 items-center gap-3'>
          <span className='flex size-10 shrink-0 items-center justify-center rounded-xl bg-(--bg-elevated) text-(--text)/64 shadow-xs'>
            <FileIcon className='size-5' aria-hidden='true' />
          </span>
          <div className='min-w-0'>
            <div className='truncate text-sm font-medium text-(--text)'>
              {props.name || 'Attachment'}
            </div>
            <div className='mt-0.5 flex items-center gap-1.5'>
              {props.format && (
                <Badge variant='soft' size='sm' className='uppercase'>
                  {props.format}
                </Badge>
              )}
              {sizeLabel && (
                <span className='text-xs text-(--text)/48'>{sizeLabel}</span>
              )}
            </div>
          </div>
        </div>

        <div className='flex shrink-0 items-center gap-1'>
          <Button
            variant='ghost'
            size='icon-sm'
            href={props.src}
            target='_blank'
            rel='noopener noreferrer'
            download={props.name ?? undefined}
            title='Download file'
            aria-label='Download file'
          >
            <Download className='size-4' />
          </Button>
          {!editor.readOnly && (
            <Button
              type='button'
              variant='ghost'
              size='icon-sm'
              onClick={handleDelete}
              title='Delete file'
              aria-label='Delete file'
              className='text-red-600/80 hover:bg-red-500/10 hover:text-red-600 dark:text-red-400'
            >
              <Trash2 className='size-4' />
            </Button>
          )}
        </div>
      </div>
      {children}
    </div>
  )
}
