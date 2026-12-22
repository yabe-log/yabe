import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import remarkMdx from 'remark-mdx'
import type { YooptaBlockData, YooptaContentValue } from '@yoopta/editor'

interface SlateLeaf {
  text: string
  bold?: boolean
  italic?: boolean
  underline?: boolean
  strike?: boolean
  code?: boolean
  highlight?: unknown
}

interface GenericSlateElement {
  id?: string
  type: string
  props?: Record<string, unknown>
  children: Array<SlateLeaf | GenericSlateElement>
}

interface MdastNode {
  type: string
  value?: string
  depth?: number
  lang?: string | null
  ordered?: boolean | null
  checked?: boolean | null
  url?: string
  alt?: string | null
  title?: string | null
  name?: string | null
  attributes?: Array<{
    type: string
    name?: string
    value?: string | { type: string, value: string } | null
  }>
  children?: MdastNode[]
  position?: {
    start?: { offset?: number }
    end?: { offset?: number }
  }
}

const isSlateElement = (node: SlateLeaf | GenericSlateElement): node is GenericSlateElement => {
  return 'type' in node && Array.isArray(node.children)
}

const escapeAttr = (value: string): string => {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '&quot;')
}

const serializeLeaf = (leaf: SlateLeaf): string => {
  let out = leaf.text ?? ''
  if (!out) return ''
  if (leaf.code) out = `\`${out}\``
  if (leaf.bold) out = `**${out}**`
  if (leaf.italic) out = `*${out}*`
  if (leaf.strike) out = `~~${out}~~`
  if (leaf.underline) out = `<u>${out}</u>`
  if (leaf.highlight) out = `<mark>${out}</mark>`
  return out
}

const serializeInlineNodes = (nodes: Array<SlateLeaf | GenericSlateElement> = []): string => {
  return nodes
    .map((node) => {
      if (!isSlateElement(node)) {
        return serializeLeaf(node)
      }
      if (node.type === 'link') {
        const url = String(node.props?.url ?? '')
        const title = node.props?.title ? ` "${escapeAttr(String(node.props.title))}"` : ''
        const text = serializeInlineNodes(node.children)
        return `[${text}](${url}${title})`
      }
      if (node.type === 'math-inline') {
        const latex = String(node.props?.latex ?? '')
        return latex ? `$${latex}$` : ''
      }
      if (node.type === 'emoji') {
        return serializeInlineNodes(node.children)
      }
      return serializeInlineNodes(node.children)
    })
    .join('')
}

const getPlainText = (nodes: Array<SlateLeaf | GenericSlateElement> = []): string => {
  return nodes
    .map((node) => (isSlateElement(node) ? getPlainText(node.children) : (node.text ?? '')))
    .join('')
}

