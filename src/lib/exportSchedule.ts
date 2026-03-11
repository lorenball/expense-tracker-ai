import { generateId } from './storage'

export type ScheduleFrequency = 'daily' | 'weekly' | 'monthly'

export interface ExportScheduleConfig {
  id: string
  enabled: boolean
  frequency: ScheduleFrequency
  dayOfWeek?: number   // 0=Sun … 6=Sat (weekly)
  dayOfMonth?: number  // 1-28 (monthly)
  time: string         // "HH:MM"
  format: 'csv' | 'json' | 'pdf'
  templateId: string
  templateName: string
  destination: string
  email?: string
  createdAt: string
  lastRunAt?: string
}

const KEY = 'expense-tracker-export-schedules'

export function getSchedules(): ExportScheduleConfig[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

export function saveSchedule(config: Omit<ExportScheduleConfig, 'id' | 'createdAt'>): ExportScheduleConfig {
  const full: ExportScheduleConfig = {
    ...config,
    id: generateId(),
    createdAt: new Date().toISOString(),
  }
  const all = [full, ...getSchedules()]
  localStorage.setItem(KEY, JSON.stringify(all))
  return full
}

export function updateSchedule(id: string, updates: Partial<ExportScheduleConfig>): void {
  const all = getSchedules().map((s) => (s.id === id ? { ...s, ...updates } : s))
  localStorage.setItem(KEY, JSON.stringify(all))
}

export function deleteSchedule(id: string): void {
  const all = getSchedules().filter((s) => s.id !== id)
  localStorage.setItem(KEY, JSON.stringify(all))
}

export function getNextRunLabel(config: ExportScheduleConfig): string {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const time = config.time || '09:00'
  if (config.frequency === 'daily') return `Every day at ${time}`
  if (config.frequency === 'weekly') {
    const day = days[config.dayOfWeek ?? 1]
    return `Every ${day} at ${time}`
  }
  return `Monthly on the ${config.dayOfMonth ?? 1}${ordinal(config.dayOfMonth ?? 1)} at ${time}`
}

function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return s[(v - 20) % 10] ?? s[v] ?? s[0]
}
