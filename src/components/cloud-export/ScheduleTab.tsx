'use client'

import { useState } from 'react'
import { Clock, Plus, Trash2, ToggleLeft, ToggleRight, Calendar, Bell } from 'lucide-react'
import { ExportScheduleConfig, getNextRunLabel } from '@/lib/exportSchedule'
import { TEMPLATES } from '@/utils/exportTemplates'
import { clsx } from 'clsx'

interface ScheduleTabProps {
  schedules: ExportScheduleConfig[]
  onAdd: (config: Omit<ExportScheduleConfig, 'id' | 'createdAt'>) => void
  onToggle: (id: string, enabled: boolean) => void
  onDelete: (id: string) => void
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const FREQ_LABELS = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' }

export function ScheduleTab({ schedules, onAdd, onToggle, onDelete }: ScheduleTabProps) {
  const [isBuilding, setIsBuilding] = useState(false)
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'monthly'>('weekly')
  const [dayOfWeek, setDayOfWeek] = useState(1)
  const [dayOfMonth, setDayOfMonth] = useState(1)
  const [time, setTime] = useState('09:00')
  const [format, setFormat] = useState<'csv' | 'json' | 'pdf'>('csv')
  const [templateId, setTemplateId] = useState(TEMPLATES[0].id)
  const [destination, setDestination] = useState('email')
  const [email, setEmail] = useState('')

  const handleSave = () => {
    const template = TEMPLATES.find((t) => t.id === templateId)!
    onAdd({
      enabled: true,
      frequency,
      dayOfWeek: frequency === 'weekly' ? dayOfWeek : undefined,
      dayOfMonth: frequency === 'monthly' ? dayOfMonth : undefined,
      time,
      format,
      templateId,
      templateName: template.name,
      destination,
      email: destination === 'email' ? email : undefined,
    })
    setIsBuilding(false)
  }

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Scheduled Exports</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Set up automatic recurring exports — runs in the background.
          </p>
        </div>
        {!isBuilding && (
          <button
            onClick={() => setIsBuilding(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            New schedule
          </button>
        )}
      </div>

      {/* Schedule builder */}
      {isBuilding && (
        <div className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/40 p-5 space-y-4">
          <p className="text-sm font-semibold text-indigo-800 flex items-center gap-2">
            <Clock className="w-4 h-4" /> New Schedule
          </p>

          {/* Template */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Template</label>
            <select
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>{t.icon} {t.name}</option>
              ))}
            </select>
          </div>

          {/* Format */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Format</label>
            <div className="flex gap-2">
              {(['csv', 'json', 'pdf'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFormat(f)}
                  className={clsx(
                    'flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-all',
                    format === f
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                  )}
                >
                  {f.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Frequency */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Frequency</label>
            <div className="flex gap-2 mb-2">
              {(['daily', 'weekly', 'monthly'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFrequency(f)}
                  className={clsx(
                    'flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-all',
                    frequency === f
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                  )}
                >
                  {FREQ_LABELS[f]}
                </button>
              ))}
            </div>
            {frequency === 'weekly' && (
              <select
                value={dayOfWeek}
                onChange={(e) => setDayOfWeek(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}
              </select>
            )}
            {frequency === 'monthly' && (
              <select
                value={dayOfMonth}
                onChange={(e) => setDayOfMonth(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d}>Day {d} of the month</option>
                ))}
              </select>
            )}
          </div>

          {/* Time */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Run at</label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Destination */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Destination</label>
            <select
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="email">📧 Email</option>
              <option value="google-sheets">📊 Google Sheets</option>
              <option value="dropbox">📦 Dropbox</option>
              <option value="download">⬇️ Auto-download</option>
            </select>
          </div>

          {destination === 'email' && (
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Email address</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <button
              onClick={() => setIsBuilding(false)}
              className="flex-1 py-2 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="flex-1 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700"
            >
              Save schedule
            </button>
          </div>
        </div>
      )}

      {/* Existing schedules */}
      {schedules.length === 0 && !isBuilding ? (
        <div className="rounded-xl border-2 border-dashed border-gray-200 py-12 text-center">
          <Calendar className="w-8 h-8 text-gray-300 mx-auto mb-3" />
          <p className="text-sm font-medium text-gray-500">No schedules yet</p>
          <p className="text-xs text-gray-400 mt-1">Create one to automate your exports</p>
        </div>
      ) : (
        <div className="space-y-2">
          {schedules.map((s) => (
            <div
              key={s.id}
              className={clsx(
                'rounded-xl border p-4 flex items-start gap-3 transition-all',
                s.enabled ? 'border-gray-200 bg-white' : 'border-gray-100 bg-gray-50/50 opacity-60'
              )}
            >
              <Bell className={clsx('w-4 h-4 mt-0.5 shrink-0', s.enabled ? 'text-indigo-500' : 'text-gray-400')} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">{s.templateName}</p>
                <p className="text-xs text-gray-500 mt-0.5">{getNextRunLabel(s)}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-[10px] font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full uppercase">{s.format}</span>
                  <span className="text-[10px] text-gray-400">→ {s.destination}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => onToggle(s.id, !s.enabled)}
                  className="text-gray-400 hover:text-indigo-600 transition-colors"
                >
                  {s.enabled
                    ? <ToggleRight className="w-5 h-5 text-indigo-600" />
                    : <ToggleLeft className="w-5 h-5" />}
                </button>
                <button
                  onClick={() => onDelete(s.id)}
                  className="text-gray-300 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