const serializeBlock = (block: YooptaBlockData, numberedIndex: number): string => {
  const root = (block.value?.[0] ?? null) as GenericSlateElement | null
  if (!root) return ''
  const indent = '  '.repeat(Math.max(0, block.meta?.depth ?? 0))

  switch (block.type) {
    case 'Paragraph':
      return serializeInlineNodes(root.children)

    case 'HeadingOne':
      return `# ${serializeInlineNodes(root.children)}`

    case 'HeadingTwo':
      return `## ${serializeInlineNodes(root.children)}`

    case 'HeadingThree':
      return `### ${serializeInlineNodes(root.children)}`

    case 'Blockquote':
      return serializeInlineNodes(root.children)
        .split('\n')
        .map((line) => `> ${line}`)
        .join('\n')

    case 'BulletedList':
      return `${indent}- ${serializeInlineNodes(root.children)}`

    case 'NumberedList':
      return `${indent}${numberedIndex}. ${serializeInlineNodes(root.children)}`

    case 'TodoList': {
      const checked = Boolean(root.props?.checked)
      return `${indent}- [${checked ? 'x' : ' '}] ${serializeInlineNodes(root.children)}`
    }

    case 'Code': {
      const language = String(root.props?.language ?? '')
      const code = getPlainText(root.children)
      return `\`\`\`${language}\n${code}\n\`\`\``
    }

    case 'Divider': {
      const theme = String(root.props?.theme ?? 'solid')
      return theme === 'solid' ? '---' : `<Divider theme="${escapeAttr(theme)}" />`
    }

    case 'MathBlock': {
      const latex = String(root.props?.latex ?? '').trim()
      return latex ? `$$\n${latex}\n$$` : ''
    }

    case 'Image': {
      const src = String(root.props?.src ?? '')
      if (!src) return ''
      const alt = String(root.props?.alt ?? '')
      const alignment = root.props?.alignment ? String(root.props.alignment) : ''
      const fit = root.props?.fit ? String(root.props.fit) : ''
      if ((alignment && alignment !== 'center') || (fit && fit !== 'contain')) {
        const attrs = [
          `src="${escapeAttr(src)}"`,
          alt ? `alt="${escapeAttr(alt)}"` : '',
          alignment ? `alignment="${escapeAttr(alignment)}"` : '',
          fit ? `fit="${escapeAttr(fit)}"` : '',
        ].filter(Boolean).join(' ')
        return `<Image ${attrs} />`
      }
      return `![${alt}](${src})`
    }

    case 'Table': {
      const rows = (root.children ?? []).filter(isSlateElement)
      if (rows.length === 0) return ''
      const serializedRows = rows.map((row) => {
        const cells = (row.children ?? []).filter(isSlateElement)
        return `| ${cells.map((cell) => serializeInlineNodes(cell.children).replace(/\|/g, '\\|')).join(' | ')} |`
      })
      const colCount = (rows[0].children ?? []).filter(isSlateElement).length || 1
      const sep = `| ${Array(colCount).fill('---').join(' | ')} |`
      return [serializedRows[0], sep, ...serializedRows.slice(1)].join('\n')
    }

    case 'Callout': {
      const theme = String(root.props?.theme ?? 'default')
      const content = serializeInlineNodes(root.children)
      return `<Callout theme="${escapeAttr(theme)}">\n${content}\n</Callout>`
    }

    case 'Accordion': {
      const items = (root.children ?? []).filter(isSlateElement)
      const body = items.map((item) => {
        const children = (item.children ?? []).filter(isSlateElement)
        const heading = children.find((c) => c.type === 'accordion-list-item-heading')
        const content = children.find((c) => c.type === 'accordion-list-item-content')
        const title = heading ? getPlainText(heading.children) : ''
        const text = content ? serializeInlineNodes(content.children) : ''
        const expandedAttr = item.props?.isExpanded ? ' defaultOpen' : ''
        return `  <AccordionItem title="${escapeAttr(title)}"${expandedAttr}>\n    ${text}\n  </AccordionItem>`
      }).join('\n')
      return `<Accordion>\n${body}\n</Accordion>`
    }

    case 'Steps': {
      const stepList = (root.children ?? []).filter(isSlateElement).find((c) => c.type === 'step-list')
      const items = (stepList?.children ?? []).filter(isSlateElement)
      const body = items.map((item) => {
        const children = (item.children ?? []).filter(isSlateElement)
        const heading = children.find((c) => c.type === 'step-list-item-heading')
        const content = children.find((c) => c.type === 'step-list-item-content')
        const title = heading ? getPlainText(heading.children) : ''
        const text = content ? serializeInlineNodes(content.children) : ''
        return `  <Step title="${escapeAttr(title)}">\n    ${text}\n  </Step>`
      }).join('\n')
      return `<Steps>\n${body}\n</Steps>`
    }

    case 'TableOfContents': {
      const title = String(root.props?.title ?? 'Table of Contents')
      const depth = Number(root.props?.depth ?? 3)
      const showNumbers = Boolean(root.props?.showNumbers)
      const attrs = [
        `title="${escapeAttr(title)}"`,
        `depth={${depth}}`,
        showNumbers ? 'showNumbers' : '',
      ].filter(Boolean).join(' ')
      return `<TableOfContents ${attrs} />`
    }

    case 'Video': {
      const src = String(root.props?.src ?? '')
      const provider = root.props?.provider as { type?: string, id?: string } | null | undefined
      if (!src && !provider?.id) return ''
      const attrs = [
        src ? `src="${escapeAttr(src)}"` : '',
        provider?.type ? `provider="${escapeAttr(provider.type)}"` : '',
        provider?.id ? `providerId="${escapeAttr(provider.id)}"` : '',
      ].filter(Boolean).join(' ')
      return `<Video ${attrs} />`
    }

    case 'File': {
      const src = String(root.props?.src ?? '')
      if (!src) return ''
      const name = root.props?.name ? String(root.props.name) : ''
      const size = typeof root.props?.size === 'number' ? root.props.size : null
      const format = root.props?.format ? String(root.props.format) : ''
      const attrs = [
        `src="${escapeAttr(src)}"`,
        name ? `name="${escapeAttr(name)}"` : '',
        size !== null ? `size={${size}}` : '',
        format ? `format="${escapeAttr(format)}"` : '',
      ].filter(Boolean).join(' ')
      return `<File ${attrs} />`
    }

    case 'Embed': {
      const provider = root.props?.provider as { type?: string, url?: string, embedUrl?: string, id?: string } | null | undefined
      if (!provider?.embedUrl) return ''
      const attrs = [
        provider.url ? `url="${escapeAttr(provider.url)}"` : '',
        `embedUrl="${escapeAttr(provider.embedUrl)}"`,
        provider.type ? `provider="${escapeAttr(provider.type)}"` : '',
      ].filter(Boolean).join(' ')
      return `<Embed ${attrs} />`
    }

    case 'Mdx':
      return String(root.props?.source ?? '').trim()

    default:
      return serializeInlineNodes(root.children)
  }
}

