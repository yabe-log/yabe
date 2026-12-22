export type StorageAdapterKind = 'local' | 'github'

export interface SavePostStorageInput {
  title: string
  slug: string
  previousSlug?: string
  mdx: string
}

export interface SavePostStorageResult {
  slug: string
  title: string
  location: string
  savedAt: string
  storage: StorageAdapterKind
}

export interface PostSummary {
  slug: string
  title: string
}

export interface LoadedPost {
  slug: string
  title: string
  mdx: string
}

export interface PostStorageAdapter {
  readonly kind: StorageAdapterKind
  save: (input: SavePostStorageInput) => Promise<SavePostStorageResult>
  list: () => Promise<PostSummary[]>
  load: (slug: string) => Promise<LoadedPost | null>
  delete: (slug: string) => Promise<void>
}
