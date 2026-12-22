import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import type { YooptaContentValue } from '@yoopta/editor'

import { PostEditor } from '@/components/PostEditor'

const showcaseContent = {
  'block-toc': {
    id: 'block-toc',
    type: 'TableOfContents',
    value: [
      {
        id: 'el-toc',
        type: 'table-of-contents',
        children: [{ text: '' }],
        props: {
          depth: 3,
          title: 'On this page',
          headingTypes: ['HeadingOne', 'HeadingTwo', 'HeadingThree'],
          showNumbers: true,
          collapsible: true,
        },
      },
    ],
    meta: { order: 0, depth: 0, align: 'left' },
  },
  'block-h1': {
    id: 'block-h1',
    type: 'HeadingOne',
    value: [
      {
        id: 'el-h1',
        type: 'heading-one',
        children: [{ text: 'Yabe Post Editor Showcase' }],
      },
    ],
    meta: { order: 1, depth: 0, align: 'left' },
  },
  'block-intro': {
    id: 'block-intro',
    type: 'Paragraph',
    value: [
      {
        id: 'el-intro',
        type: 'paragraph',
        children: [
          { text: 'Write rich articles with ' },
          { text: 'bold', bold: true },
          { text: ', ' },
          { text: 'italic', italic: true },
          { text: ', ' },
          { text: 'inline code', code: true },
          { text: ', ' },
          {
            id: 'el-link',
            type: 'link',
            props: {
              url: 'https://github.com/yabe-log/yabe',
              title: 'Yabe on GitHub',
              target: '_blank',
              rel: 'noopener noreferrer',
              nodeType: 'inline',
            },
            children: [{ text: 'styled links' }],
          },
          { text: ', inline math ' },
          {
            id: 'el-math-inline',
            type: 'math-inline',
            props: { latex: 'E = mc^2', nodeType: 'inlineVoid' },
            children: [{ text: '' }],
          },
          { text: ', and emoji ✨.' },
        ],
      },
    ],
    meta: { order: 2, depth: 0, align: 'left' },
  },
  'block-callout': {
    id: 'block-callout',
    type: 'Callout',
    value: [
      {
        id: 'el-callout',
        type: 'callout',
        props: { theme: 'info' },
        children: [{ text: 'Click the callout icon to switch between Note, Info, Success, Warning, and Error themes.' }],
      },
    ],
    meta: { order: 3, depth: 0, align: 'left' },
  },
  'block-blockquote': {
    id: 'block-blockquote',
    type: 'Blockquote',
    value: [
      {
        id: 'el-blockquote',
        type: 'blockquote',
        children: [{ text: 'Good writing is clear thinking made visible.' }],
      },
    ],
    meta: { order: 4, depth: 0, align: 'left' },
  },
  'block-h2-lists': {
    id: 'block-h2-lists',
    type: 'HeadingTwo',
    value: [
      {
        id: 'el-h2-lists',
        type: 'heading-two',
        children: [{ text: 'Lists, Steps & Accordion' }],
      },
    ],
    meta: { order: 5, depth: 0, align: 'left' },
  },
  'block-bullet-1': {
    id: 'block-bullet-1',
    type: 'BulletedList',
    value: [
      {
        id: 'el-bullet-1',
        type: 'bulleted-list',
        children: [{ text: 'Bulleted list item powered by lily-react styling' }],
      },
    ],
    meta: { order: 6, depth: 0, align: 'left' },
  },
  'block-number-1': {
    id: 'block-number-1',
    type: 'NumberedList',
    value: [
      {
        id: 'el-number-1',
        type: 'numbered-list',
        children: [{ text: 'First numbered step' }],
      },
    ],
    meta: { order: 7, depth: 0, align: 'left' },
  },
  'block-todo-1': {
    id: 'block-todo-1',
    type: 'TodoList',
    value: [
      {
        id: 'el-todo-1',
        type: 'todo-list',
        props: { checked: true },
        children: [{ text: 'Implement all 18 Yoopta plugin renderers' }],
      },
    ],
    meta: { order: 8, depth: 0, align: 'left' },
  },
  'block-todo-2': {
    id: 'block-todo-2',
    type: 'TodoList',
    value: [
      {
        id: 'el-todo-2',
        type: 'todo-list',
        props: { checked: false },
        children: [{ text: 'Ship PR #9 to main' }],
      },
    ],
    meta: { order: 9, depth: 0, align: 'left' },
  },
  'block-steps': {
    id: 'block-steps',
    type: 'Steps',
    value: [
      {
        id: 'el-step-container',
        type: 'step-container',
        children: [
          {
            id: 'el-step-list',
            type: 'step-list',
            children: [
              {
                id: 'el-step-1',
                type: 'step-list-item',
                props: { order: 1 },
                children: [
                  {
                    id: 'el-step-1-h',
                    type: 'step-list-item-heading',
                    children: [{ text: 'Draft your post' }],
                  },
                  {
                    id: 'el-step-1-c',
                    type: 'step-list-item-content',
                    children: [{ text: 'Use / commands to insert blocks, media, and formulas.' }],
                  },
                ],
              },
              {
                id: 'el-step-2',
                type: 'step-list-item',
                props: { order: 2 },
                children: [
                  {
                    id: 'el-step-2-h',
                    type: 'step-list-item-heading',
                    children: [{ text: 'Preview & publish' }],
                  },
                  {
                    id: 'el-step-2-c',
                    type: 'step-list-item-content',
                    children: [{ text: 'Switch to readOnly mode to render the published article.' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
    meta: { order: 10, depth: 0, align: 'left' },
  },
  'block-accordion': {
    id: 'block-accordion',
    type: 'Accordion',
    value: [
      {
        id: 'el-acc-list',
        type: 'accordion-list',
        children: [
          {
            id: 'el-acc-item-1',
            type: 'accordion-list-item',
            props: { isExpanded: true },
            children: [
              {
                id: 'el-acc-h-1',
                type: 'accordion-list-item-heading',
                children: [{ text: 'How do uploads work without a backend?' }],
              },
              {
                id: 'el-acc-c-1',
                type: 'accordion-list-item-content',
                children: [{ text: 'Pass custom handlers via the uploads prop, or rely on the built-in local object URL fallback.' }],
              },
            ],
          },
        ],
      },
    ],
    meta: { order: 11, depth: 0, align: 'left' },
  },
  'block-divider': {
    id: 'block-divider',
    type: 'Divider',
    value: [
      {
        id: 'el-divider',
        type: 'divider',
        props: { theme: 'gradient' },
        children: [{ text: '' }],
      },
    ],
    meta: { order: 12, depth: 0, align: 'left' },
  },
  'block-h2-code-math': {
    id: 'block-h2-code-math',
    type: 'HeadingTwo',
    value: [
      {
        id: 'el-h2-code-math',
        type: 'heading-two',
        children: [{ text: 'Code, Math & Data' }],
      },
    ],
    meta: { order: 13, depth: 0, align: 'left' },
  },
  'block-code': {
    id: 'block-code',
    type: 'Code',
    value: [
      {
        id: 'el-code',
        type: 'code',
        props: { language: 'typescript', theme: 'github-dark' },
        children: [{ text: 'export function greet (name: string) {\n  return \'Hello, \' + name + \'!\'\n}' }],
      },
    ],
    meta: { order: 14, depth: 0, align: 'left' },
  },
  'block-math': {
    id: 'block-math',
    type: 'MathBlock',
    value: [
      {
        id: 'el-math-block',
        type: 'math-block',
        props: {
          latex: '\\int_{-\\infty}^{\\infty} e^{-x^2}\\,dx = \\sqrt{\\pi}',
          nodeType: 'void',
        },
        children: [{ text: '' }],
      },
    ],
    meta: { order: 15, depth: 0, align: 'left' },
  },
  'block-table': {
    id: 'block-table',
    type: 'Table',
    value: [
      {
        id: 'el-table',
        type: 'table',
        props: { headerRow: true, headerColumn: false },
        children: [
          {
            id: 'el-row-1',
            type: 'table-row',
            children: [
              { id: 'el-c-11', type: 'table-data-cell', props: { asHeader: true }, children: [{ text: 'Plugin' }] },
              { id: 'el-c-12', type: 'table-data-cell', props: { asHeader: true }, children: [{ text: 'Status' }] },
            ],
          },
          {
            id: 'el-row-2',
            type: 'table-row',
            children: [
              { id: 'el-c-21', type: 'table-data-cell', children: [{ text: 'Yoopta v6 + lily-react' }] },
              { id: 'el-c-22', type: 'table-data-cell', children: [{ text: 'Ready' }] },
            ],
          },
        ],
      },
    ],
    meta: { order: 16, depth: 0, align: 'left' },
  },
  'block-h3-media': {
    id: 'block-h3-media',
    type: 'HeadingThree',
    value: [
      {
        id: 'el-h3-media',
        type: 'heading-three',
        children: [{ text: 'Media & Attachments' }],
      },
    ],
    meta: { order: 17, depth: 0, align: 'left' },
  },
  'block-file': {
    id: 'block-file',
    type: 'File',
    value: [
      {
        id: 'el-file',
        type: 'file',
        props: {
          id: 'sample-file',
          src: 'https://example.com/yabe-architecture.pdf',
          name: 'yabe-architecture.pdf',
          size: 245760,
          format: 'pdf',
        },
        children: [{ text: '' }],
      },
    ],
    meta: { order: 18, depth: 0, align: 'left' },
  },
  'block-mdx': {
    id: 'block-mdx',
    type: 'Mdx',
    value: [
      {
        id: 'el-mdx',
        type: 'mdx',
        props: {
          source: '<Alert>\n  <AlertTitle>Custom MDX Block</AlertTitle>\n  <AlertDescription>Rendered live with <Badge variant="soft" size="sm">lily-react</Badge> components inside PostEditor.</AlertDescription>\n</Alert>',
          nodeType: 'void',
        },
        children: [{ text: '' }],
      },
    ],
    meta: { order: 19, depth: 0, align: 'left' },
  },
} as unknown as YooptaContentValue

const meta = {
  component: PostEditor,
  parameters: {
    layout: 'padded',
  },
} satisfies Meta<typeof PostEditor>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    placeholder: 'Type / to insert a block or : for emoji...',
  },
}

export const AllPluginsShowcase: Story = {
  args: {
    defaultValue: showcaseContent,
    autoFocus: false,
  },
}

export const ReadOnly: Story = {
  args: {
    defaultValue: showcaseContent,
    readOnly: true,
    autoFocus: false,
  },
}

const sampleMdx = `# Hello from MDX

Write **bold**, *italic*, \`inline code\`, and $E = mc^2$.

<Callout theme="info">
This callout was parsed directly from MDX into a native Yoopta Callout block.
</Callout>

<Alert>
  <AlertTitle>Arbitrary MDX Component</AlertTitle>
  <AlertDescription>Unknown JSX components stay preserved as live-previewed MDX blocks with <Badge variant="soft" size="sm">lily-react</Badge>.</AlertDescription>
</Alert>
`

function MdxRoundTripDemo () {
  const [mdxOutput, setMdxOutput] = useState(sampleMdx)

  return (
    <div className='grid gap-6 lg:grid-cols-2'>
      <PostEditor
        defaultMdx={sampleMdx}
        onMdxChange={setMdxOutput}
        autoFocus={false}
      />
      <pre className='overflow-x-auto rounded-3xl bg-(--bg-elevated) p-5 font-mono text-xs leading-6 text-(--text)/80'>
        {mdxOutput}
      </pre>
    </div>
  )
}

export const MdxRoundTrip: Story = {
  render: () => <MdxRoundTripDemo />,
}