export const serializeToMdx = (value: YooptaContentValue): string => {
  const ordered = Object.values(value).sort((a, b) => (a.meta?.order ?? 0) - (b.meta?.order ?? 0))
  const chunks: string[] = []
  let numberedCounter = 0

  for (let i = 0; i < ordered.length; i++) {
    const block = ordered[i]
    if (block.type === 'NumberedList') {
      numberedCounter += 1
    } else {
      numberedCounter = 0
    }

    const serialized = serializeBlock(block, numberedCounter)
    if (!serialized && block.type !== 'Paragraph') continue

    const prev = ordered[i - 1]
    const isListContinuation = prev &&
      (block.type === 'BulletedList' || block.type === 'NumberedList' || block.type === 'TodoList') &&
      prev.type === block.type

    if (chunks.length > 0 && isListContinuation) {
      chunks[chunks.length - 1] = `${chunks[chunks.length - 1]}\n${serialized}`
    } else {
      chunks.push(serialized)
    }
  }

  return chunks.join('\n\n')
}

const createId = (prefix: string, counter: { value: number }): string => {
  counter.value += 1
  return `${prefix}-${counter.value}`
}

const getJsxAttr = (node: MdastNode, attrName: string): string | boolean | number | undefined => {
  const attr = node.attributes?.find((a) => a.type === 'mdxJsxAttribute' && a.name === attrName)
  if (!attr) return undefined
  if (attr.value === null || attr.value === undefined) return true
  if (typeof attr.value === 'string') return attr.value
  if (typeof attr.value === 'object' && 'value' in attr.value) {
    const raw = attr.value.value.trim()
    if (raw === 'true') return true
    if (raw === 'false') return false
    const num = Number(raw)
    if (!Number.isNaN(num)) return num
    return raw
  }
  return undefined
}

const mdastInlineToSlate = (
  nodes: MdastNode[] = [],
  counter: { value: number },
  marks: Partial<Omit<SlateLeaf, 'text'>> = {}
): Array<SlateLeaf | GenericSlateElement> => {
  const result: Array<SlateLeaf | GenericSlateElement> = []

  for (const node of nodes) {
    switch (node.type) {
      case 'text':
        result.push({ text: node.value ?? '', ...marks })
        break
      case 'inlineCode':
        result.push({ text: node.value ?? '', ...marks, code: true })
        break
      case 'strong':
        result.push(...mdastInlineToSlate(node.children, counter, { ...marks, bold: true }))
        break
      case 'emphasis':
        result.push(...mdastInlineToSlate(node.children, counter, { ...marks, italic: true }))
        break
      case 'delete':
        result.push(...mdastInlineToSlate(node.children, counter, { ...marks, strike: true }))
        break
      case 'inlineMath':
        result.push({
          id: createId('math-inline', counter),
          type: 'math-inline',
          props: { latex: node.value ?? '', nodeType: 'inlineVoid' },
          children: [{ text: '' }],
        })
        break
      case 'link': {
        const children = mdastInlineToSlate(node.children, counter, marks)
        result.push({
          id: createId('link', counter),
          type: 'link',
          props: {
            url: node.url ?? null,
            title: node.title ?? null,
            target: '_blank',
            rel: 'noopener noreferrer',
            nodeType: 'inline',
          },
          children: children.length > 0 ? children : [{ text: node.url ?? '' }],
        })
        break
      }
      case 'mdxJsxTextElement': {
        if (node.name === 'u') {
          result.push(...mdastInlineToSlate(node.children, counter, { ...marks, underline: true }))
        } else if (node.name === 'mark') {
          result.push(...mdastInlineToSlate(node.children, counter, { ...marks, highlight: { backgroundColor: '#fef08a' } }))
        } else {
          result.push(...mdastInlineToSlate(node.children, counter, marks))
        }
        break
      }
      case 'break':
        result.push({ text: '\n', ...marks })
        break
      default:
        if (node.children) {
          result.push(...mdastInlineToSlate(node.children, counter, marks))
        } else if (node.value) {
          result.push({ text: node.value, ...marks })
        }
        break
    }
  }

  return result.length > 0 ? result : [{ text: '' }]
}

