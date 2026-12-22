'use server'
import {
  getPostStorage,
  resolveStorageKind,
  type LoadedPost,
  type PostSummary,
  type SavePostStorageInput,
  type SavePostStorageResult,
  type StorageAdapterKind,
} from '@/lib/storage'

export interface SavePostSuccess extends SavePostStorageResult {
  ok: true
}

export interface SavePostError {
  ok: false
  error: string
}

export async function getStorageKindAction (): Promise<StorageAdapterKind> {
  return resolveStorageKind()
}

export async function savePostAction (input: SavePostStorageInput): Promise<SavePostSuccess | SavePostError> {
  try {
    const storage = getPostStorage()
    const result = await storage.save(input)
    return { ok: true, ...result }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to save post.'
    return { ok: false, error: message }
  }
}

export async function listPostsAction (): Promise<PostSummary[]> {
  try {
    const storage = getPostStorage()
    return await storage.list()
  } catch {
    return []
  }
}

export async function loadPostAction (slug: string): Promise<LoadedPost | null> {
  try {
    const storage = getPostStorage()
    return await storage.load(slug)
  } catch {
    return null
  }
}
