import type { FileDeleteOptions, FileUploadFn, FileUploadOptions } from '@yoopta/file'
import type { ImageDeleteOptions, ImageUploadFn, ImageUploadOptions } from '@yoopta/image'
import type { VideoPluginOptions } from '@yoopta/video'

type VideoUploadOptions = NonNullable<VideoPluginOptions['upload']>
type VideoDeleteOptions = NonNullable<VideoPluginOptions['delete']>
type VideoUploadFn = Extract<VideoUploadOptions, (...args: never[]) => unknown>

export interface PostEditorUploadHandlers {
  image?: ImageUploadOptions
  video?: VideoUploadOptions
  file?: FileUploadOptions
  onDeleteImage?: ImageDeleteOptions
  onDeleteVideo?: VideoDeleteOptions
  onDeleteFile?: FileDeleteOptions
}

const readImageDimensions = (url: string): Promise<{ width: number, height: number }> => {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve({ width: 650, height: 400 })
      return
    }
    const img = new window.Image()
    img.onload = () => {
      resolve({ width: img.naturalWidth || 650, height: img.naturalHeight || 400 })
    }
    img.onerror = () => {
      resolve({ width: 650, height: 400 })
    }
    img.src = url
  })
}

const readVideoDimensions = (url: string): Promise<{ width: number, height: number }> => {
  return new Promise((resolve) => {
    if (typeof document === 'undefined') {
      resolve({ width: 650, height: 400 })
      return
    }
    const video = document.createElement('video')
    video.preload = 'metadata'
    video.onloadedmetadata = () => {
      resolve({ width: video.videoWidth || 650, height: video.videoHeight || 400 })
    }
    video.onerror = () => {
      resolve({ width: 650, height: 400 })
    }
    video.src = url
  })
}

export const createLocalImageUpload = (): ImageUploadFn => {
  return async (file, onProgress) => {
    onProgress?.({ loaded: file.size / 2, total: file.size, percentage: 50 })
    const src = URL.createObjectURL(file)
    const sizes = await readImageDimensions(src)
    onProgress?.({ loaded: file.size, total: file.size, percentage: 100 })
    return {
      id: `local-image-${Date.now()}`,
      src,
      alt: file.name,
      sizes,
    }
  }
}

export const createLocalVideoUpload = (): VideoUploadFn => {
  return async (file, onProgress) => {
    onProgress?.({ loaded: file.size / 2, total: file.size, percentage: 50 })
    const src = URL.createObjectURL(file)
    const sizes = await readVideoDimensions(src)
    onProgress?.({ loaded: file.size, total: file.size, percentage: 100 })
    return {
      id: `local-video-${Date.now()}`,
      src,
      sizes,
    }
  }
}

export const createLocalFileUpload = (): FileUploadFn => {
  return async (file, onProgress) => {
    onProgress?.({ loaded: file.size / 2, total: file.size, percentage: 50 })
    const src = URL.createObjectURL(file)
    const ext = file.name.includes('.') ? file.name.split('.').pop()?.toLowerCase() : undefined
    onProgress?.({ loaded: file.size, total: file.size, percentage: 100 })
    return {
      id: `local-file-${Date.now()}`,
      src,
      name: file.name,
      size: file.size,
      format: ext ?? (file.type || 'file'),
    }
  }
}

export const formatFileSize = (bytes?: number | null): string => {
  if (!bytes || bytes <= 0) return ''
  const units = ['B', 'KB', 'MB', 'GB']
  let size = bytes
  let unit = 0
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024
    unit++
  }
  return `${Math.round(size * 10) / 10} ${units[unit]}`
}
