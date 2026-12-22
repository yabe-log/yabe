import { formatPostMdxFile, parsePostMdxFile, sanitizeSlug } from '@/utils/postMdx'
import type {
  LoadedPost,
  PostStorageAdapter,
  PostSummary,
  SavePostStorageInput,
  SavePostStorageResult,
} from '@/lib/storage/types'

export interface GitHubStorageConfig {
  token: string
  repo: string
  branch?: string
  postsPath?: string
}

interface GitHubContentItem {
  name: string
  path: string
  sha: string
  type: 'file' | 'dir'
  content?: string
  encoding?: string
}

const encodeBase64Utf8 = (text: string): string => {
  return Buffer.from(text, 'utf8').toString('base64')
}

const decodeBase64Utf8 = (base64: string): string => {
  return Buffer.from(base64.replace(/\n/g, ''), 'base64').toString('utf8')
}

export const createGitHubStorageAdapter = (config: GitHubStorageConfig): PostStorageAdapter => {
  const token = config.token.trim()
  const repo = config.repo.trim().replace(/^\/+|\/+$/g, '')
  const branch = config.branch?.trim() || 'main'
  const postsPath = (config.postsPath?.trim() || 'content/posts').replace(/^\/+|\/+$/g, '')

  if (!token || !repo.includes('/')) {
    throw new Error('GitHub storage requires GITHUB_TOKEN and GITHUB_REPO (in "owner/repo" format).')
  }

  const apiBase = `https://api.github.com/repos/${repo}/contents`

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
    'X-GitHub-Api-Version': '2022-11-28',
  }

  const getFileMeta = async (filePath: string): Promise<GitHubContentItem | null> => {
    const url = `${apiBase}/${encodeURI(filePath)}?ref=${encodeURIComponent(branch)}`
    const res = await fetch(url, { headers, cache: 'no-store' })
    if (res.status === 404) return null
    if (!res.ok) {
      const detail = await res.text().catch(() => res.statusText)
      throw new Error(`GitHub API error (${res.status}): ${detail}`)
    }
    const data = await res.json() as GitHubContentItem
    return data.type === 'file' ? data : null
  }

  const deleteByPath = async (filePath: string, message: string): Promise<void> => {
    const existing = await getFileMeta(filePath)
    if (!existing) return
    const url = `${apiBase}/${encodeURI(filePath)}`
    const res = await fetch(url, {
      method: 'DELETE',
      headers,
      body: JSON.stringify({
        message,
        sha: existing.sha,
        branch,
      }),
    })
    if (!res.ok && res.status !== 404) {
      const detail = await res.text().catch(() => res.statusText)
      throw new Error(`GitHub delete failed (${res.status}): ${detail}`)
    }
  }

  return {
    kind: 'github',

    async save (input: SavePostStorageInput): Promise<SavePostStorageResult> {
      const safeSlug = sanitizeSlug(input.slug || input.title)
      if (!safeSlug) {
        throw new Error('Please provide a valid title or slug.')
      }

      const title = input.title.trim() || safeSlug
      const filePath = `${postsPath}/${safeSlug}.mdx`
      const fileContent = formatPostMdxFile({ title, slug: safeSlug }, input.mdx)

      const existing = await getFileMeta(filePath)
      const url = `${apiBase}/${encodeURI(filePath)}`
      const commitMessage = existing
        ? `docs(posts): update "${title}" (${safeSlug})`
        : `docs(posts): create "${title}" (${safeSlug})`

      const res = await fetch(url, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          message: commitMessage,
          content: encodeBase64Utf8(fileContent),
          branch,
          ...(existing ? { sha: existing.sha } : {}),
        }),
      })

      if (!res.ok) {
        const detail = await res.text().catch(() => res.statusText)
        throw new Error(`GitHub save failed (${res.status}): ${detail}`)
      }

      if (input.previousSlug && input.previousSlug !== safeSlug) {
        const prevSafeSlug = sanitizeSlug(input.previousSlug)
        if (prevSafeSlug && prevSafeSlug !== safeSlug) {
          await deleteByPath(
            `${postsPath}/${prevSafeSlug}.mdx`,
            `docs(posts): rename ${prevSafeSlug} to ${safeSlug}`
          ).catch(() => {})
        }
      }

      return {
        slug: safeSlug,
        title,
        location: `${repo}:${branch}/${filePath}`,
        savedAt: new Date().toISOString(),
        storage: 'github',
      }
    },

    async list (): Promise<PostSummary[]> {
      const url = `${apiBase}/${encodeURI(postsPath)}?ref=${encodeURIComponent(branch)}`
      const res = await fetch(url, { headers, cache: 'no-store' })
      if (res.status === 404) return []
      if (!res.ok) return []

      const data = await res.json() as unknown
      if (!Array.isArray(data)) return []

      return (data as GitHubContentItem[])
        .filter((item) => item.type === 'file' && item.name.endsWith('.mdx'))
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((item) => {
          const slug = item.name.replace(/\.mdx$/, '')
          return { slug, title: slug }
        })
    },

    async load (slug: string): Promise<LoadedPost | null> {
      const safeSlug = sanitizeSlug(slug)
      if (!safeSlug) return null

      const filePath = `${postsPath}/${safeSlug}.mdx`
      const item = await getFileMeta(filePath)
      if (!item?.content) return null

      const raw = decodeBase64Utf8(item.content)
      const { frontmatter, body } = parsePostMdxFile(raw, safeSlug)
      return {
        slug: frontmatter.slug || safeSlug,
        title: frontmatter.title || safeSlug,
        mdx: body,
      }
    },

    async delete (slug: string): Promise<void> {
      const safeSlug = sanitizeSlug(slug)
      if (!safeSlug) return
      await deleteByPath(
        `${postsPath}/${safeSlug}.mdx`,
        `docs(posts): delete ${safeSlug}`
      )
    },
  }
}
