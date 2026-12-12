'use client'
import { useEffect, useMemo, useRef, useState, type ComponentPropsWithRef } from 'react'
import YooptaEditor, {
  createYooptaEditor,
  type YooptaContentValue,
  type YooptaEditorProps,
} from '@yoopta/editor'
import { withEmoji } from '@yoopta/emoji'
import { withMath } from '@yoopta/math'
import { FloatingToolbar, FloatingBlockActions, SlashCommandMenu } from '@yoopta/ui'
import { EmojiDropdown } from '@/components/editor/EmojiElements'
import { createPostEditorPlugins, POST_EDITOR_MARKS } from '@/components/editor/plugins'
import type { PostEditorUploadHandlers } from '@/components/editor/uploadHelpers'
import { cn } from '@/utils/cn'

export type { PostEditorUploadHandlers }

export interface PostEditorProps extends Omit<ComponentPropsWithRef<'div'>, 'onChange' | 'defaultValue'> {
  value?: YooptaContentValue
  defaultValue?: YooptaContentValue
  onChange?: YooptaEditorProps['onChange']
  readOnly?: boolean
  placeholder?: string
  autoFocus?: boolean
  uploads?: PostEditorUploadHandlers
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

export const PostEditor = ({
  className,
  value,
  defaultValue,
  onChange,
  readOnly = false,
  placeholder = 'Type something...',
  autoFocus = true,
  uploads,
  ...props
}: PostEditorProps) => {
  const [initialValue] = useState<YooptaContentValue | undefined>(() => value ?? defaultValue)
  const lastExternalValueRef = useRef<YooptaContentValue | undefined>(value)

  const editor = useMemo(() => {
    const plugins = createPostEditorPlugins(uploads)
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
  }, [uploads, readOnly, initialValue])

  useEffect(() => {
    if (value !== undefined && value !== lastExternalValueRef.current) {
      lastExternalValueRef.current = value
      editor.setEditorValue(Object.keys(value).length > 0 ? value : createInitialValue(editor))
    }
  }, [editor, value])

  return (
    <YooptaEditor
      editor={editor}
      onChange={onChange}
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
          <FloatingToolbar />
          <FloatingBlockActions />
          <SlashCommandMenu />
          <EmojiDropdown />
        </>
      )}
    </YooptaEditor>
  )
}
