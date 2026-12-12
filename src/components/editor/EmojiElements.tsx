'use client'
import { useCallback } from 'react'
import type { PluginElementRenderProps } from '@yoopta/editor'
import { useEmojiDropdown } from '@yoopta/emoji'
import { cn } from '@/utils/cn'

export const EmojiElement = ({ attributes, children }: PluginElementRenderProps) => {
  return (
    <span {...attributes} className='inline-block align-baseline'>
      {children}
    </span>
  )
}

export const EmojiDropdown = () => {
  const dropdown = useEmojiDropdown()
  const {
    isOpen,
    items,
    loading,
    selectedIndex,
    setSelectedIndex,
    selectItem,
    floatingStyles,
  } = dropdown

  const setFloatingRef = useCallback((el: HTMLDivElement | null) => {
    dropdown.refs.setFloating(el)
  }, [dropdown.refs])

  if (!isOpen) return null

  return (
    <div
      ref={setFloatingRef}
      style={floatingStyles}
      role='listbox'
      aria-label='Emoji picker'
      className='z-50 max-h-64 w-64 overflow-y-auto rounded-2xl bg-(--bg-elevated) p-1.5 shadow-lg ring-1 ring-(--text)/8'
    >
      {loading && (
        <div className='px-3 py-2 text-xs text-(--text)/48'>Searching...</div>
      )}
      {!loading && items.length === 0 && (
        <div className='px-3 py-2 text-xs text-(--text)/48'>No matching emoji</div>
      )}
      {!loading && items.slice(0, 24).map((item, index) => (
        <button
          key={`${item.name}-${index}`}
          type='button'
          role='option'
          aria-selected={index === selectedIndex}
          onMouseEnter={() => setSelectedIndex(index)}
          onMouseDown={(e) => {
            e.preventDefault()
            selectItem(item)
          }}
          className={cn(
            'flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left text-sm transition-colors',
            index === selectedIndex ? 'bg-(--text)/8 text-(--text)' : 'text-(--text)/80 hover:bg-(--text)/5'
          )}
        >
          <span className='text-base leading-none'>{item.emoji}</span>
          <span className='truncate text-xs'>:{item.name}:</span>
        </button>
      ))}
    </div>
  )
}
