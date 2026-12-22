import { createContext, useContext, useId, useRef, useState } from 'react'
import { UploadIcon } from 'lucide-react'
import { cn } from '@/utils/utils'

// Keep these 1024-based so they match common server upload limits such as nginx's `10m`.
export const BYTE = 1
export const KILOBYTE = 1024 * BYTE
export const MEGABYTE = 1024 * KILOBYTE
export const GIGABYTE = 1024 * MEGABYTE

/** Ready-made `accept` values for common file categories. */
export const ACCEPT_IMAGE = 'image/*'
export const ACCEPT_VIDEO = 'video/*'
export const ACCEPT_AUDIO = 'audio/*'

/** Human-readable byte size, e.g. 1536 becomes "1.5 KB". */
export function displaySize (bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB']
  let size = bytes
  let unit = 0
  while (size >= KILOBYTE && unit < units.length - 1) {
    size /= KILOBYTE
    unit++
  }
  return `${Math.round(size * 10) / 10} ${units[unit]}`
}

export type FileRejectedReason = 'Maximum file size exceeded' | 'Maximum files uploaded' | 'File type not allowed'

type FileDropZoneState = {
  inputId: string
  openPicker: () => void
  clickToSelect: boolean
  canUpload: boolean
  dragOver: boolean
  maxFiles?: number
  maxFileSize?: number
}

const FileDropZoneContext = createContext<FileDropZoneState | null>(null)

const useFileDropZone = () => {
  const context = useContext(FileDropZoneContext)
  if (!context) throw new Error('FileDropZoneTrigger must be used within <FileDropZone>')
  return context
}

