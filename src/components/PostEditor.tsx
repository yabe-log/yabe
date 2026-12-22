'use client'
import { useEffect, useMemo, useRef, useState, type ComponentPropsWithRef } from 'react'
import YooptaEditor, {
  Blocks,
  createYooptaEditor,
  type YooptaBlockData,
  type YooptaContentValue,
  type YooptaEditorProps,
} from '@yoopta/editor'
import { Editor, Node as SlateNode, Range } from 'slate'
import { withEmoji } from '@yoopta/emoji'
import { withMath } from '@yoopta/math'
import { BoldIcon, CodeIcon, ItalicIcon, PlusIcon, StrikethroughIcon, UnderlineIcon } from 'lucide-react'
import { FloatingToolbar, FloatingBlockActions, SlashCommandMenu } from '@yoopta/ui'
import type { FloatingBlockActionsApi } from '@yoopta/ui/floating-block-actions'
import type { SlashCommandItemType } from '@yoopta/ui/slash-command-menu'
import { EmojiDropdown } from '@/components/editor/EmojiElements'
import type { MdxComponentMap } from '@/components/editor/mdxComponents'
import { createPostEditorPlugins, POST_EDITOR_MARKS } from '@/components/editor/plugins'
import type { PostEditorUploadHandlers } from '@/components/editor/uploadHelpers'
import { cn } from '@/utils/cn'
import { deserializeFromMdx, serializeToMdx } from '@/utils/mdx'

export type { PostEditorUploadHandlers, MdxComponentMap }
export { deserializeFromMdx, serializeToMdx }

export interface PostEditorSavePayload {
  value: YooptaContentValue
  mdx: string
}

export interface PostEditorProps extends Omit<ComponentPropsWithRef<'div'>, 'onChange' | 'defaultValue'> {
  value?: YooptaContentValue
  defaultValue?: YooptaContentValue
  defaultMdx?: string
  onChange?: YooptaEditorProps['onChange']
  onMdxChange?: (mdx: string) => void
  onSave?: (payload: PostEditorSavePayload) => void | Promise<void>
  readOnly?: boolean
  placeholder?: string
  autoFocus?: boolean
  uploads?: PostEditorUploadHandlers
  mdxComponents?: MdxComponentMap
}

const initialBlockId = 'initial-paragraph'

const createInitialValue = (editor: ReturnType<typeof createYooptaEditor>): YooptaContentValue => {
  return {
    [initialBlockId]: {
      id: initialBlockId,
      type: 'Paragraph',
      value: [editor.y('paragraph', { children: [editor.y.text('')] })],
      meta: {
        order: 0,
        depth: 0,
        align: 'left',
      },
    },
  }
}

const isEmptyParagraphBlock = (
  editor: ReturnType<typeof createYooptaEditor>,
  block: YooptaBlockData
): boolean => {
  if (block.type !== 'Paragraph') return false
  const slate = Blocks.getBlockSlate(editor, { id: block.id })
  if (!slate) return false
  return SlateNode.string(slate).length === 0
}

