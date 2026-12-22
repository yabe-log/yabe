'use client'
import { useCallback, useMemo, useState } from 'react'
import { Blocks, Elements, useYooptaEditor, type PluginElementRenderProps } from '@yoopta/editor'
import {
  getEmbedUrl,
  parseVideoUrl,
  useVideoDelete,
  useVideoUpload,
  type VideoElement as VideoSlateElement,
  type VideoElementProps,
  type VideoPluginOptions,
} from '@yoopta/video'
import { Link2, Trash2, Upload, VideoIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ACCEPT_VIDEO, FileDropZone, FileDropZoneTrigger } from '@/components/ui/file-drop-zone'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export const VideoElement = ({ attributes, children, element, blockId }: PluginElementRenderProps) => {
  const editor = useYooptaEditor()
  const props = element.props as VideoElementProps | undefined
  const pluginOptions = editor.plugins.Video?.options as VideoPluginOptions | undefined

  const { upload, loading, progress, error } = useVideoUpload(pluginOptions?.upload)
  const { deleteVideo } = useVideoDelete(pluginOptions?.delete)

  const [urlInput, setUrlInput] = useState('')

  const updateProps = useCallback((patch: Partial<VideoElementProps>) => {
    if (editor.readOnly) return
    Elements.updateElement(editor, {
      blockId,
      type: 'video',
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
        poster: result.poster ?? null,
        provider: null,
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

    const parsed = parseVideoUrl(trimmed)
    if (parsed.isValid && parsed.provider && parsed.id) {
      updateProps({
        id: parsed.id,
        src: parsed.originalUrl,
        poster: parsed.thumbnailUrl ?? null,
        provider: {
          type: parsed.provider,
          id: parsed.id,
          url: parsed.originalUrl,
        },
      })
    } else {
      updateProps({
        id: `url-video-${Date.now()}`,
        src: trimmed,
        provider: null,
      })
    }
    setUrlInput('')
  }, [urlInput, editor.readOnly, updateProps])

  const handleDelete = useCallback(async () => {
    if (editor.readOnly) return
    if (pluginOptions?.delete && props?.src) {
      try {
        await deleteVideo(element as VideoSlateElement)
      } catch {
        // Still remove block
      }
    }
    Blocks.deleteBlock(editor, { blockId })
  }, [editor, blockId, pluginOptions?.delete, props?.src, deleteVideo, element])

  const providerType = props?.provider?.type
  const providerId = props?.provider?.id

  const providerEmbedUrl = useMemo(() => {
    if (providerType && providerId) {
      return getEmbedUrl(providerType, providerId)
    }
    return null
  }, [providerType, providerId])

  const hasVideo = Boolean(props?.src || providerEmbedUrl)

  if (!hasVideo) {
    return (
      <div {...attributes} className='my-3 w-full'>
        <div contentEditable={false} className='rounded-3xl bg-(--text)/4 p-4 select-none'>
          {editor.readOnly
            ? (
              <div className='flex h-36 flex-col items-center justify-center gap-2 text-sm text-(--text)/48'>
                <VideoIcon className='size-6' aria-hidden='true' />
                <span>No video</span>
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
                      Embed URL
                    </TabsTrigger>
                  </TabsList>
                  <Button
                    type='button'
                    variant='ghost'
                    size='icon-sm'
                    onClick={handleDelete}
                    title='Remove block'
                    aria-label='Remove video block'
                  >
                    <Trash2 className='size-3.5' />
                  </Button>
                </div>

                <TabsContent value='upload' className='mt-2'>
                  <FileDropZone
                    accept={ACCEPT_VIDEO}
                    maxFiles={1}
                    disabled={loading}
                    onUpload={handleUploadFiles}
                  >
                    <FileDropZoneTrigger className='h-36' />
                  </FileDropZone>
                  {loading && (
                    <div className='mt-3 space-y-1.5'>
                      <Progress value={progress?.percentage ?? 30} />
                      <p className='text-xs text-(--text)/56'>Uploading video...</p>
                    </div>
                  )}
                  {error && (
                    <p className='mt-2 text-xs text-red-600 dark:text-red-400'>{error.message}</p>
                  )}
                </TabsContent>

                <TabsContent value='url' className='mt-2 flex items-center gap-2'>
                  <Input
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        handleSubmitUrl()
                      }
                    }}
                    placeholder='Paste YouTube, Vimeo, Loom, or direct video URL...'
                  />
                  <Button type='button' size='sm' onClick={handleSubmitUrl} disabled={!urlInput.trim()}>
                    Embed
                  </Button>
                </TabsContent>
              </Tabs>
              )}
        </div>
        {children}
      </div>
    )
  }

  return (
    <div {...attributes} className='group/video relative my-3 w-full'>
      <div contentEditable={false} className='relative overflow-hidden rounded-2xl bg-black/90 select-none'>
        {providerEmbedUrl
          ? (
            <div className='aspect-video w-full'>
              <iframe
                src={providerEmbedUrl}
                title='Embedded video'
                allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'
                allowFullScreen
                className='size-full border-0'
              />
            </div>
            )
          : (
            <video
              src={props?.src ?? undefined}
              poster={props?.poster ?? undefined}
              controls={props?.settings?.controls ?? true}
              loop={props?.settings?.loop ?? false}
              muted={props?.settings?.muted ?? false}
              autoPlay={props?.settings?.autoPlay ?? false}
              className='max-h-[540px] w-full rounded-2xl'
            />
            )}

        {!editor.readOnly && (
          <div className='absolute right-2 top-2 flex items-center gap-1 rounded-2xl bg-(--bg-elevated)/90 p-1 shadow-md backdrop-blur-sm opacity-0 transition-opacity group-hover/video:opacity-100'>
            <button
              type='button'
              onClick={handleDelete}
              title='Delete video'
              aria-label='Delete video'
              className='inline-flex size-7 cursor-pointer items-center justify-center rounded-xl text-red-600/80 hover:bg-red-500/10 hover:text-red-600 dark:text-red-400'
            >
              <Trash2 className='size-3.5' />
            </button>
          </div>
        )}
      </div>
      {children}
    </div>
  )
}
