'use client'

import { useState } from 'react'
import { Download, Loader2, CheckCircle2, ChevronRight } from 'lucide-react'
import { Expense } from '@/types/expense'
import { TEMPLATES, ExportTemplate } from '@/utils/exportTemplates'
import { formatCurrency } from '@/utils/currency'
import { exportToCSV } from '@/utils/export'
import { exportToJSON } from '@/utils/exportJSON'
import { exportToPDF } from '@/utils/exportPDF'
import { ExportRecord } from '@/lib/exportHistory'
import { clsx } from 'clsx'

interface TemplatesTabProps {
  expenses: Expense[]
  onExported: (data: Omit<ExportRecord, 'id' | 'timestamp'>) => void
}

export function TemplatesTab({ expenses, onExported }: TemplatesTabProps) {
  const [runningId, setRunningId] = useState<string | null>(null)
  const [doneId, setDoneId] = useState<string | null>(null)
  const [selectedFormat, setSelectedFormat] = useState<Record<string, 'csv' | 'json' | 'pdf'>>({})

  const getFormat = (t: ExportTemplate) => selectedFormat[t.id] ?? t.defaultFormat

  const handleExport = async (template: ExportTemplate) => {
    if (runningId) return
    setRunningId(template.id)
    setDoneId(null)
    const fmt = getFormat(template)
    const filtered = template.filter(expenses)
    const filename = `${template.id}-${new Date().toISOString().split('T')[0]}`

    await new Promise((r) => setTimeout(r, 800))

    if (fmt === 'csv') {
      const csv = template.buildCSV(filtered)
      const blob = new Blob([csv], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url; a.download = `${filename}.csv`
      document.body.appendChild(a); a.click()
      document.body.removeChild(a); URL.revokeObjectURL(url)
    } else if (fmt === 'json') {
      exportToJSON(filtered, filename)
    } else if (fmt === 'pdf') {
      await exportToPDF(filtered, filename)
    }

    onExported({
      templateId: template.id,
      templateName: template.name,
      format: fmt,
      recordCount: filtered.length,
      totalAmount: filtered.reduce((s, e) => s + e.amount, 0),
      destination: 'download',
      filename: `${filename}.${fmt}`,
      status: 'success',
      sizeKb: Math.round(filtered.length * 0.3),
    })

    setRunningId(null)
    setDoneId(template.id)
    setTimeout(() => setDoneId(null), 2500)
  }

  return (
    <div className="p-6 space-y-4">
      <div className="mb-2">
        <h2 className="text-base font-semibold text-gray-900">Export Templates</h2>
        <p className="text-sm text-gray-500 mt-0.5">
          Pre-configured exports for common use cases. Pick one and go.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {TEMPLATES.map((template) => {
          const fmt = getFormat(template)
          const filtered = template.filter(expenses)
          const total = filtered.reduce((s, e) => s + e.amount, 0)
          const isRunning = runningId === template.id
          const isDone = doneId === template.id

          return (
            <div
              key={template.id}
              className={clsx(
                'group rounded-2xl border-2 p-5 transition-all hover:shadow-md',
                template.accentBorder,
                template.accent
              )}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">{template.icon}</span>
                  <div>
                    <p className={clsx('text-sm font-semibold', template.accentText)}>
                      {template.name}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-0.5">
                      {template.tags.map((tag) => (
                        <span
                          key={tag}
                          className={clsx(
                            'text-[10px] font-medium px-1.5 py-0.5 rounded-full border',
                            template.accentBorder,
                            template.accentText,
                            'bg-white/60'
                          )}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-xs text-gray-600 mb-4 leading-relaxed">{template.description}</p>

              {/* Stats */}
              <div className="flex items-center gap-3 mb-4 text-xs text-gray-500">
                <span className="font-medium text-gray-700">{filtered.length} records</span>
                <span>·</span>
                <span className="font-medium text-gray-700">{formatCurrency(total)}</span>
              </div>

              {/* Format selector */}
              <div className="flex items-center gap-1 mb-3">
                {(['csv', 'json', 'pdf'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setSelectedFormat((prev) => ({ ...prev, [template.id]: f }))}
                    className={clsx(
                      'px-2.5 py-1 rounded-lg text-xs font-medium border transition-all',
                      fmt === f
                        ? clsx(template.accentText, 'border-current bg-white shadow-sm')
                        : 'border-transparent text-gray-400 hover:text-gray-600'
                    )}
                  >
                    {f.toUpperCase()}
                  </button>
                ))}
              </div>

              {/* Export button */}
              <button
                onClick={() => handleExport(template)}
                disabled={!!runningId || filtered.length === 0}
                className={clsx(
                  'w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold transition-all',
                  isDone
                    ? 'bg-emerald-500 text-white'
                    : filtered.length === 0
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-white border border-current shadow-sm hover:shadow-md text-inherit',
                  template.accentText
                )}
              >
                {isDone ? (
                  <><CheckCircle2 className="w-3.5 h-3.5 text-white" /><span className="text-white">Exported!</span></>
                ) : isRunning ? (
                  <><Loader2 className="w-3.5 h-3.5 animate-spin" />Generating…</>
                ) : (
                  <><Download className="w-3.5 h-3.5" />Export as {fmt.toUpperCase()}</>
                )}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
