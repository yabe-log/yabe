'use client'
import { useCallback, useMemo, useState } from 'react'
import { Elements, useYooptaEditor, type PluginElementRenderProps } from '@yoopta/editor'
import {
  renderLatexToHTML,
  type MathBlockElementProps,
  type MathInlineElementProps,
} from '@yoopta/math'
import { Sigma } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/utils/cn'

export const MathInlineElement = ({ attributes, children, element, blockId }: PluginElementRenderProps) => {
  const editor = useYooptaEditor()
  const props = element.props as MathInlineElementProps | undefined
  const latex = props?.latex ?? ''
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(latex)

  const html = useMemo(() => {
    if (!latex.trim()) return ''
    return renderLatexToHTML(latex, false)
  }, [latex])

  const previewHtml = useMemo(() => {
    if (!draft.trim()) return ''
    return renderLatexToHTML(draft, false)
  }, [draft])

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) setDraft(latex)
    setOpen(nextOpen)
  }

  const handleSave = useCallback(() => {
    if (editor.readOnly) return
    const path = Elements.getElementPath(editor, { blockId, element })
    Elements.updateElement(editor, {
      blockId,
      type: 'math-inline',
      props: { ...props, latex: draft },
      path: path ?? undefined,
    })
    setOpen(false)
  }, [editor, blockId, element, props, draft])

  const renderedContent = (
    <span
      className={cn(
        'mx-0.5 inline-flex items-center rounded-lg px-1.5 py-0.5 align-baseline transition-colors',
        !editor.readOnly && 'cursor-pointer hover:bg-(--text)/8',
        !latex.trim() && 'bg-(--text)/5 text-xs text-(--text)/48'
      )}
    >
      {html
        ? <span dangerouslySetInnerHTML={{ __html: html }} />
        : <span>$x$</span>}
    </span>
  )

  return (
    <span {...attributes} contentEditable={false} className='inline-block select-none'>
      {editor.readOnly
        ? renderedContent
        : (
          <Popover open={open} onOpenChange={handleOpenChange}>
            <PopoverTrigger render={renderedContent} />
            <PopoverContent align='start' className='w-80 space-y-3 p-4'>
              <div className='text-xs font-medium text-(--text)/64'>Inline LaTeX</div>
              <Input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleSave()
                  }
                }}
                placeholder='e.g. E = mc^2'
                className='h-9 font-mono text-xs'
              />
              {previewHtml && (
                <div className='overflow-x-auto rounded-xl bg-(--text)/4 px-3 py-2 text-center text-sm'>
                  <span dangerouslySetInnerHTML={{ __html: previewHtml }} />
                </div>
              )}
              <div className='flex justify-end gap-1.5'>
                <Button type='button' variant='ghost' size='sm' onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type='button' size='sm' onClick={handleSave}>
                  Done
                </Button>
              </div>
            </PopoverContent>
          </Popover>
          )}
      {children}
    </span>
  )
}

export const MathBlockElement = ({ attributes, children, element, blockId }: PluginElementRenderProps) => {
  const editor = useYooptaEditor()
  const props = element.props as MathBlockElementProps | undefined
  const latex = props?.latex ?? ''
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(latex)

  const html = useMemo(() => {
    if (!latex.trim()) return ''
    return renderLatexToHTML(latex, true)
  }, [latex])

  const previewHtml = useMemo(() => {
    if (!draft.trim()) return ''
    return renderLatexToHTML(draft, true)
  }, [draft])

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) setDraft(latex)
    setOpen(nextOpen)
  }

  const handleSave = useCallback(() => {
    if (editor.readOnly) return
    Elements.updateElement(editor, {
      blockId,
      type: 'math-block',
      props: { ...props, latex: draft },
    })
    setOpen(false)
  }, [editor, blockId, props, draft])

  const blockSurface = (
    <div
      className={cn(
        'my-3 flex min-h-16 w-full items-center justify-center overflow-x-auto rounded-2xl bg-(--text)/4 px-5 py-4 transition-colors',
        !editor.readOnly && 'cursor-pointer hover:bg-(--text)/6'
      )}
    >
      {html
        ? <div dangerouslySetInnerHTML={{ __html: html }} />
        : (
          <div className='flex items-center gap-2 text-sm text-(--text)/48'>
            <Sigma className='size-4' aria-hidden='true' />
            <span>Click to add LaTeX formula</span>
          </div>
          )}
    </div>
  )

  return (
    <div {...attributes} contentEditable={false} className='w-full select-none'>
      {editor.readOnly
        ? blockSurface
        : (
          <Popover open={open} onOpenChange={handleOpenChange}>
            <PopoverTrigger render={blockSurface} />
            <PopoverContent align='center' className='w-96 space-y-3 p-4'>
              <div className='text-xs font-medium text-(--text)/64'>Block LaTeX</div>
              <Textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={'\\int_{-\\infty}^{\\infty} e^{-x^2}\\,dx = \\sqrt{\\pi}'}
                className='min-h-24 font-mono text-xs'
              />
              {previewHtml && (
                <div className='overflow-x-auto rounded-xl bg-(--text)/4 px-3 py-3 text-center'>
                  <div dangerouslySetInnerHTML={{ __html: previewHtml }} />
                </div>
              )}
              <div className='flex justify-end gap-1.5'>
                <Button type='button' variant='ghost' size='sm' onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type='button' size='sm' onClick={handleSave}>
                  Done
                </Button>
              </div>
            </PopoverContent>
          </Popover>
          )}
      {children}
    </div>
  )
}
