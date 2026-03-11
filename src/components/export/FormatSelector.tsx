'use client'

import { Table2, Braces, FileText, Check } from 'lucide-react'
import { clsx } from 'clsx'

export type ExportFormat = 'csv' | 'json' | 'pdf'

const FORMATS: {
  id: ExportFormat
  label: string
  description: string
  icon: React.ElementType
  color: string
  selectedBg: string
  selectedBorder: string
  selectedText: string
}[] = [
  {
    id: 'csv',
    label: 'CSV',
    description: 'Excel & spreadsheets',
    icon: Table2,
    color: 'text-emerald-600',
    selectedBg: 'bg-emerald-50',
    selectedBorder: 'border-emerald-400',
    selectedText: 'text-emerald-700',
  },
  {
    id: 'json',
    label: 'JSON',
    description: 'APIs & developers',
    icon: Braces,
    color: 'text-amber-600',
    selectedBg: 'bg-amber-50',
    selectedBorder: 'border-amber-400',
    selectedText: 'text-amber-700',
  },
  {
    id: 'pdf',
    label: 'PDF',
    description: 'Print & share',
    icon: FileText,
    color: 'text-rose-600',
    selectedBg: 'bg-rose-50',
    selectedBorder: 'border-rose-400',
    selectedText: 'text-rose-700',
  },
]

interface FormatSelectorProps {
  value: ExportFormat
  onChange: (format: ExportFormat) => void
}

export function FormatSelector({ value, onChange }: FormatSelectorProps) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {FORMATS.map((fmt) => {
        const isSelected = value === fmt.id
        return (
          <button
            key={fmt.id}
            type="button"
            onClick={() => onChange(fmt.id)}
            className={clsx(
              'relative flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all',
              isSelected
                ? `${fmt.selectedBg} ${fmt.selectedBorder}`
                : 'bg-white border-gray-200 hover:border-gray-300 hover:bg-gray-50'
            )}
          >
            {isSelected && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-indigo-600 flex items-center justify-center">
                <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
              </span>
            )}
            <fmt.icon
              className={clsx(
                'w-5 h-5',
                isSelected ? fmt.color : 'text-gray-400'
              )}
            />
            <div className="text-center">
              <p
                className={clsx(
                  'text-xs font-bold',
                  isSelected ? fmt.selectedText : 'text-gray-700'
                )}
              >
                {fmt.label}
              </p>
              <p className="text-[10px] text-gray-400 leading-tight">{fmt.description}</p>
            </div>
          </button>
        )
      })}
    </div>
  )
}