export function FileDropZone ({ className, clickToSelect = true, maxFiles, fileCount, maxFileSize, accept, disabled = false, onUpload, onFileRejected, children }: {
  className?: string
  /** When false, only nested `FileDropZoneTrigger` components open the file picker. */
  clickToSelect?: boolean
  /** Max number of files allowed (across uploads — pass `fileCount`). */
  maxFiles?: number
  /** Number of files already uploaded (for `maxFiles` accounting). */
  fileCount?: number
  /** Max size per file, in bytes. */
  maxFileSize?: number
  /** Comma-separated accept list, e.g. "image/*,.pdf". */
  accept?: string
  disabled?: boolean
  onUpload?: (files: File[]) => void | Promise<void>
  onFileRejected?: (opts: { file: File, reason: FileRejectedReason }) => void
  children?: React.ReactNode
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)
  const [uploading, setUploading] = useState(false)
  const inputId = `file-drop-zone-${useId()}`

  const canUpload = !disabled && !uploading && !(maxFiles !== undefined && fileCount !== undefined && fileCount >= maxFiles)

  function shouldAccept (file: File, index: number): FileRejectedReason | undefined {
    if (maxFileSize !== undefined && file.size > maxFileSize) return 'Maximum file size exceeded'
    if (maxFiles !== undefined && (fileCount ?? 0) + index + 1 > maxFiles) return 'Maximum files uploaded'
    if (!accept) return undefined

    const patterns = accept.split(',').map((pattern) => pattern.trim().toLowerCase())
    const type = file.type.toLowerCase()
    const name = file.name.toLowerCase()
    const ok = patterns.some((pattern) => {
      // Extension pattern (e.g. ".png") — always available, even when the
      // browser reports an empty MIME type.
      if (pattern.startsWith('.')) return name.endsWith(pattern)
      // MIME patterns require a reported type.
      if (type === '') return false
      if (pattern.endsWith('/*')) return type.startsWith(pattern.slice(0, -1)) // "image/*" -> "image/"
      return type === pattern
    })
    return ok ? undefined : 'File type not allowed'
  }

  async function processFiles (files: File[]) {
    setUploading(true)
    try {
      const valid: File[] = []
      files.forEach((file, index) => {
        const reason = shouldAccept(file, index)
        if (reason) onFileRejected?.({ file, reason })
        else valid.push(file)
      })
      if (valid.length) await onUpload?.(valid)
    } finally {
      setUploading(false)
    }
  }

  const state: FileDropZoneState = {
    inputId,
    openPicker: () => {
      if (canUpload) inputRef.current?.click()
    },
    clickToSelect,
    canUpload,
    dragOver,
    maxFiles,
    maxFileSize
  }

  const Root = clickToSelect ? 'label' : 'div'

  return (
    <FileDropZoneContext.Provider value={state}>
      <Root
        role='group'
        aria-disabled={!canUpload}
        data-slot='file-drop-zone'
        onDragOver={(e) => {
          e.preventDefault()
          if (canUpload) setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={async (e) => {
          e.preventDefault()
          setDragOver(false)
          if (!canUpload) return
          await processFiles(Array.from(e.dataTransfer.files))
        }}
        className={cn('group block', disabled && 'lily-file-drop-zone-1 pointer-events-none opacity-50', className)}
      >
        <input
          ref={inputRef}
          id={inputId}
          type='file'
          className='lily-file-drop-zone-2 sr-only'
          multiple={maxFiles !== 1}
          accept={accept}
          disabled={!canUpload}
          onChange={async (e) => {
            if (disabled) return
            const input = e.currentTarget
            if (input.files) await processFiles(Array.from(input.files))
            input.value = ''
          }}
        />
        {children ?? <FileDropZoneTrigger />}
      </Root>
    </FileDropZoneContext.Provider>
  )
}

export function FileDropZoneTrigger ({ className, children, render, ...props }: Omit<React.HTMLAttributes<HTMLElement>, 'children'> & {
  children?: React.ReactNode
  /** Render your own element (e.g. a Button) wired to open the picker. */
  render?: (props: { type: 'button', disabled: boolean, onClick: () => void, 'data-slot': string }) => React.ReactNode
}) {
  const root = useFileDropZone()

  if (render) {
    return render({ type: 'button', disabled: !root.canUpload, onClick: root.openPicker, 'data-slot': 'file-drop-zone-trigger' })
  }

  const Element = root.clickToSelect ? 'span' : 'label'
  return (
    <Element
      {...(Element === 'label' && root.canUpload ? { htmlFor: root.inputId } : {})}
      aria-disabled={!root.canUpload}
      data-slot='file-drop-zone-trigger'
      className={cn(
        !children && 'lily-file-drop-zone-trigger-1 flex h-48 cursor-pointer flex-col items-center justify-center gap-3 rounded-3xl bg-(--text)/5 p-6 text-center transition-colors duration-150 hover:bg-(--text)/8',
        !children && root.dragOver && 'bg-(--text)/8',
        !root.canUpload && 'lily-file-drop-zone-trigger-2 pointer-events-none opacity-50',
        className
      )}
      {...props}
    >
      {children ?? (
        <>
          <div className='lily-file-drop-zone-trigger-3 flex size-12 items-center justify-center rounded-full bg-(--text)/8 text-(--text)/56'>
            <UploadIcon className='lily-file-drop-zone-trigger-4 size-6' aria-hidden='true' />
          </div>
          <div className='lily-file-drop-zone-trigger-5 flex flex-col gap-0.5'>
            <span className='lily-file-drop-zone-trigger-6 text-sm font-medium tracking-[-0.39px]'>
              Drag &amp; drop files here, or click to select
            </span>
            {(root.maxFiles || root.maxFileSize) && (
              <span className='lily-file-drop-zone-trigger-7 text-xs tracking-[-0.3px] text-(--text)/56'>
                {root.maxFiles ? `Up to ${root.maxFiles} files` : null}
                {root.maxFiles && root.maxFileSize ? ` (${displaySize(root.maxFileSize)} each)` : null}
                {root.maxFileSize && !root.maxFiles ? `Maximum ${displaySize(root.maxFileSize)}` : null}
              </span>
            )}
          </div>
        </>
      )}
    </Element>
  )
}
