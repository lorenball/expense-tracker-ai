'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Expense } from '@/types/expense'
import { CategoryBadge } from '@/components/ui/Badge'
import { formatCurrency } from '@/utils/currency'
import { formatDate } from '@/utils/date'

interface RecentExpensesProps {
  expenses: Expense[]
}

export function RecentExpenses({ expenses }: RecentExpensesProps) {
  const recent = expenses.slice(0, 6)

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-semibold text-gray-900">Recent Transactions</h3>
          <p className="text-sm text-gray-500 mt-0.5">Your latest expenses</p>
        </div>
        <Link
          href="/expenses"
          className="flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
        >
          View all
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {recent.length === 0 ? (
        <div className="py-10 text-center text-gray-400 text-sm">
          No expenses yet. Start by adding one!
        </div>
      ) : (
        <div className="divide-y divide-gray-50">
          {recent.map((expense) => (
            <div
              key={expense.id}
              className="flex items-center justify-between py-3 group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {expense.description}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">{formatDate(expense.date)}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 ml-4 shrink-0">
                <CategoryBadge category={expense.category} />
                <span className="text-sm font-semibold text-gray-900">
                  {formatCurrency(expense.amount)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
