import Accordion from '@yoopta/accordion'
import Blockquote from '@yoopta/blockquote'
import Callout from '@yoopta/callout'
import { Code } from '@yoopta/code'
import Divider from '@yoopta/divider'
import { Elements } from '@yoopta/editor'
import Embed from '@yoopta/embed'
import Emoji from '@yoopta/emoji'
import File from '@yoopta/file'
import { HeadingOne, HeadingTwo, HeadingThree } from '@yoopta/headings'
import Image from '@yoopta/image'
import Link from '@yoopta/link'
import { BulletedList, NumberedList, TodoList } from '@yoopta/lists'
import { Bold, Italic, Underline, Strike, CodeMark, Highlight } from '@yoopta/marks'
import { MathInline, MathBlock } from '@yoopta/math'
import Paragraph from '@yoopta/paragraph'
import Steps from '@yoopta/steps'
import Table from '@yoopta/table'
import TableOfContents from '@yoopta/table-of-contents'
import Video from '@yoopta/video'
import { Transforms } from 'slate'

import {
  AccordionList,
  AccordionListItem,
  AccordionListItemHeading,
  AccordionListItemContent,
} from '@/components/editor/AccordionElements'
import { CalloutElement } from '@/components/editor/CalloutElement'
import { CodeElement } from '@/components/editor/CodeElement'
import { DividerElement } from '@/components/editor/DividerElement'
import { EmbedElement } from '@/components/editor/EmbedElement'
import { EmojiElement } from '@/components/editor/EmojiElements'
import { FileElement } from '@/components/editor/FileElement'
import { ImageElement } from '@/components/editor/ImageElement'
import { LinkElement } from '@/components/editor/LinkElement'
import { BulletedListElement, NumberedListElement, TodoListElement } from '@/components/editor/ListElements'
import { MathBlockElement, MathInlineElement } from '@/components/editor/MathElements'
import { MdxPlugin } from '@/components/editor/MdxPlugin'
import type { MdxComponentMap } from '@/components/editor/mdxComponents'
import {
  StepContainerElement,
  StepListElement,
  StepListItemElement,
  StepListItemHeadingElement,
  StepListItemContentElement,
} from '@/components/editor/StepsElements'
import { TableElement, TableRowElement, TableDataCellElement } from '@/components/editor/TableElements'
import { TableOfContentsElement } from '@/components/editor/TableOfContentsElement'
import {
  BlockquoteElement,
  HeadingOneElement,
  HeadingTwoElement,
  HeadingThreeElement,
  ParagraphElement,
} from '@/components/editor/TypographyElements'
import { VideoElement } from '@/components/editor/VideoElement'
import {
  createLocalFileUpload,
  createLocalImageUpload,
  createLocalVideoUpload,
  type PostEditorUploadHandlers,
} from '@/components/editor/uploadHelpers'

export const POST_EDITOR_MARKS = [Bold, Italic, Underline, Strike, CodeMark, Highlight]

const defaultAccordionOnKeyDown = Accordion.getPlugin.events?.onKeyDown

export interface CreatePostEditorPluginsOptions {
  uploads?: PostEditorUploadHandlers
  mdxComponents?: MdxComponentMap
}

