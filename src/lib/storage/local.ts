import { mkdir, readdir, readFile, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { formatPostMdxFile, parsePostMdxFile, sanitizeSlug } from '@/utils/postMdx'
import type {
  LoadedPost,
  PostStorageAdapter,
  PostSummary,
  SavePostStorageInput,
  SavePostStorageResult,
} from '@/lib/storage/types'

const getPostsDir = (): string => {
  const customDir = process.env.YABE_POSTS_DIR?.trim()
  return customDir ? path.resolve(process.cwd(), customDir) : path.join(process.cwd(), 'content', 'posts')
}

const resolvePostPath = (postsDir: string, slug: string): string | null => {
  const safeSlug = sanitizeSlug(slug)
  if (!safeSlug) return null
  const resolved = path.resolve(postsDir, `${safeSlug}.mdx`)
  if (!resolved.startsWith(`${postsDir}${path.sep}`)) return null
  return resolved
}

const isReadOnlyFsError = (err: unknown): boolean => {
  if (!err || typeof err !== 'object') return false
  const code = (err as { code?: string }).code
  return code === 'EROFS' || code === 'EACCES' || code === 'EPERM'
}

export const createLocalStorageAdapter = (): PostStorageAdapter => {
  const postsDir = getPostsDir()

  return {
    kind: 'local',

    async save (input: SavePostStorageInput): Promise<SavePostStorageResult> {
      const safeSlug = sanitizeSlug(input.slug || input.title)
      if (!safeSlug) {
        throw new Error('Please provide a valid title or slug.')
      }

      const targetPath = resolvePostPath(postsDir, safeSlug)
      if (!targetPath) {
        throw new Error('Invalid post slug.')
      }

      const title = input.title.trim() || safeSlug
      const fileContent = formatPostMdxFile({ title, slug: safeSlug }, input.mdx)

      try {
        await mkdir(postsDir, { recursive: true })
        await writeFile(targetPath, fileContent, 'utf8')

        if (input.previousSlug && input.previousSlug !== safeSlug) {
          const prevPath = resolvePostPath(postsDir, input.previousSlug)
          if (prevPath && prevPath !== targetPath) {
            await unlink(prevPath).catch(() => {})
          }
        }
      } catch (err: unknown) {
        if (isReadOnlyFsError(err)) {
          throw new Error(
            'Local filesystem is read-only (serverless environment). Set GITHUB_TOKEN and GITHUB_REPO to save posts to GitHub.'
          )
        }
        throw err
      }

      return {
        slug: safeSlug,
        title,
        location: path.relative(process.cwd(), targetPath),
        savedAt: new Date().toISOString(),
        storage: 'local',
      }
    },

    async list (): Promise<PostSummary[]> {
      try {
        const entries = await readdir(postsDir)
        const mdxFiles = entries.filter((name) => name.endsWith('.mdx')).sort()
        return await Promise.all(
          mdxFiles.map(async (fileName) => {
            const fallbackSlug = fileName.replace(/\.mdx$/, '')
            const raw = await readFile(path.join(postsDir, fileName), 'utf8')
            const { frontmatter } = parsePostMdxFile(raw, fallbackSlug)
            return {
              slug: frontmatter.slug || fallbackSlug,
              title: frontmatter.title || fallbackSlug,
            }
          })
        )
      } catch {
        return []
      }
    },

    async load (slug: string): Promise<LoadedPost | null> {
      const targetPath = resolvePostPath(postsDir, slug)
      if (!targetPath) return null

      try {
        const raw = await readFile(targetPath, 'utf8')
        const safeSlug = sanitizeSlug(slug)
        const { frontmatter, body } = parsePostMdxFile(raw, safeSlug)
        return {
          slug: frontmatter.slug || safeSlug,
          title: frontmatter.title || safeSlug,
          mdx: body,
        }
      } catch {
        return null
      }
    },

    async delete (slug: string): Promise<void> {
      const targetPath = resolvePostPath(postsDir, slug)
      if (!targetPath) return
      await unlink(targetPath).catch(() => {})
    },
  }
}
