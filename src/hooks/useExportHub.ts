'use client'

import { useState, useEffect, useCallback } from 'react'
import { ExportRecord, getExportHistory, addExportRecord, clearExportHistory } from '@/lib/exportHistory'
import {
  ExportScheduleConfig,
  getSchedules,
  saveSchedule,
  updateSchedule,
  deleteSchedule,
} from '@/lib/exportSchedule'

export type IntegrationId = 'google-sheets' | 'dropbox' | 'onedrive' | 'notion' | 'slack' | 'airtable'
export type IntegrationStatus = 'connected' | 'connecting' | 'disconnected'

export interface Integration {
  id: IntegrationId
  name: string
  description: string
  icon: string
  color: string
  status: IntegrationStatus
}

const INTEGRATIONS_KEY = 'expense-tracker-integrations'

function loadIntegrationStatuses(): Record<IntegrationId, IntegrationStatus> {
  if (typeof window === 'undefined') return {} as any
  try {
    return JSON.parse(localStorage.getItem(INTEGRATIONS_KEY) ?? '{}')
  } catch {
    return {} as any
  }
}

function saveIntegrationStatuses(statuses: Record<IntegrationId, IntegrationStatus>): void {
  localStorage.setItem(INTEGRATIONS_KEY, JSON.stringify(statuses))
}

const BASE_INTEGRATIONS: Omit<Integration, 'status'>[] = [
  { id: 'google-sheets', name: 'Google Sheets', description: 'Sync to a spreadsheet automatically', icon: '📊', color: 'bg-green-100 text-green-700' },
  { id: 'dropbox', name: 'Dropbox', description: 'Save exports to your Dropbox', icon: '📦', color: 'bg-blue-100 text-blue-700' },
  { id: 'onedrive', name: 'OneDrive', description: 'Back up to Microsoft OneDrive', icon: '☁️', color: 'bg-sky-100 text-sky-700' },
  { id: 'notion', name: 'Notion', description: 'Push data to a Notion database', icon: '🗒', color: 'bg-gray-100 text-gray-700' },
  { id: 'slack', name: 'Slack', description: 'Send weekly summaries to a channel', icon: '💬', color: 'bg-purple-100 text-purple-700' },
  { id: 'airtable', name: 'Airtable', description: 'Sync to an Airtable base', icon: '🟡', color: 'bg-yellow-100 text-yellow-700' },
]

export function useExportHub() {
  const [history, setHistory] = useState<ExportRecord[]>([])
  const [schedules, setSchedules] = useState<ExportScheduleConfig[]>([])
  const [integrationStatuses, setIntegrationStatuses] = useState<Record<IntegrationId, IntegrationStatus>>({} as any)
  const [connectingId, setConnectingId] = useState<IntegrationId | null>(null)

  useEffect(() => {
    setHistory(getExportHistory())
    setSchedules(getSchedules())
    setIntegrationStatuses(loadIntegrationStatuses())
  }, [])

  const integrations: Integration[] = BASE_INTEGRATIONS.map((b) => ({
    ...b,
    status: connectingId === b.id ? 'connecting' : (integrationStatuses[b.id] ?? 'disconnected'),
  }))

  const connectIntegration = useCallback(async (id: IntegrationId) => {
    const current = integrationStatuses[id] ?? 'disconnected'
    if (current === 'connected') {
      // Disconnect
      const next = { ...integrationStatuses, [id]: 'disconnected' as IntegrationStatus }
      setIntegrationStatuses(next)
      saveIntegrationStatuses(next)
      return
    }
    // Simulate OAuth flow
    setConnectingId(id)
    await new Promise((r) => setTimeout(r, 2000))
    setConnectingId(null)
    const next = { ...integrationStatuses, [id]: 'connected' as IntegrationStatus }
    setIntegrationStatuses(next)
    saveIntegrationStatuses(next)
  }, [integrationStatuses])

  const recordExport = useCallback((data: Omit<ExportRecord, 'id' | 'timestamp'>) => {
    const record = addExportRecord(data)
    setHistory((prev) => [record, ...prev])
    return record
  }, [])

  const addSchedule = useCallback((config: Omit<ExportScheduleConfig, 'id' | 'createdAt'>) => {
    const s = saveSchedule(config)
    setSchedules((prev) => [s, ...prev])
    return s
  }, [])

  const toggleSchedule = useCallback((id: string, enabled: boolean) => {
    updateSchedule(id, { enabled })
    setSchedules((prev) => prev.map((s) => (s.id === id ? { ...s, enabled } : s)))
  }, [])

  const removeSchedule = useCallback((id: string) => {
    deleteSchedule(id)
    setSchedules((prev) => prev.filter((s) => s.id !== id))
  }, [])

  const wipeHistory = useCallback(() => {
    clearExportHistory()
    setHistory([])
  }, [])

  const connectedCount = integrations.filter((i) => i.status === 'connected').length

  return {
    history,
    schedules,
    integrations,
    connectedCount,
    connectIntegration,
    recordExport,
    addSchedule,
    toggleSchedule,
    removeSchedule,
    wipeHistory,
  }
}