export const PostEditor = ({
  className,
  value,
  defaultValue,
  defaultMdx,
  onChange,
  onMdxChange,
  onSave,
  readOnly = false,
  placeholder = 'Type something...',
  autoFocus = true,
  uploads,
  mdxComponents,
  ...props
}: PostEditorProps) => {
  const [initialValue] = useState<YooptaContentValue | undefined>(() => {
    if (value !== undefined) return value
    if (defaultValue !== undefined) return defaultValue
    if (defaultMdx !== undefined) return deserializeFromMdx(defaultMdx)
    return undefined
  })
  const lastExternalValueRef = useRef<YooptaContentValue | undefined>(value)

  const editor = useMemo(() => {
    const plugins = createPostEditorPlugins({ uploads, mdxComponents })
    const instance = withMath(
      withEmoji(
        createYooptaEditor({
          plugins: plugins as never,
          marks: POST_EDITOR_MARKS,
          readOnly,
        })
      )
    )
    instance.setEditorValue(
      initialValue && Object.keys(initialValue).length > 0 ? initialValue : createInitialValue(instance)
    )
    return instance
  }, [uploads, mdxComponents, readOnly, initialValue])

  useEffect(() => {
    if (value !== undefined && value !== lastExternalValueRef.current) {
      lastExternalValueRef.current = value
      editor.setEditorValue(Object.keys(value).length > 0 ? value : createInitialValue(editor))
    }
  }, [editor, value])

  // Ensure there is always at least one editable block when not read-only
  // (e.g. after deleting the last block via Backspace or a block delete button).
  useEffect(() => {
    if (readOnly) return

    const ensureNonEmpty = () => {
      if (Object.keys(editor.children).length === 0) {
        editor.insertBlock('Paragraph', { at: 0, focus: true })
      }
    }

    ensureNonEmpty()
    editor.on('change', ensureNonEmpty)
    return () => {
      editor.off('change', ensureNonEmpty)
    }
  }, [editor, readOnly])

  const onSaveRef = useRef(onSave)
  useEffect(() => {
    onSaveRef.current = onSave
  }, [onSave])

  // Prevent stray `beforeinput` (insertParagraph) from splitting Slate elements
  // when a Yoopta plugin or SlashCommandMenu already handled Enter via keydown.
  useEffect(() => {
    if (readOnly) return

    let lastEnterEvent: KeyboardEvent | null = null
    let clearTimer: ReturnType<typeof setTimeout> | null = null

    const onKeyDownCapture = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's' && onSaveRef.current) {
        e.preventDefault()
        const currentValue = editor.getEditorValue()
        onSaveRef.current({
          value: currentValue,
          mdx: serializeToMdx(currentValue),
        })
        return
      }

      if (e.key === 'ArrowRight' && !e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const refEl = editor.refElement
        const targetEl = e.target instanceof Element ? e.target : null
        if (refEl && targetEl && refEl.contains(targetEl) && targetEl.closest('.yoopta-slate')) {
          const blocks = Object.values(editor.children).sort((a, b) => a.meta.order - b.meta.order)
          const lastBlock = blocks[blocks.length - 1]
          if (lastBlock && editor.path.current === lastBlock.meta.order && !isEmptyParagraphBlock(editor, lastBlock)) {
            const slate = Blocks.getBlockSlate(editor, { id: lastBlock.id })
            if (slate?.selection && Range.isCollapsed(slate.selection) && Editor.isEnd(slate, slate.selection.anchor, [])) {
              e.preventDefault()
              editor.insertBlock('Paragraph', { at: lastBlock.meta.order + 1, focus: true })
              return
            }
          }
        }
      }

      if (e.key !== 'Enter' || e.shiftKey) {
        lastEnterEvent = null
        return
      }
      lastEnterEvent = e
      if (clearTimer) clearTimeout(clearTimer)
      clearTimer = setTimeout(() => {
        lastEnterEvent = null
      }, 100)
    }

    const onKeyUpCapture = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        if (clearTimer) clearTimeout(clearTimer)
        clearTimer = setTimeout(() => {
          lastEnterEvent = null
        }, 50)
      }
    }

    const onBeforeInput = (e: InputEvent) => {
      if (e.inputType !== 'insertParagraph' || !lastEnterEvent?.defaultPrevented) return
      const refEl = editor.refElement
      const targetNode = e.target as Node | null
      if (!refEl || !targetNode || !refEl.contains(targetNode)) return

      e.preventDefault()
      e.stopImmediatePropagation()
    }

    const onEditorBlankClick = (e: globalThis.MouseEvent) => {
      const refEl = editor.refElement
      const target = e.target as HTMLElement | null
      if (!refEl || !target || !refEl.contains(target)) return
      if (target.closest('[data-yoopta-block], button, a, input, textarea, [role="listbox"], [role="menu"], [role="dialog"]')) {
        return
      }

      const blocks = Object.values(editor.children).sort((a, b) => a.meta.order - b.meta.order)
      const lastBlock = blocks[blocks.length - 1]
      if (!lastBlock) {
        editor.insertBlock('Paragraph', { at: 0, focus: true })
        return
      }
      if (isEmptyParagraphBlock(editor, lastBlock)) {
        editor.focusBlock(lastBlock.id)
        return
      }
      editor.insertBlock('Paragraph', { at: lastBlock.meta.order + 1, focus: true })
    }

    document.addEventListener('keydown', onKeyDownCapture, true)
    document.addEventListener('keyup', onKeyUpCapture, true)
    document.addEventListener('beforeinput', onBeforeInput, true)
    document.addEventListener('click', onEditorBlankClick)

    return () => {
      if (clearTimer) clearTimeout(clearTimer)
      document.removeEventListener('keydown', onKeyDownCapture, true)
      document.removeEventListener('keyup', onKeyUpCapture, true)
      document.removeEventListener('beforeinput', onBeforeInput, true)
      document.removeEventListener('click', onEditorBlankClick)
    }
  }, [editor, readOnly])

  const handleChange: YooptaEditorProps['onChange'] = (nextValue, options) => {
    onChange?.(nextValue, options)
    if (onMdxChange) {
      onMdxChange(serializeToMdx(nextValue))
    }
  }

  return (
    <YooptaEditor
      editor={editor}
      onChange={handleChange}
      placeholder={placeholder}
      autoFocus={!readOnly && autoFocus}
      className={cn(
        'w-full min-h-96 rounded-3xl bg-(--bg-elevated) px-5 py-4',
        className
      )}
      {...props}
    >
      {!readOnly && (
        <>
          <FloatingToolbar>
            <FloatingToolbar.Content>
              <FloatingToolbar.Group>
                <FloatingToolbar.Button
                  active={editor.formats.bold?.isActive()}
                  onClick={() => editor.formats.bold?.toggle()}
                  title='Bold'
                >
                  <BoldIcon className='size-4' />
                </FloatingToolbar.Button>
                <FloatingToolbar.Button
                  active={editor.formats.italic?.isActive()}
                  onClick={() => editor.formats.italic?.toggle()}
                  title='Italic'
                >
                  <ItalicIcon className='size-4' />
                </FloatingToolbar.Button>
                <FloatingToolbar.Button
                  active={editor.formats.underline?.isActive()}
                  onClick={() => editor.formats.underline?.toggle()}
                  title='Underline'
                >
                  <UnderlineIcon className='size-4' />
                </FloatingToolbar.Button>
                <FloatingToolbar.Button
                  active={editor.formats.strike?.isActive()}
                  onClick={() => editor.formats.strike?.toggle()}
                  title='Strikethrough'
                >
                  <StrikethroughIcon className='size-4' />
                </FloatingToolbar.Button>
                <FloatingToolbar.Button
                  active={editor.formats.code?.isActive()}
                  onClick={() => editor.formats.code?.toggle()}
                  title='Inline code'
                >
                  <CodeIcon className='size-4' />
                </FloatingToolbar.Button>
              </FloatingToolbar.Group>
            </FloatingToolbar.Content>
          </FloatingToolbar>
          <FloatingBlockActions>
            {({ blockId }: FloatingBlockActionsApi) => (
              <FloatingBlockActions.Button
                onClick={() => {
                  if (!blockId) return
                  const block = editor.children[blockId]
                  if (!block) return
                  editor.insertBlock('Paragraph', { at: block.meta.order + 1, focus: true })
                }}
                title='Add block below'
              >
                <PlusIcon className='size-4' />
              </FloatingBlockActions.Button>
            )}
          </FloatingBlockActions>
          <SlashCommandMenu>
            {({ items }: { items: SlashCommandItemType[] }) => (
              <SlashCommandMenu.Content>
                <SlashCommandMenu.List>
                  <SlashCommandMenu.Empty />
                  {items.map((item) => (
                    <SlashCommandMenu.Item
                      key={item.id}
                      value={item.id}
                      title={item.title}
                      description={item.description}
                      icon={item.icon}
                    />
                  ))}
                </SlashCommandMenu.List>
                <SlashCommandMenu.Footer />
              </SlashCommandMenu.Content>
            )}
          </SlashCommandMenu>
          <EmojiDropdown />
        </>
      )}
    </YooptaEditor>
  )
}
