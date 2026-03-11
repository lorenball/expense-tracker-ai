'use client'

import { useState, useMemo, useEffect } from 'react'
import {
  X,
  Download,
  Loader2,
  CalendarDays,
  SlidersHorizontal,
  Eye,
  FileDown,
  CheckCircle2,
} from 'lucide-react'
import { Expense, Category, CATEGORIES } from '@/types/expense'
import { formatCurrency } from '@/utils/currency'
import { getTodayString } from '@/utils/date'
import { exportToCSV } from '@/utils/export'
import { exportToJSON } from '@/utils/exportJSON'
import { exportToPDF } from '@/utils/exportPDF'
import { FormatSelector, ExportFormat } from './FormatSelector'
import { CategorySelector } from './CategorySelector'
import { ExportPreview } from './ExportPreview'

interface ExportDrawerProps {
  isOpen: boolean
  onClose: () => void
  expenses: Expense[]
  onSuccess: (message: string) => void
}

type Step = 'configure' | 'preview'

const SECTION = 'text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2'

export function ExportDrawer({ isOpen, onClose, expenses, onSuccess }: ExportDrawerProps) {
  const [format, setFormat] = useState<ExportFormat>('csv')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [selectedCategories, setSelectedCategories] = useState<Set<Category>>(
    new Set(CATEGORIES)
  )
  const [filename, setFilename] = useState(`expenses-${getTodayString()}`)
  const [step, setStep] = useState<Step>('configure')
  const [isExporting, setIsExporting] = useState(false)
  const [exported, setExported] = useState(false)

  // Reset state when drawer opens
  useEffect(() => {
    if (isOpen) {
      setStep('configure')
      setIsExporting(false)
      setExported(false)
      setFilename(`expenses-${getTodayString()}`)
    }
  }, [isOpen])

  // Derived: filtered expenses
  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      if (dateFrom && e.date < dateFrom) return false
      if (dateTo && e.date > dateTo) return false
      if (!selectedCategories.has(e.category)) return false
      return true
    })
  }, [expenses, dateFrom, dateTo, selectedCategories])

  const total = useMemo(
    () => filteredExpenses.reduce((s, e) => s + e.amount, 0),
    [filteredExpenses]
  )

  const toggleCategory = (cat: Category) => {
    setSelectedCategories((prev) => {
      const next = new Set(prev)
      if (next.has(cat)) next.delete(cat)
      else next.add(cat)
      return next
    })
  }

  const toggleAllCategories = () => {
    if (selectedCategories.size === CATEGORIES.length) {
      setSelectedCategories(new Set())
    } else {
      setSelectedCategories(new Set(CATEGORIES))
    }
  }

  const handleExport = async () => {
    if (filteredExpenses.length === 0 || isExporting) return
    setIsExporting(true)
    // Brief artificial delay so the loading state is visible
    await new Promise((r) => setTimeout(r, 700))
    try {
      if (format === 'csv') exportToCSV(filteredExpenses, filename)
      else if (format === 'json') exportToJSON(filteredExpenses, filename)
      else if (format === 'pdf') await exportToPDF(filteredExpenses, filename)
      setExported(true)
      onSuccess(
        `Exported ${filteredExpenses.length} record${filteredExpenses.length !== 1 ? 's' : ''} as ${format.toUpperCase()}`
      )
      setTimeout(onClose, 1200)
    } catch (err) {
      console.error('Export failed', err)
    } finally {
      setIsExporting(false)
    }
  }

  const fileExt = format === 'csv' ? '.csv' : format === 'json' ? '.json' : '.pdf'
  const canExport = filteredExpenses.length > 0 && !isExporting

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 z-50 h-full w-full max-w-[480px] bg-white shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <FileDown className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">Export Data</h2>
              <p className="text-xs text-gray-400">
                {expenses.length} total record{expenses.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step tabs */}
        <div className="flex border-b border-gray-100 shrink-0">
          {(['configure', 'preview'] as Step[]).map((s) => (
            <button
              key={s}
              onClick={() => setStep(s)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-sm font-medium border-b-2 transition-colors ${
                step === s
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              {s === 'configure' ? (
                <><SlidersHorizontal className="w-3.5 h-3.5" /> Configure</>
              ) : (
                <><Eye className="w-3.5 h-3.5" /> Preview ({filteredExpenses.length})</>
              )}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          {step === 'configure' ? (
            <div className="px-6 py-5 space-y-6">
              {/* Format */}
              <section>
                <p className={SECTION}>Export format</p>
                <FormatSelector value={format} onChange={setFormat} />
              </section>

              {/* Date range */}
              <section>
                <p className={SECTION}>Date range</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">From</label>
                    <div className="relative">
                      <CalendarDays className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                      <input
                        type="date"
                        value={dateFrom}
                        onChange={(e) => setDateFrom(e.target.value)}
                        className="w-full pl-8 pr-3 py-2 border border-gray-200 rounded-lg text-sm bg-white hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">To</label>
                    <div className="relative">
                      <CalendarDays className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                      <input
                        type="date"
                        value={dateTo}
                        onChange={(e) => setDateTo(e.target.value)}
                        className="w-full pl-8 pr-3 py-2 border border-gray-200 rounded-lg text-sm bg-white hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>
                {(dateFrom || dateTo) && (
                  <button
                    onClick={() => { setDateFrom(''); setDateTo('') }}
                    className="mt-1.5 text-xs text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    Clear dates
                  </button>
                )}
              </section>

              {/* Categories */}
              <section>
                <p className={SECTION}>Categories</p>
                <CategorySelector
                  selected={selectedCategories}
                  onToggle={toggleCategory}
                  onToggleAll={toggleAllCategories}
                />
              </section>

              {/* Filename */}
              <section>
                <p className={SECTION}>Filename</p>
                <div className="flex items-center gap-0">
                  <input
                    type="text"
                    value={filename}
                    onChange={(e) =>
                      setFilename(e.target.value.replace(/[^a-zA-Z0-9_\-]/g, '-'))
                    }
                    placeholder="expenses"
                    className="flex-1 px-3 py-2 border border-gray-200 rounded-l-lg text-sm bg-white hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                  <span className="px-3 py-2 border border-l-0 border-gray-200 rounded-r-lg bg-gray-50 text-sm text-gray-500 font-mono">
                    {fileExt}
                  </span>
                </div>
                <p className="mt-1 text-xs text-gray-400">
                  File: <span className="font-mono">{filename || 'expenses'}{fileExt}</span>
                </p>
              </section>
            </div>
          ) : (
            <div className="px-6 py-5">
              <ExportPreview expenses={filteredExpenses} format={format} />
            </div>
          )}
        </div>

        {/* Footer: summary + export button */}
        <div className="shrink-0 border-t border-gray-100 bg-gray-50/80 px-6 py-4 space-y-3">
          {/* Summary strip */}
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                  filteredExpenses.length > 0
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'bg-gray-100 text-gray-400'
                }`}
              >
                {filteredExpenses.length}
              </span>
              <span className="text-gray-600">
                record{filteredExpenses.length !== 1 ? 's' : ''} selected
              </span>
            </div>
            {filteredExpenses.length > 0 && (
              <span className="font-semibold text-gray-900">{formatCurrency(total)}</span>
            )}
          </div>

          {/* Export button */}
          <button
            onClick={handleExport}
            disabled={!canExport}
            className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              exported
                ? 'bg-emerald-500 text-white'
                : canExport
                ? 'bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white shadow-sm'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }`}
          >
            {exported ? (
              <><CheckCircle2 className="w-4 h-4" /> Exported!</>
            ) : isExporting ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Generating {format.toUpperCase()}…</>
            ) : (
              <><Download className="w-4 h-4" /> Export {filteredExpenses.length > 0 ? `${filteredExpenses.length} records` : ''} as {format.toUpperCase()}</>
            )}
          </button>
        </div>
      </div>
    </>
  )
}
