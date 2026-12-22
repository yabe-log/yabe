import { YooptaPlugin, type SlateElement } from '@yoopta/editor'
import { MdxElement, type MdxElementProps, type MdxPluginOptions } from '@/components/editor/MdxElement'

export type MdxSlateElement = SlateElement<'mdx', MdxElementProps>

export type MdxElementMap = {
  mdx: MdxSlateElement
}

export const MdxPlugin = new YooptaPlugin<MdxElementMap, MdxPluginOptions>({
  type: 'Mdx',
  elements: {
    mdx: {
      render: MdxElement,
      asRoot: true,
      props: {
        source: '',
        nodeType: 'void',
      },
    },
  },
  options: {
    display: {
      title: 'MDX',
      description: 'Write custom MDX / JSX components',
    },
    shortcuts: ['mdx'],
  },
})
