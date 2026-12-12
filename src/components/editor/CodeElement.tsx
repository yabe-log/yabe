'use client'
import { useCallback, useMemo } from 'react'
import { Elements, useYooptaEditor, type PluginElementRenderProps } from '@yoopta/editor'
import {
  HighlightedCodeOverlay,
  SHIKI_CODE_LANGUAGES,
  useHighlighter,
  type CodeElementProps,
} from '@yoopta/code'
import { Node } from 'slate'
import { Badge } from '@/components/ui/badge'
import { CopyButton } from '@/components/ui/copy-button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/utils/cn'

export const CodeElement = ({ attributes, children, element, blockId }: PluginElementRenderProps) => {
  const editor = useYooptaEditor()
  const { highlighter } = useHighlighter()
  const props = element.props as CodeElementProps | undefined
  const language = props?.language ?? 'typescript'
  const theme = props?.theme ?? 'github-dark'

  const plainText = useMemo(() => {
    try {
      return Node.string(element)
    } catch {
      return ''
    }
  }, [element])

  const languageLabel = useMemo(() => {
    return SHIKI_CODE_LANGUAGES.find((item) => item.value === language)?.label ?? language
  }, [language])

  const handleLanguageChange = useCallback((nextLanguage: string | null) => {
    if (editor.readOnly || !nextLanguage) return
    Elements.updateElement(editor, {
      blockId,
      type: 'code',
      props: { ...props, language: nextLanguage as CodeElementProps['language'] },
    })
  }, [editor, blockId, props])

  return (
    <div
      {...attributes}
      className='my-3 overflow-hidden rounded-2xl bg-[#16181d] text-[#e6edf3]'
    >
      <div
        contentEditable={false}
        className='flex items-center justify-between gap-2 border-b border-white/8 px-3.5 py-2 select-none'
      >
        {editor.readOnly
          ? (
            <Badge variant='soft' size='sm' className='bg-white/10 text-white/80'>
              {languageLabel}
            </Badge>
            )
          : (
            <Select value={language} onValueChange={handleLanguageChange}>
              <SelectTrigger className='h-7 min-w-32 rounded-xl bg-white/8 px-2.5 py-1 text-xs text-white/85 hover:bg-white/12'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className='max-h-64'>
                {SHIKI_CODE_LANGUAGES.map((lang) => (
                  <SelectItem key={lang.value} value={lang.value}>
                    {lang.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            )}

        <CopyButton
          text={plainText}
          size='icon-sm'
          className='size-7 rounded-xl text-white/70 hover:bg-white/10 hover:text-white'
        />
      </div>

      <div className='relative overflow-x-auto p-4 font-mono text-sm leading-6'>
        {highlighter && (
          <div
            contentEditable={false}
            aria-hidden='true'
            className='pointer-events-none absolute inset-0 p-4 font-mono text-sm leading-6 [&_pre]:m-0! [&_pre]:bg-transparent! [&_pre]:p-0! [&_code]:font-mono [&_code]:text-sm [&_code]:leading-6'
          >
            <HighlightedCodeOverlay
              element={element}
              language={language as Parameters<typeof HighlightedCodeOverlay>[0]['language']}
              theme={theme}
            />
          </div>
        )}
        <pre
          className={cn(
            'relative z-10 m-0 min-h-6 whitespace-pre-wrap break-words font-mono text-sm leading-6 outline-none',
            highlighter ? 'text-transparent caret-white' : 'text-[#e6edf3] caret-white'
          )}
        >
          <code>{children}</code>
        </pre>
      </div>
    </div>
  )
}
