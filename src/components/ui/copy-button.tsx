import { CheckIcon, ClipboardIcon, XIcon } from 'lucide-react'
import { cn } from '@/utils/utils'
import { useClipboard } from '@/utils/use-clipboard'
import { Button } from '@/components/ui/button'

export type CopyButtonProps = Omit<React.ComponentProps<typeof Button>, 'href' | 'type'> & {
  /** The text written to the clipboard. */
  text: string
  /** Replaces the default copy icon in the idle state. */
  icon?: React.ReactNode
  /** ms the check / cross stays before returning to the idle icon. Defaults to 2000. */
  delay?: number
  onCopy?: (status: 'success' | 'failure' | undefined) => void
}

export function CopyButton ({ text, icon, delay, variant = 'ghost', size, onCopy, onClick, className, children, ...props }: CopyButtonProps) {
  const clipboard = useClipboard(delay)
  // icon-only unless there is a label to sit next to the icon
  const resolvedSize = size ?? (children ? 'default' : 'icon')
  const label = clipboard.status === 'success' ? 'Copied' : clipboard.status === 'failure' ? 'Failed to copy' : 'Copy'

  return (
    <Button
      variant={variant}
      size={resolvedSize}
      data-slot='copy-button'
      data-status={clipboard.status}
      aria-label={children ? undefined : label}
      className={cn('lily-copy-button-1 gap-2 [&_svg]:size-4', className)}
      onClick={async (e) => {
        onClick?.(e as never)
        onCopy?.(await clipboard.copy(text))
      }}
      {...props}
    >
      {clipboard.status === 'success'
        ? <CheckIcon aria-hidden='true' />
        : clipboard.status === 'failure'
          ? <XIcon aria-hidden='true' />
          : icon ?? <ClipboardIcon aria-hidden='true' />}
      {children}
    </Button>
  )
}
