'use client'

import { useState } from 'react'
import { RefreshCw, Trash2, FileText, Braces, Table2, Clock, CheckCircle2, AlertCircle } from 'lucide-react'
import { ExportRecord } from '@/lib/exportHistory'
import { formatCurrency } from '@/utils/currency'
import { clsx } from 'clsx'

interface HistoryTabProps {
  history: ExportRecord[]
  onClear: () => void
  onRerun: (record: ExportRecord) => void
}

const FORMAT_ICONS = {
  csv: Table2,
  json: Braces,
  pdf: FileText,
}

const FORMAT_COLORS = {
  csv: 'text-emerald-600 bg-emerald-50',
  json: 'text-amber-600 bg-amber-50',
  pdf: 'text-rose-600 bg-rose-50',
}

const DEST_LABELS: Record<string, string> = {
  download: 'Downloaded',
  email: 'Emailed',
  'google-sheets': 'Sent to Sheets',
  dropbox: 'Saved to Dropbox',
  onedrive: 'Saved to OneDrive',
  notion: 'Pushed to Notion',
}

function formatRelativeTime(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime()
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  return `${days}d ago`
}

export function HistoryTab({ history, onClear, onRerun }: HistoryTabProps) {
  const [filter, setFilter] = useState<'all' | 'csv' | 'json' | 'pdf'>('all')

  const filtered = filter === 'all' ? history : history.filter((r) => r.format === filter)

  if (history.length === 0) {
    return (
      <div className="p-6">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-gray-900">Export History</h2>
          <p className="text-sm text-gray-500 mt-0.5">Every export you run is recorded here.</p>
        </div>
        <div className="rounded-xl border-2 border-dashed border-gray-200 py-16 text-center">
          <Clock className="w-8 h-8 text-gray-300 mx-auto mb-3" />
          <p className="text-sm font-medium text-gray-500">No exports yet</p>
          <p className="text-xs text-gray-400 mt-1">
            Run an export from Templates and it will appear here
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Export History</h2>
          <p className="text-sm text-gray-500 mt-0.5">{history.length} export{history.length !== 1 ? 's' : ''} recorded</p>
        </div>
        <button
          onClick={onClear}
          className="flex items-center gap-1.5 text-xs font-medium text-red-500 hover:text-red-600 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear history
        </button>
      </div>

      {/* Format filter pills */}
      <div className="flex gap-2">
        {(['all', 'csv', 'json', 'pdf'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={clsx(
              'px-3 py-1 rounded-full text-xs font-medium transition-all',
              filter === f
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            )}
          >
            {f === 'all' ? 'All' : f.toUpperCase()}
          </button>
        ))}
      </div>

      {/* History list */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">No {filter.toUpperCase()} exports</p>
        ) : (
          filtered.map((record) => {
            const FmtIcon = FORMAT_ICONS[record.format]
            const fmtColor = FORMAT_COLORS[record.format]
            return (
              <div
                key={record.id}
                className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-gray-200 hover:bg-gray-50/50 transition-all group"
              >
                {/* Format icon */}
                <div className={clsx('w-9 h-9 rounded-xl flex items-center justify-center shrink-0', fmtColor)}>
                  <FmtIcon className="w-4 h-4" />
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-gray-900 truncate">{record.templateName}</p>
                    {record.status === 'success'
                      ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      : <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-gray-400">{formatRelativeTime(record.timestamp)}</span>
                    <span className="text-gray-300">·</span>
                    <span className="text-xs text-gray-400">{record.recordCount} records</span>
                    <span className="text-gray-300">·</span>
                    <span className="text-xs text-gray-400">{formatCurrency(record.totalAmount)}</span>
                    <span className="text-gray-300">·</span>
                    <span className="text-xs text-gray-400">{DEST_LABELS[record.destination] ?? record.destination}</span>
                  </div>
                </div>

                {/* Re-run button */}
                <button
                  onClick={() => onRerun(record)}
                  className="opacity-0 group-hover:opacity-100 flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 transition-all"
                >
                  <RefreshCw className="w-3 h-3" />
                  Re-run
                </button>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