const extractBlockChildrenInline = (
  nodes: MdastNode[] = [],
  counter: { value: number }
): Array<SlateLeaf | GenericSlateElement> => {
  const flat: MdastNode[] = []
  for (const child of nodes) {
    if (child.type === 'paragraph' && child.children) {
      if (flat.length > 0) flat.push({ type: 'break' })
      flat.push(...child.children)
    } else {
      flat.push(child)
    }
  }
  return mdastInlineToSlate(flat, counter)
}

const mdxParser = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMath)
  .use(remarkMdx)

export const deserializeFromMdx = (mdx: string): YooptaContentValue => {
  const counter = { value: 0 }
  const blocks: YooptaBlockData[] = []

  const pushBlock = (type: string, element: GenericSlateElement, depth = 0) => {
    const id = createId('block', counter)
    blocks.push({
      id,
      type,
      value: [element as never],
      meta: {
        order: blocks.length,
        depth,
        align: 'left',
      },
    })
  }

  const trimmed = mdx.trim()
  if (!trimmed) {
    pushBlock('Paragraph', {
      id: createId('el', counter),
      type: 'paragraph',
      children: [{ text: '' }],
    })
    return Object.fromEntries(blocks.map((b) => [b.id, b]))
  }

  const tree = mdxParser.parse(mdx) as unknown as MdastNode
  const topNodes = tree.children ?? []

  for (const node of topNodes) {
    switch (node.type) {
      case 'heading': {
        const depth = node.depth ?? 1
        const blockType = depth === 1 ? 'HeadingOne' : depth === 2 ? 'HeadingTwo' : 'HeadingThree'
        const elType = depth === 1 ? 'heading-one' : depth === 2 ? 'heading-two' : 'heading-three'
        pushBlock(blockType, {
          id: createId('el', counter),
          type: elType,
          children: mdastInlineToSlate(node.children, counter),
        })
        break
      }

      case 'paragraph': {
        const nonEmptyChildren = (node.children ?? []).filter(
          (c) => !(c.type === 'text' && !(c.value ?? '').trim())
        )
        if (nonEmptyChildren.length === 1 && nonEmptyChildren[0].type === 'image') {
          const img = nonEmptyChildren[0]
          pushBlock('Image', {
            id: createId('el', counter),
            type: 'image',
            props: {
              id: createId('img', counter),
              src: img.url ?? null,
              alt: img.alt ?? null,
              fit: 'contain',
            },
            children: [{ text: '' }],
          })
        } else if (
          nonEmptyChildren.length > 0 &&
          nonEmptyChildren.every(
            (c) => c.type === 'mdxJsxTextElement' && c.name !== 'u' && c.name !== 'mark'
          )
        ) {
          const start = node.position?.start?.offset
          const end = node.position?.end?.offset
          const rawSource = typeof start === 'number' && typeof end === 'number'
            ? mdx.slice(start, end)
            : ''
          pushBlock('Mdx', {
            id: createId('el', counter),
            type: 'mdx',
            props: { source: rawSource, nodeType: 'void' },
            children: [{ text: '' }],
          })
        } else {
          pushBlock('Paragraph', {
            id: createId('el', counter),
            type: 'paragraph',
            children: mdastInlineToSlate(node.children, counter),
          })
        }
        break
      }

      case 'blockquote': {
        pushBlock('Blockquote', {
          id: createId('el', counter),
          type: 'blockquote',
          children: extractBlockChildrenInline(node.children, counter),
        })
        break
      }

      case 'list': {
        const items = node.children ?? []
        for (const item of items) {
          const isTodo = typeof item.checked === 'boolean'
          const blockType = isTodo ? 'TodoList' : node.ordered ? 'NumberedList' : 'BulletedList'
          const elType = isTodo ? 'todo-list' : node.ordered ? 'numbered-list' : 'bulleted-list'
          pushBlock(blockType, {
            id: createId('el', counter),
            type: elType,
            props: isTodo ? { checked: Boolean(item.checked) } : {},
            children: extractBlockChildrenInline(item.children, counter),
          })
        }
        break
      }

      case 'code': {
        pushBlock('Code', {
          id: createId('el', counter),
          type: 'code',
          props: {
            language: node.lang || 'typescript',
            theme: 'github-dark',
          },
          children: [{ text: node.value ?? '' }],
        })
        break
      }

      case 'thematicBreak': {
        pushBlock('Divider', {
          id: createId('el', counter),
          type: 'divider',
          props: { theme: 'solid' },
          children: [{ text: '' }],
        })
        break
      }

      case 'math': {
        pushBlock('MathBlock', {
          id: createId('el', counter),
          type: 'math-block',
          props: { latex: node.value ?? '', nodeType: 'void' },
          children: [{ text: '' }],
        })
        break
      }

      case 'table': {
        const rows = (node.children ?? []).map((row, rowIndex) => ({
          id: createId('row', counter),
          type: 'table-row',
          children: (row.children ?? []).map((cell) => ({
            id: createId('cell', counter),
            type: 'table-data-cell',
            props: rowIndex === 0 ? { asHeader: true } : {},
            children: mdastInlineToSlate(cell.children, counter),
          })),
        }))
        pushBlock('Table', {
          id: createId('el', counter),
          type: 'table',
          props: { headerRow: true, headerColumn: false },
          children: rows,
        })
        break
      }

      case 'mdxJsxFlowElement': {
        const tag = node.name ?? ''
        if (tag === 'Callout') {
          const theme = String(getJsxAttr(node, 'theme') ?? 'default')
          pushBlock('Callout', {
            id: createId('el', counter),
            type: 'callout',
            props: { theme },
            children: extractBlockChildrenInline(node.children, counter),
          })
        } else if (tag === 'Divider') {
          const theme = String(getJsxAttr(node, 'theme') ?? 'solid')
          pushBlock('Divider', {
            id: createId('el', counter),
            type: 'divider',
            props: { theme },
            children: [{ text: '' }],
          })
        } else if (tag === 'Image') {
          pushBlock('Image', {
            id: createId('el', counter),
            type: 'image',
            props: {
              id: createId('img', counter),
              src: String(getJsxAttr(node, 'src') ?? ''),
              alt: getJsxAttr(node, 'alt') ? String(getJsxAttr(node, 'alt')) : null,
              alignment: getJsxAttr(node, 'alignment') ? String(getJsxAttr(node, 'alignment')) : 'center',
              fit: getJsxAttr(node, 'fit') ? String(getJsxAttr(node, 'fit')) : 'contain',
            },
            children: [{ text: '' }],
          })
        } else if (tag === 'Accordion') {
          const itemNodes = (node.children ?? []).filter(
            (c) => c.type === 'mdxJsxFlowElement' && c.name === 'AccordionItem'
          )
          const items: GenericSlateElement[] = itemNodes.map((item) => ({
            id: createId('acc-item', counter),
            type: 'accordion-list-item',
            props: { isExpanded: Boolean(getJsxAttr(item, 'defaultOpen')) },
            children: [
              {
                id: createId('acc-h', counter),
                type: 'accordion-list-item-heading',
                children: [{ text: String(getJsxAttr(item, 'title') ?? '') }],
              },
              {
                id: createId('acc-c', counter),
                type: 'accordion-list-item-content',
                children: extractBlockChildrenInline(item.children, counter),
              },
            ],
          }))
          pushBlock('Accordion', {
            id: createId('el', counter),
            type: 'accordion-list',
            children: items.length > 0
              ? items
              : [{
                  id: createId('acc-item', counter),
                  type: 'accordion-list-item',
                  props: { isExpanded: true },
                  children: [
                    { id: createId('acc-h', counter), type: 'accordion-list-item-heading', children: [{ text: '' }] },
                    { id: createId('acc-c', counter), type: 'accordion-list-item-content', children: [{ text: '' }] },
                  ],
                }],
          })
        } else if (tag === 'Steps') {
          const stepNodes = (node.children ?? []).filter(
            (c) => c.type === 'mdxJsxFlowElement' && c.name === 'Step'
          )
          const items: GenericSlateElement[] = stepNodes.map((step, idx) => ({
            id: createId('step-item', counter),
            type: 'step-list-item',
            props: { order: idx + 1 },
            children: [
              {
                id: createId('step-h', counter),
                type: 'step-list-item-heading',
                children: [{ text: String(getJsxAttr(step, 'title') ?? '') }],
              },
              {
                id: createId('step-c', counter),
                type: 'step-list-item-content',
                children: extractBlockChildrenInline(step.children, counter),
              },
            ],
          }))
          pushBlock('Steps', {
            id: createId('el', counter),
            type: 'step-container',
            children: [
              {
                id: createId('step-list', counter),
                type: 'step-list',
                children: items,
              },
            ],
          })
        } else if (tag === 'TableOfContents') {
          const depth = Number(getJsxAttr(node, 'depth') ?? 3)
          pushBlock('TableOfContents', {
            id: createId('el', counter),
            type: 'table-of-contents',
            props: {
              title: String(getJsxAttr(node, 'title') ?? 'Table of Contents'),
              depth: depth === 1 || depth === 2 ? depth : 3,
              headingTypes: ['HeadingOne', 'HeadingTwo', 'HeadingThree'],
              showNumbers: Boolean(getJsxAttr(node, 'showNumbers')),
              collapsible: true,
            },
            children: [{ text: '' }],
          })
        } else if (tag === 'Video') {
          const src = getJsxAttr(node, 'src') ? String(getJsxAttr(node, 'src')) : null
          const providerType = getJsxAttr(node, 'provider') ? String(getJsxAttr(node, 'provider')) : null
          const providerId = getJsxAttr(node, 'providerId') ? String(getJsxAttr(node, 'providerId')) : null
          pushBlock('Video', {
            id: createId('el', counter),
            type: 'video',
            props: {
              id: providerId ?? createId('vid', counter),
              src,
              provider: providerType && providerId
                ? { type: providerType, id: providerId, url: src ?? undefined }
                : null,
            },
            children: [{ text: '' }],
          })
        } else if (tag === 'File') {
          const sizeAttr = getJsxAttr(node, 'size')
          pushBlock('File', {
            id: createId('el', counter),
            type: 'file',
            props: {
              id: createId('file', counter),
              src: getJsxAttr(node, 'src') ? String(getJsxAttr(node, 'src')) : null,
              name: getJsxAttr(node, 'name') ? String(getJsxAttr(node, 'name')) : null,
              size: typeof sizeAttr === 'number' ? sizeAttr : null,
              format: getJsxAttr(node, 'format') ? String(getJsxAttr(node, 'format')) : null,
            },
            children: [{ text: '' }],
          })
        } else if (tag === 'Embed') {
          const url = String(getJsxAttr(node, 'url') ?? '')
          const embedUrl = String(getJsxAttr(node, 'embedUrl') ?? url)
          const providerType = String(getJsxAttr(node, 'provider') ?? 'unknown')
          pushBlock('Embed', {
            id: createId('el', counter),
            type: 'embed',
            props: {
              sizes: { width: 650, height: 400 },
              nodeType: 'void',
              provider: embedUrl
                ? { type: providerType, id: embedUrl, url: url || embedUrl, embedUrl }
                : null,
            },
            children: [{ text: '' }],
          })
        } else {
          const start = node.position?.start?.offset
          const end = node.position?.end?.offset
          const rawSource = typeof start === 'number' && typeof end === 'number'
            ? mdx.slice(start, end)
            : `<${tag} />`
          pushBlock('Mdx', {
            id: createId('el', counter),
            type: 'mdx',
            props: { source: rawSource, nodeType: 'void' },
            children: [{ text: '' }],
          })
        }
        break
      }

      default: {
        const start = node.position?.start?.offset
        const end = node.position?.end?.offset
        const rawSource = typeof start === 'number' && typeof end === 'number'
          ? mdx.slice(start, end)
          : (node.value ?? '')
        if (rawSource.trim()) {
          pushBlock('Mdx', {
            id: createId('el', counter),
            type: 'mdx',
            props: { source: rawSource, nodeType: 'void' },
            children: [{ text: '' }],
          })
        }
        break
      }
    }
  }

  if (blocks.length === 0) {
    pushBlock('Paragraph', {
      id: createId('el', counter),
      type: 'paragraph',
      children: [{ text: '' }],
    })
  }

  return Object.fromEntries(blocks.map((b) => [b.id, b]))
}
