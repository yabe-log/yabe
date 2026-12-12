'use client'
import type { PluginElementRenderProps } from '@yoopta/editor'

export const ParagraphElement = ({ attributes, children }: PluginElementRenderProps) => {
  return (
    <p className='leading-7 not-first:mt-4 text-(--text)' {...attributes}>
      {children}
    </p>
  )
}

export const HeadingOneElement = ({ attributes, children }: PluginElementRenderProps) => {
  return (
    <h1 className='scroll-m-20 text-4xl font-extrabold tracking-tight text-balance text-(--text) mt-6 first:mt-0' {...attributes}>
      {children}
    </h1>
  )
}

export const HeadingTwoElement = ({ attributes, children }: PluginElementRenderProps) => {
  return (
    <h2 className='scroll-m-20 pb-2 text-3xl font-semibold tracking-tight text-balance text-(--text) mt-5 first:mt-0' {...attributes}>
      {children}
    </h2>
  )
}

export const HeadingThreeElement = ({ attributes, children }: PluginElementRenderProps) => {
  return (
    <h3 className='scroll-m-20 text-2xl font-semibold tracking-tight text-balance text-(--text) mt-4 first:mt-0' {...attributes}>
      {children}
    </h3>
  )
}

export const BlockquoteElement = ({ attributes, children }: PluginElementRenderProps) => {
  return (
    <blockquote
      className='my-3 border-l-2 border-(--text)/24 pl-4 italic text-(--text)/80 leading-7'
      {...attributes}
    >
      {children}
    </blockquote>
  )
}
