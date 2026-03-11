'use client'

import { Loader2, Check, Link2, Unlink, Zap } from 'lucide-react'
import { Integration, IntegrationId } from '@/hooks/useExportHub'
import { clsx } from 'clsx'

interface IntegrationsTabProps {
  integrations: Integration[]
  onConnect: (id: IntegrationId) => Promise<void>
}

const INTEGRATION_FEATURES: Record<IntegrationId, string[]> = {
  'google-sheets': ['Auto-sync on export', 'Preserves formatting', 'Shareable spreadsheet link'],
  'dropbox': ['Organized folder structure', 'Version history', 'Team sharing'],
  'onedrive': ['Microsoft 365 integration', 'Auto-backup on export', 'SharePoint support'],
  'notion': ['Rich database view', 'Filter & sort in Notion', 'Embed in pages'],
  'slack': ['Weekly summary digest', 'Alert on budget thresholds', 'Custom channel'],
  'airtable': ['Gallery & grid views', 'Custom fields', 'Automation triggers'],
}

export function IntegrationsTab({ integrations, onConnect }: IntegrationsTabProps) {
  const connected = integrations.filter((i) => i.status === 'connected')
  const disconnected = integrations.filter((i) => i.status !== 'connected')

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-base font-semibold text-gray-900">Integrations</h2>
        <p className="text-sm text-gray-500 mt-0.5">
          Connect your favourite tools and export data directly — no manual downloads.
        </p>
      </div>

      {/* Connected */}
      {connected.length > 0 && (
        <section>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
            Connected ({connected.length})
          </p>
          <div className="space-y-2">
            {connected.map((i) => (
              <IntegrationRow key={i.id} integration={i} onConnect={onConnect} />
            ))}
          </div>
        </section>
      )}

      {/* Available */}
      <section>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
          {connected.length > 0 ? 'Available' : 'All integrations'}
        </p>
        <div className="space-y-2">
          {disconnected.map((i) => (
            <IntegrationRow key={i.id} integration={i} onConnect={onConnect} />
          ))}
        </div>
      </section>

      {/* Footer note */}
      <div className="rounded-xl bg-indigo-50 border border-indigo-100 p-4 flex gap-3">
        <Zap className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" />
        <div>
          <p className="text-xs font-semibold text-indigo-700 mb-0.5">Coming soon</p>
          <p className="text-xs text-indigo-600">
            Webhook support and Zapier integration are in development.
            Automatic export triggers based on spending thresholds are also planned.
          </p>
        </div>
      </div>
    </div>
  )
}

function IntegrationRow({
  integration,
  onConnect,
}: {
  integration: Integration
  onConnect: (id: IntegrationId) => Promise<void>
}) {
  const isConnected = integration.status === 'connected'
  const isConnecting = integration.status === 'connecting'
  const features = INTEGRATION_FEATURES[integration.id]

  return (
    <div
      className={clsx(
        'rounded-xl border p-4 transition-all',
        isConnected ? 'border-emerald-200 bg-emerald-50/40' : 'border-gray-200 bg-white hover:border-gray-300'
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {/* Status dot + icon */}
          <div className="relative">
            <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center text-xl', integration.color)}>
              {integration.icon}
            </div>
            <span
              className={clsx(
                'absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white',
                isConnected ? 'bg-emerald-500' : isConnecting ? 'bg-amber-400 animate-pulse' : 'bg-gray-300'
              )}
            />
          </div>

          <div>
            <p className="text-sm font-semibold text-gray-900">{integration.name}</p>
            <p className="text-xs text-gray-500">{integration.description}</p>
          </div>
        </div>

        {/* Connect / Disconnect button */}
        <button
          onClick={() => onConnect(integration.id)}
          disabled={isConnecting}
          className={clsx(
            'shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border',
            isConnected
              ? 'border-red-200 text-red-600 hover:bg-red-50'
              : isConnecting
              ? 'border-amber-200 text-amber-600 bg-amber-50 cursor-not-allowed'
              : 'border-indigo-200 text-indigo-600 hover:bg-indigo-50'
          )}
        >
          {isConnecting ? (
            <><Loader2 className="w-3 h-3 animate-spin" />Connecting…</>
          ) : isConnected ? (
            <><Unlink className="w-3 h-3" />Disconnect</>
          ) : (
            <><Link2 className="w-3 h-3" />Connect</>
          )}
        </button>
      </div>

      {/* Features (shown when connected) */}
      {isConnected && (
        <div className="mt-3 pt-3 border-t border-emerald-100 flex flex-wrap gap-2">
          {features.map((f) => (
            <span
              key={f}
              className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full"
            >
              <Check className="w-2.5 h-2.5" />
              {f}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
