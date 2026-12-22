import { cn } from '@/utils/utils'

export function Table ({ className, ...props }: React.ComponentProps<'table'>) {
  return (
    <div data-slot='table-container' className='lily-table-1 relative w-full overflow-x-auto rounded-3xl bg-(--bg-elevated)'>
      <table data-slot='table' className={cn('lily-table-2 w-full caption-bottom text-sm tracking-[-0.39px]', className)} {...props} />
    </div>
  )
}

export function TableHeader ({ className, ...props }: React.ComponentProps<'thead'>) {
  return <thead data-slot='table-header' className={cn('lily-table-header-1 [&_tr]:border-b [&_tr]:border-(--text)/8', className)} {...props} />
}

export function TableBody ({ className, ...props }: React.ComponentProps<'tbody'>) {
  return <tbody data-slot='table-body' className={cn('[&_tr:last-child]:border-0', className)} {...props} />
}

export function TableFooter ({ className, ...props }: React.ComponentProps<'tfoot'>) {
  return <tfoot data-slot='table-footer' className={cn('lily-table-footer-1 bg-(--text)/5 font-medium [&>tr]:last:border-b-0', className)} {...props} />
}

export function TableRow ({ className, ...props }: React.ComponentProps<'tr'>) {
  return (
    <tr
      data-slot='table-row'
      className={cn('lily-table-row-1 transition-colors duration-150 hover:bg-(--text)/5 data-[state=selected]:bg-(--text)/8', className)}
      {...props}
    />
  )
}

export function TableHead ({ className, ...props }: React.ComponentProps<'th'>) {
  return (
    <th
      data-slot='table-head'
      className={cn('lily-table-head-1 h-12 px-4 text-left align-middle text-xs font-medium tracking-[-0.3px] whitespace-nowrap text-(--text)/56 [&:has([role=checkbox])]:pr-0', className)}
      {...props}
    />
  )
}

export function TableCell ({ className, ...props }: React.ComponentProps<'td'>) {
  return (
    <td
      data-slot='table-cell'
      className={cn('lily-table-cell-1 px-4 py-3.5 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0', className)}
      {...props}
    />
  )
}

export function TableCaption ({ className, ...props }: React.ComponentProps<'caption'>) {
  return <caption data-slot='table-caption' className={cn('lily-table-caption-1 py-3.5 text-sm tracking-[-0.39px] text-(--text)/56', className)} {...props} />
}
