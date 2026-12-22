'use client'
import {
  Component,
  createElement,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ComponentType,
  type ErrorInfo,
  type ReactNode,
} from 'react'
import * as jsxRuntime from 'react/jsx-runtime'
import { evaluate } from '@mdx-js/mdx'
import remarkGfm from 'remark-gfm'
import { Blocks, Elements, useYooptaEditor, type PluginElementRenderProps } from '@yoopta/editor'
import { Code2, Eye, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { DEFAULT_MDX_COMPONENTS, type MdxComponentMap } from '@/components/editor/mdxComponents'

export interface MdxElementProps {
  source: string
  nodeType: 'void'
}

export interface MdxPluginOptions {
  components?: MdxComponentMap
}

type EvaluatedMdxComponent = ComponentType<{ components?: MdxComponentMap }>

interface MdxBoundaryProps {
  children: ReactNode
}

interface MdxBoundaryState {
  error: string | null
}

class MdxRuntimeBoundary extends Component<MdxBoundaryProps, MdxBoundaryState> {
  state: MdxBoundaryState = { error: null }

  static getDerivedStateFromError (error: Error): MdxBoundaryState {
    return { error: error.message || 'Error rendering MDX' }
  }

  componentDidCatch (_error: Error, _info: ErrorInfo) {
    // Handled gracefully in render state
  }

  render () {
    if (this.state.error) {
      return (
        <div className='rounded-xl bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400'>
          MDX runtime error: {this.state.error}
        </div>
      )
    }
    return this.props.children
  }
}

export const MdxElement = ({ attributes, children, element, blockId }: PluginElementRenderProps) => {
  const editor = useYooptaEditor()
  const props = element.props as Partial<MdxElementProps> | undefined
  const source = props?.source ?? ''
  const pluginOptions = editor.plugins.Mdx?.options as MdxPluginOptions | undefined

  const components = useMemo<MdxComponentMap>(() => ({
    ...DEFAULT_MDX_COMPONENTS,
    ...pluginOptions?.components,
  }), [pluginOptions?.components])

  const [tab, setTab] = useState<'preview' | 'source'>(() => (source.trim() ? 'preview' : 'source'))
  const [evaluated, setEvaluated] = useState<{
    source: string
    Content: EvaluatedMdxComponent | null
    error: string | null
  }>({ source: '', Content: null, error: null })

  useEffect(() => {
    const trimmed = source.trim()
    if (!trimmed) return

    let cancelled = false
    evaluate(trimmed, {
      ...jsxRuntime,
      remarkPlugins: [remarkGfm],
      development: false,
    })
      .then((mod) => {
        if (cancelled) return
        setEvaluated({
          source: trimmed,
          Content: mod.default as EvaluatedMdxComponent,
          error: null,
        })
      })
      .catch((err: unknown) => {
        if (cancelled) return
        const message = err instanceof Error ? err.message : String(err)
        setEvaluated({
          source: trimmed,
          Content: null,
          error: message,
        })
      })

    return () => {
      cancelled = true
    }
  }, [source])

  const handleSourceChange = useCallback((nextSource: string) => {
    if (editor.readOnly) return
    Elements.updateElement(editor, {
      blockId,
      type: 'mdx',
      props: {
        nodeType: 'void',
        ...props,
        source: nextSource,
      },
    })
  }, [editor, blockId, props])

  const handleDelete = useCallback(() => {
    if (editor.readOnly) return
    Blocks.deleteBlock(editor, { blockId })
  }, [editor, blockId])

  const trimmed = source.trim()
  const activeResult = trimmed && evaluated.source === trimmed ? evaluated : null

  const previewNode = !trimmed
    ? (
      <p className='text-xs text-(--text)/48'>
        Empty MDX block. Switch to Source to write MDX or JSX components.
      </p>
      )
    : activeResult?.error
      ? (
        <div className='rounded-xl bg-red-500/10 px-3 py-2 font-mono text-xs text-red-600 dark:text-red-400'>
          {activeResult.error}
        </div>
        )
      : activeResult?.Content
        ? (
          <MdxRuntimeBoundary key={trimmed}>
            <div className='space-y-2 text-sm leading-relaxed text-(--text)'>
              {createElement(activeResult.Content, { components })}
            </div>
          </MdxRuntimeBoundary>
          )
        : (
          <p className='text-xs text-(--text)/48'>Rendering MDX...</p>
          )

  if (editor.readOnly) {
    return (
      <div {...attributes} className='my-3 w-full'>
        <div contentEditable={false} className='w-full'>
          {previewNode}
        </div>
        {children}
      </div>
    )
  }

  return (
    <div {...attributes} className='my-3 w-full'>
      <div
        contentEditable={false}
        className='rounded-2xl border border-(--text)/10 bg-(--text)/3 p-3.5 select-none'
      >
        <Tabs
          value={tab}
          onValueChange={(next) => {
            if (next === 'preview' || next === 'source') setTab(next)
          }}
        >
          <div className='flex items-center justify-between gap-2'>
            <div className='flex items-center gap-2'>
              <Badge variant='soft' size='sm'>MDX</Badge>
              <TabsList>
                <TabsTrigger value='preview'>
                  <Eye className='size-3.5' />
                  Preview
                </TabsTrigger>
                <TabsTrigger value='source'>
                  <Code2 className='size-3.5' />
                  Source
                </TabsTrigger>
              </TabsList>
            </div>
            <Button
              type='button'
              variant='ghost'
              size='icon-sm'
              onClick={handleDelete}
              title='Delete MDX block'
              aria-label='Delete MDX block'
              className='text-red-600/80 hover:bg-red-500/10 hover:text-red-600 dark:text-red-400'
            >
              <Trash2 className='size-3.5' />
            </Button>
          </div>

          <TabsContent value='preview' className='mt-3 rounded-xl bg-(--bg-elevated) p-3.5'>
            {previewNode}
          </TabsContent>

          <TabsContent value='source' className='mt-3 space-y-2'>
            <Textarea
              value={source}
              onChange={(e) => handleSourceChange(e.target.value)}
              placeholder={'<Alert>\n  <AlertTitle>Hello MDX</AlertTitle>\n  <AlertDescription>Render lily-react or custom components inline.</AlertDescription>\n</Alert>'}
              className='min-h-28 font-mono text-xs leading-5'
            />
            {activeResult?.error && (
              <div className='rounded-xl bg-red-500/10 px-3 py-2 font-mono text-xs text-red-600 dark:text-red-400'>
                {activeResult.error}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
      {children}
    </div>
  )
}
