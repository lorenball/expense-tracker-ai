'use client'

import { useEffect } from 'react'
import {
  X,
  LayoutTemplate,
  Plug,
  Clock,
  History,
  Share2,
  Cloud,
  Wifi,
} from 'lucide-react'
import { Expense } from '@/types/expense'
import { useExportHub, IntegrationId } from '@/hooks/useExportHub'
import { TemplatesTab } from './TemplatesTab'
import { IntegrationsTab } from './IntegrationsTab'
import { ScheduleTab } from './ScheduleTab'
import { HistoryTab } from './HistoryTab'
import { ShareTab } from './ShareTab'
import { ExportRecord } from '@/lib/exportHistory'
import { getTemplate } from '@/utils/exportTemplates'
import { exportToJSON } from '@/utils/exportJSON'
import { clsx } from 'clsx'

type HubTab = 'templates' | 'integrations' | 'schedule' | 'history' | 'share'

const TABS: { id: HubTab; label: string; icon: React.ElementType }[] = [
  { id: 'templates', label: 'Templates', icon: LayoutTemplate },
  { id: 'integrations', label: 'Integrations', icon: Plug },
  { id: 'schedule', label: 'Schedule', icon: Clock },
  { id: 'history', label: 'History', icon: History },
  { id: 'share', label: 'Share', icon: Share2 },
]

interface ExportHubProps {
  isOpen: boolean
  onClose: () => void
  expenses: Expense[]
  activeTab?: HubTab
  onTabChange?: (tab: HubTab) => void
}

export function ExportHub({
  isOpen,
  onClose,
  expenses,
  activeTab = 'templates',
  onTabChange,
}: ExportHubProps) {
  const {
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
  } = useExportHub()

  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && isOpen) onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  const handleRerun = async (record: ExportRecord) => {
    const template = getTemplate(record.templateId)
    if (!template) return
    const filtered = template.filter(expenses)
    const filename = `${record.templateId}-rerun-${new Date().toISOString().split('T')[0]}`
    if (record.format === 'json') exportToJSON(filtered, filename)
    // re-record
    const { id: _id, timestamp: _ts, ...rest } = record
    recordExport({ ...rest, filename })
  }

  if (!isOpen) return null

  const setTab = (tab: HubTab) => onTabChange?.(tab)

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white">
      {/* Top bar */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-gray-100 bg-white shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Cloud className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-900">Export Hub</span>
          </div>

          {/* Connection status */}
          <div className={clsx(
            'flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium',
            connectedCount > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'
          )}>
            <Wifi className="w-3 h-3" />
            {connectedCount > 0 ? `${connectedCount} connected` : 'No integrations'}
          </div>

          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700">
            {expenses.length} records · {history.length} exports logged
          </div>
        </div>

        <button
          onClick={onClose}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
        >
          <X className="w-4 h-4" />
          <span className="hidden sm:inline">Close</span>
          <kbd className="hidden sm:inline text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded border border-gray-200 font-mono">ESC</kbd>
        </button>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-52 shrink-0 border-r border-gray-100 bg-slate-900 flex flex-col">
          <nav className="flex-1 p-3 space-y-0.5">
            <p className="px-3 pt-3 pb-2 text-[10px] font-semibold text-slate-500 uppercase tracking-widest">
              Export
            </p>
            {TABS.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id
              const badge =
                id === 'history' && history.length > 0 ? history.length :
                id === 'schedule' && schedules.length > 0 ? schedules.length :
                id === 'integrations' && connectedCount > 0 ? connectedCount :
                null
              return (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={clsx(
                    'w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-all',
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    {label}
                  </span>
                  {badge !== null && (
                    <span className={clsx(
                      'text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center',
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-700 text-slate-300'
                    )}>
                      {badge}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>

          {/* Integration status in sidebar */}
          <div className="p-3 border-t border-slate-800">
            <p className="px-3 pb-2 text-[10px] font-semibold text-slate-500 uppercase tracking-widest">
              Connections
            </p>
            <div className="space-y-1 px-3">
              {integrations.slice(0, 4).map((i) => (
                <div key={i.id} className="flex items-center gap-2">
                  <span
                    className={clsx(
                      'w-1.5 h-1.5 rounded-full',
                      i.status === 'connected' ? 'bg-emerald-500' :
                      i.status === 'connecting' ? 'bg-amber-400 animate-pulse' : 'bg-slate-600'
                    )}
                  />
                  <span className="text-xs text-slate-400 truncate">{i.name}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto bg-gray-50/30">
          {activeTab === 'templates' && (
            <TemplatesTab expenses={expenses} onExported={recordExport} />
          )}
          {activeTab === 'integrations' && (
            <IntegrationsTab integrations={integrations} onConnect={connectIntegration as (id: IntegrationId) => Promise<void>} />
          )}
          {activeTab === 'schedule' && (
            <ScheduleTab
              schedules={schedules}
              onAdd={addSchedule}
              onToggle={toggleSchedule}
              onDelete={removeSchedule}
            />
          )}
          {activeTab === 'history' && (
            <HistoryTab history={history} onClear={wipeHistory} onRerun={handleRerun} />
          )}
          {activeTab === 'share' && (
            <ShareTab expenses={expenses} />
          )}
        </main>
      </div>
    </div>
  )
}
