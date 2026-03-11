'use client'

import { Search, Filter, X, SlidersHorizontal } from 'lucide-react'
import { FilterOptions, CATEGORIES, Category } from '@/types/expense'
import { useState } from 'react'

interface ExpenseFiltersProps {
  filters: FilterOptions
  onFilterChange: (filters: FilterOptions) => void
  totalCount: number
  filteredCount: number
}

export function ExpenseFilters({
  filters,
  onFilterChange,
  totalCount,
  filteredCount,
}: ExpenseFiltersProps) {
  const [showAdvanced, setShowAdvanced] = useState(false)

  const update = (partial: Partial<FilterOptions>) => {
    onFilterChange({ ...filters, ...partial })
  }

  const hasActiveFilters =
    filters.search ||
    filters.category !== 'All' ||
    filters.dateFrom ||
    filters.dateTo

  const clearAll = () => {
    onFilterChange({
      ...filters,
      search: '',
      category: 'All',
      dateFrom: '',
      dateTo: '',
    })
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-4 space-y-3">
      {/* Search + Filter toggle row */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search expenses..."
            value={filters.search}
            onChange={(e) => update({ search: e.target.value })}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm bg-white hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors"
          />
          {filters.search && (
            <button
              onClick={() => update({ search: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Category quick filter */}
        <select
          value={filters.category}
          onChange={(e) => update({ category: e.target.value as Category | 'All' })}
          className="px-3 py-2 border border-gray-200 rounded-xl text-sm bg-white hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors"
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        {/* Advanced toggle */}
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className={`flex items-center gap-1.5 px-3 py-2 border rounded-xl text-sm font-medium transition-colors ${
            showAdvanced || filters.dateFrom || filters.dateTo
              ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
              : 'border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span className="hidden sm:inline">Filters</span>
        </button>
      </div>

      {/* Advanced filters */}
      {showAdvanced && (
        <div className="flex items-center gap-3 pt-1">
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-gray-500 whitespace-nowrap">From</label>
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => update({ dateFrom: e.target.value })}
              className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm bg-white hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-gray-500">To</label>
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => update({ dateTo: e.target.value })}
              className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm bg-white hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors"
            />
          </div>
        </div>
      )}

      {/* Results + sort + clear */}
      <div className="flex items-center justify-between pt-1 border-t border-gray-50">
        <p className="text-xs text-gray-500">
          Showing{' '}
          <span className="font-medium text-gray-700">{filteredCount}</span>
          {filteredCount !== totalCount && (
            <> of <span className="font-medium text-gray-700">{totalCount}</span></>
          )}{' '}
          expense{filteredCount !== 1 ? 's' : ''}
        </p>

        <div className="flex items-center gap-3">
          {/* Sort */}
          <div className="flex items-center gap-1.5">
            <label className="text-xs text-gray-500">Sort</label>
            <select
              value={`${filters.sortBy}-${filters.sortOrder}`}
              onChange={(e) => {
                const [sortBy, sortOrder] = e.target.value.split('-') as [
                  FilterOptions['sortBy'],
                  FilterOptions['sortOrder']
                ]
                update({ sortBy, sortOrder })
              }}
              className="text-xs py-1 px-2 border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="date-desc">Date (newest)</option>
              <option value="date-asc">Date (oldest)</option>
              <option value="amount-desc">Amount (high)</option>
              <option value="amount-asc">Amount (low)</option>
              <option value="category-asc">Category A-Z</option>
            </select>
          </div>

          {/* Clear filters */}
          {hasActiveFilters && (
            <button
              onClick={clearAll}
              className="text-xs font-medium text-red-500 hover:text-red-600 flex items-center gap-1"
            >
              <X className="w-3 h-3" />
              Clear
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
