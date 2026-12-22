export interface PostFrontmatter {
  title: string
  slug: string
}

export interface ParsedPostDocument {
  frontmatter: PostFrontmatter
  body: string
}

export const slugify = (input: string): string => {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

export const sanitizeSlug = (input: string): string => {
  const cleaned = slugify(input)
  if (!cleaned || cleaned === '.' || cleaned === '..') return ''
  return cleaned.slice(0, 120)
}

const escapeYamlString = (value: string): string => {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, ' ')
}

export const formatPostMdxFile = ({ title, slug }: PostFrontmatter, body: string): string => {
  const safeTitle = escapeYamlString(title.trim() || 'Untitled')
  const safeSlug = escapeYamlString(slug)
  const normalizedBody = body.trimEnd()
  return `---\ntitle: "${safeTitle}"\nslug: "${safeSlug}"\n---\n\n${normalizedBody}\n`
}

export const parsePostMdxFile = (raw: string, fallbackSlug = ''): ParsedPostDocument => {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
  if (!match) {
    return {
      frontmatter: {
        title: fallbackSlug || 'Untitled',
        slug: fallbackSlug,
      },
      body: raw.trim(),
    }
  }

  const [, frontmatterBlock, body] = match
  let title = fallbackSlug || 'Untitled'
  let slug = fallbackSlug

  for (const line of frontmatterBlock.split(/\r?\n/)) {
    const kv = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/)
    if (!kv) continue
    const [, key, rawVal] = kv
    const unquoted = rawVal.trim().replace(/^"(.*)"$/, '$1').replace(/^'(.*)'$/, '$1').replace(/\\"/g, '"')
    if (key === 'title') title = unquoted
    if (key === 'slug') slug = unquoted
  }

  return {
    frontmatter: { title, slug },
    body: body.trim(),
  }
}
