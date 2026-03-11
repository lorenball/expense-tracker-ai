'use client'

import { Category, CATEGORIES, CATEGORY_COLORS } from '@/types/expense'
import { clsx } from 'clsx'

interface CategorySelectorProps {
  selected: Set<Category>
  onToggle: (cat: Category) => void
  onToggleAll: () => void
}

export function CategorySelector({ selected, onToggle, onToggleAll }: CategorySelectorProps) {
  const allSelected = selected.size === CATEGORIES.length
  const noneSelected = selected.size === 0

  return (
    <div className="space-y-2">
      {/* Select all / none */}
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500">
          {selected.size} of {CATEGORIES.length} selected
        </span>
        <button
          type="button"
          onClick={onToggleAll}
          className="text-xs font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
        >
          {allSelected ? 'Deselect all' : 'Select all'}
        </button>
      </div>

      {/* Category chips */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const isSelected = selected.has(cat)
          const color = CATEGORY_COLORS[cat]
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onToggle(cat)}
              className={clsx(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border-2 transition-all',
                isSelected
                  ? 'border-transparent text-white shadow-sm'
                  : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'
              )}
              style={isSelected ? { backgroundColor: color, borderColor: color } : {}}
            >
              <span
                className={clsx(
                  'w-1.5 h-1.5 rounded-full',
                  !isSelected && 'opacity-50'
                )}
                style={{ backgroundColor: isSelected ? 'rgba(255,255,255,0.7)' : color }}
              />
              {cat}
            </button>
          )
        })}
      </div>
    </div>
  )
}