export const createPostEditorPlugins = (options?: CreatePostEditorPluginsOptions) => {
  const uploads = options?.uploads
  const mdxComponents = options?.mdxComponents

  return [
    Accordion.extend({
      elements: {
        'accordion-list': { render: AccordionList },
        'accordion-list-item': { render: AccordionListItem },
        'accordion-list-item-heading': { render: AccordionListItemHeading },
        'accordion-list-item-content': { render: AccordionListItemContent },
      },
      events: {
        onKeyDown: (editor, slate, options) => (event) => {
          if (options.hotkeys.isEnter(event) && !event.isDefaultPrevented()) {
            const currentElement = Elements.getElement(editor, { blockId: options.currentBlock.id })
            const itemEntry = Elements.getElementEntry(editor, {
              blockId: options.currentBlock.id,
              type: 'accordion-list-item',
            })
            if (currentElement?.type === 'accordion-list-item-heading' && itemEntry) {
              event.preventDefault()
              const [itemNode, itemPath] = itemEntry
              const isExpanded = Boolean(itemNode.props?.isExpanded)
              if (!isExpanded) {
                Elements.updateElement(editor, {
                  blockId: options.currentBlock.id,
                  type: 'accordion-list-item',
                  props: { ...itemNode.props, isExpanded: true },
                  path: itemPath,
                })
              }
              const contentLeafPath = [...itemPath, 1, 0]
              setTimeout(() => {
                try {
                  Transforms.select(slate, { path: contentLeafPath, offset: 0 })
                } catch {
                  // Content node path may not be selectable yet
                }
              }, 0)
              return
            }
          }
          defaultAccordionOnKeyDown?.(editor, slate, options)?.(event)
        },
      },
    }),
    Blockquote.extend({
      elements: {
        blockquote: { render: BlockquoteElement },
      },
    }),
    Callout.extend({
      elements: {
        callout: { render: CalloutElement },
      },
    }),
    Code.extend({
      elements: {
        code: { render: CodeElement },
      },
    }),
    Divider.extend({
      elements: {
        divider: { render: DividerElement },
      },
    }),
    Embed.extend({
      elements: {
        embed: { render: EmbedElement },
      },
    }),
    Emoji.extend({
      elements: {
        emoji: { render: EmojiElement },
      },
    }),
    File.extend({
      elements: {
        file: { render: FileElement },
      },
      options: {
        upload: uploads?.file ?? createLocalFileUpload(),
        delete: uploads?.onDeleteFile,
      },
    }),
    HeadingOne.extend({
      elements: {
        'heading-one': { render: HeadingOneElement },
      },
    }),
    HeadingTwo.extend({
      elements: {
        'heading-two': { render: HeadingTwoElement },
      },
    }),
    HeadingThree.extend({
      elements: {
        'heading-three': { render: HeadingThreeElement },
      },
    }),
    Image.extend({
      elements: {
        image: { render: ImageElement },
      },
      options: {
        upload: uploads?.image ?? createLocalImageUpload(),
        delete: uploads?.onDeleteImage,
      },
    }),
    Link.extend({
      elements: {
        link: { render: LinkElement },
      },
    }),
    BulletedList.extend({
      elements: {
        'bulleted-list': { render: BulletedListElement },
      },
    }),
    NumberedList.extend({
      elements: {
        'numbered-list': { render: NumberedListElement },
      },
    }),
    TodoList.extend({
      elements: {
        'todo-list': { render: TodoListElement },
      },
    }),
    MathInline.extend({
      elements: {
        'math-inline': { render: MathInlineElement },
      },
    }),
    MathBlock.extend({
      elements: {
        'math-block': { render: MathBlockElement },
      },
    }),
    MdxPlugin.extend({
      options: {
        components: mdxComponents,
      },
    }),
    Paragraph.extend({
      elements: {
        paragraph: { render: ParagraphElement },
      },
    }),
    Steps.extend({
      elements: {
        'step-container': { render: StepContainerElement },
        'step-list': { render: StepListElement },
        'step-list-item': { render: StepListItemElement },
        'step-list-item-heading': { render: StepListItemHeadingElement },
        'step-list-item-content': { render: StepListItemContentElement },
      },
    }),
    Table.extend({
      elements: {
        table: { render: TableElement },
        'table-row': { render: TableRowElement },
        'table-data-cell': { render: TableDataCellElement },
      },
    }),
    TableOfContents.extend({
      elements: {
        'table-of-contents': { render: TableOfContentsElement },
      },
    }),
    Video.extend({
      elements: {
        video: { render: VideoElement },
      },
      options: {
        upload: uploads?.video ?? createLocalVideoUpload(),
        delete: uploads?.onDeleteVideo,
      },
    }),
  ]
}
