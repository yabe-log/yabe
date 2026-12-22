import { createGitHubStorageAdapter } from '@/lib/storage/github'
import { createLocalStorageAdapter } from '@/lib/storage/local'
import type { PostStorageAdapter, StorageAdapterKind } from '@/lib/storage/types'

export type {
  LoadedPost,
  PostStorageAdapter,
  PostSummary,
  SavePostStorageInput,
  SavePostStorageResult,
  StorageAdapterKind,
} from '@/lib/storage/types'

export const resolveStorageKind = (): StorageAdapterKind => {
  const explicit = process.env.YABE_STORAGE?.trim().toLowerCase()
  if (explicit === 'github') return 'github'
  if (explicit === 'local') return 'local'

  if (process.env.GITHUB_TOKEN && process.env.GITHUB_REPO) {
    return 'github'
  }
  return 'local'
}

export const getPostStorage = (): PostStorageAdapter => {
  const kind = resolveStorageKind()
  if (kind === 'github') {
    return createGitHubStorageAdapter({
      token: process.env.GITHUB_TOKEN ?? '',
      repo: process.env.GITHUB_REPO ?? '',
      branch: process.env.GITHUB_BRANCH,
      postsPath: process.env.GITHUB_POSTS_PATH,
    })
  }
  return createLocalStorageAdapter()
}
