import { generateId } from './storage'

export type ExportDestination = 'download' | 'email' | 'google-sheets' | 'dropbox' | 'onedrive' | 'notion'
export type ExportStatus = 'success' | 'processing' | 'failed'

export interface ExportRecord {
  id: string
  timestamp: string
  templateId: string
  templateName: string
  format: 'csv' | 'json' | 'pdf'
  recordCount: number
  totalAmount: number
  destination: ExportDestination
  filename: string
  status: ExportStatus
  sizeKb?: number
}

const KEY = 'expense-tracker-export-history'

export function getExportHistory(): ExportRecord[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

export function addExportRecord(record: Omit<ExportRecord, 'id' | 'timestamp'>): ExportRecord {
  const full: ExportRecord = {
    ...record,
    id: generateId(),
    timestamp: new Date().toISOString(),
  }
  const history = [full, ...getExportHistory()].slice(0, 50) // keep last 50
  localStorage.setItem(KEY, JSON.stringify(history))
  return full
}

export function clearExportHistory(): void {
  localStorage.removeItem(KEY)
}
