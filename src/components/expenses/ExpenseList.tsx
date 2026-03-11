'use client'

import { useState } from 'react'
import { Pencil, Trash2, ChevronDown, ChevronUp, Receipt } from 'lucide-react'
import { Expense } from '@/types/expense'
import { CategoryBadge } from '@/components/ui/Badge'
import { formatCurrency } from '@/utils/currency'
import { formatDate } from '@/utils/date'

interface ExpenseListProps {
  expenses: Expense[]
  onEdit: (expense: Expense) => void
  onDelete: (id: string) => void
}

interface ExpenseRowProps {
  expense: Expense
  onEdit: (expense: Expense) => void
  onDelete: (id: string) => void
}

function ExpenseRow({ expense, onEdit, onDelete }: ExpenseRowProps) {
  const [confirmDelete, setConfirmDelete] = useState(false)

  const handleDelete = () => {
    if (confirmDelete) {
      onDelete(expense.id)
    } else {
      setConfirmDelete(true)
      setTimeout(() => setConfirmDelete(false), 3000)
    }
  }

  return (
    <div className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50/70 transition-colors group">
      {/* Date */}
      <div className="w-24 shrink-0">
        <p className="text-sm text-gray-600">{formatDate(expense.date)}</p>
      </div>

      {/* Description */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 truncate">{expense.description}</p>
      </div>

      {/* Category */}
      <div className="hidden sm:flex w-32 shrink-0">
        <CategoryBadge category={expense.category} />
      </div>

      {/* Amount */}
      <div className="w-24 shrink-0 text-right">
        <span className="text-sm font-semibold text-gray-900">
          {formatCurrency(expense.amount)}
        </span>
      </div>

      {/* Actions */}
      <div className="w-20 shrink-0 flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onEdit(expense)}
          className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
          title="Edit expense"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={handleDelete}
          className={`p-1.5 rounded-lg transition-colors ${
            confirmDelete
              ? 'text-white bg-red-500 hover:bg-red-600'
              : 'text-gray-400 hover:text-red-500 hover:bg-red-50'
          }`}
          title={confirmDelete ? 'Click again to confirm' : 'Delete expense'}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}

export function ExpenseList({ expenses, onEdit, onDelete }: ExpenseListProps) {
  const INITIAL_COUNT = 15
  const [showAll, setShowAll] = useState(false)

  const displayed = showAll ? expenses : expenses.slice(0, INITIAL_COUNT)
  const hasMore = expenses.length > INITIAL_COUNT

  if (expenses.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 shadow-card">
        <div className="py-20 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
            <Receipt className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-600 font-medium">No expenses found</p>
          <p className="text-sm text-gray-400 mt-1">
            Try adjusting your filters or add a new expense
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
      {/* Table header */}
      <div className="flex items-center gap-4 px-5 py-3 bg-gray-50/80 border-b border-gray-100">
        <div className="w-24 shrink-0">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Date</span>
        </div>
        <div className="flex-1">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Description</span>
        </div>
        <div className="hidden sm:block w-32 shrink-0">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Category</span>
        </div>
        <div className="w-24 shrink-0 text-right">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Amount</span>
        </div>
        <div className="w-20 shrink-0" />
      </div>

      {/* Rows */}
      <div className="divide-y divide-gray-50">
        {displayed.map((expense) => (
          <ExpenseRow
            key={expense.id}
            expense={expense}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>

      {/* Show more / less */}
      {hasMore && (
        <div className="border-t border-gray-100 px-5 py-3">
          <button
            onClick={() => setShowAll(!showAll)}
            className="flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
          >
            {showAll ? (
              <>
                <ChevronUp className="w-4 h-4" />
                Show less
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" />
                Show {expenses.length - INITIAL_COUNT} more
              </>
            )}
          </button>
        </div>
      )}
    </div>
  )
}
