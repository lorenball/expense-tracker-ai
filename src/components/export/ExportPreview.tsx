'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp, Eye } from 'lucide-react'
import { Expense } from '@/types/expense'
import { CategoryBadge } from '@/components/ui/Badge'
import { formatCurrency } from '@/utils/currency'
import { formatDateShort } from '@/utils/date'
import { ExportFormat } from './FormatSelector'

const PREVIEW_LIMIT = 6

interface ExportPreviewProps {
  expenses: Expense[]
  format: ExportFormat
}

export function ExportPreview({ expenses, format }: ExportPreviewProps) {
  const [expanded, setExpanded] = useState(false)

  const displayed = expanded ? expenses : expenses.slice(0, PREVIEW_LIMIT)
  const overflow = expenses.length - PREVIEW_LIMIT

  if (expenses.length === 0) {
    return (
      <div className="rounded-xl border-2 border-dashed border-gray-200 py-8 text-center">
        <Eye className="w-6 h-6 text-gray-300 mx-auto mb-2" />
        <p className="text-sm text-gray-400">No records match your filters</p>
      </div>
    )
  }

  // JSON preview mode
  if (format === 'json') {
    const sample = expenses.slice(0, 2)
    const preview = {
      totalRecords: expenses.length,
      expenses: sample.map((e) => ({
        date: e.date,
        category: e.category,
        amount: e.amount,
        description: e.description,
      })),
      '...': `${expenses.length - sample.length} more records`,
    }
    return (
      <div className="rounded-xl border border-gray-200 bg-gray-900 overflow-hidden">
        <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-700">
          <div className="flex gap-1">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
            <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
          </div>
          <span className="text-xs text-gray-400 ml-1">preview.json</span>
        </div>
        <pre className="p-3 text-xs text-emerald-400 overflow-x-auto leading-relaxed">
          {JSON.stringify(preview, null, 2)}
        </pre>
      </div>
    )
  }

  // CSV / PDF table preview
  return (
    <div className="rounded-xl border border-gray-200 overflow-hidden">
      <table className="w-full text-xs">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="px-3 py-2 text-left font-semibold text-gray-500 uppercase tracking-wide">Date</th>
            <th className="px-3 py-2 text-left font-semibold text-gray-500 uppercase tracking-wide">Category</th>
            <th className="px-3 py-2 text-right font-semibold text-gray-500 uppercase tracking-wide">Amount</th>
            <th className="px-3 py-2 text-left font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Description</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {displayed.map((e) => (
            <tr key={e.id} className="hover:bg-gray-50/50">
              <td className="px-3 py-2 text-gray-600 whitespace-nowrap">{formatDateShort(e.date)}</td>
              <td className="px-3 py-2">
                <CategoryBadge category={e.category} />
              </td>
              <td className="px-3 py-2 text-right font-medium text-gray-900 whitespace-nowrap">
                {formatCurrency(e.amount)}
              </td>
              <td className="px-3 py-2 text-gray-500 truncate max-w-[120px] hidden sm:table-cell">
                {e.description}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {overflow > 0 && (
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-indigo-600 hover:bg-indigo-50 border-t border-gray-100 transition-colors"
        >
          {expanded ? (
            <><ChevronUp className="w-3.5 h-3.5" /> Show less</>
          ) : (
            <><ChevronDown className="w-3.5 h-3.5" /> +{overflow} more records</>
          )}
        </button>
      )}
    </div>
  )
}
