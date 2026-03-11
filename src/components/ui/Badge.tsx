import { Category, CATEGORY_BG } from '@/types/expense'
import { clsx } from 'clsx'

interface BadgeProps {
  category: Category
  className?: string
}

export function CategoryBadge({ category, className }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        CATEGORY_BG[category],
        className
      )}
    >
      {category}
    </span>
  )
}
