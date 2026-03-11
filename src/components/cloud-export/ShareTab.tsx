'use client'

import { useState, useEffect } from 'react'
import { Copy, Check, Mail, Link2, QrCode, Clock, Send, Loader2 } from 'lucide-react'
import { Expense } from '@/types/expense'
import { formatCurrency } from '@/utils/currency'
import { clsx } from 'clsx'

interface ShareTabProps {
  expenses: Expense[]
}

function generateShareId(): string {
  return Math.random().toString(36).substring(2, 10) + Math.random().toString(36).substring(2, 6)
}

const EXPIRY_OPTIONS = [
  { label: '24 hours', hours: 24 },
  { label: '7 days', hours: 168 },
  { label: '30 days', hours: 720 },
  { label: 'Never', hours: 0 },
]

export function ShareTab({ expenses }: ShareTabProps) {
  const [shareId] = useState(() => generateShareId())
  const [shareUrl] = useState(() => `https://expensetracker.app/shared/${generateShareId()}`)
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [expiry, setExpiry] = useState(EXPIRY_OPTIONS[1])
  const [emailDraft, setEmailDraft] = useState('')
  const [emailNote, setEmailNote] = useState('')
  const [emailSent, setEmailSent] = useState(false)
  const [sendingEmail, setSendingEmail] = useState(false)
  const [showQR, setShowQR] = useState(false)
  const [generatingQR, setGeneratingQR] = useState(false)

  const total = expenses.reduce((s, e) => s + e.amount, 0)

  const copyLink = async () => {
    await navigator.clipboard.writeText(shareUrl).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleGenerateQR = async () => {
    setGeneratingQR(true)
    setShowQR(true)
    try {
      const QRCode = await import('qrcode')
      const url = await QRCode.toDataURL(shareUrl, {
        width: 200,
        margin: 2,
        color: { dark: '#4f46e5', light: '#ffffff' },
      })
      setQrDataUrl(url)
    } catch {
      // fallback: show placeholder
    } finally {
      setGeneratingQR(false)
    }
  }

  const handleSendEmail = async () => {
    if (!emailDraft.includes('@')) return
    setSendingEmail(true)
    await new Promise((r) => setTimeout(r, 1500))
    setSendingEmail(false)
    setEmailSent(true)
    setTimeout(() => setEmailSent(false), 3000)
    setEmailDraft('')
    setEmailNote('')
  }

  const expiryDate =
    expiry.hours > 0
      ? new Date(Date.now() + expiry.hours * 3600000).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      : null

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-base font-semibold text-gray-900">Share & Collaborate</h2>
        <p className="text-sm text-gray-500 mt-0.5">
          Generate shareable links, QR codes, or send exports directly via email.
        </p>
      </div>

      {/* Snapshot summary */}
      <div className="rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 p-4 text-white">
        <p className="text-xs font-medium text-indigo-200 uppercase tracking-wide mb-1">Snapshot</p>
        <p className="text-2xl font-bold">{formatCurrency(total)}</p>
        <p className="text-sm text-indigo-200 mt-0.5">
          {expenses.length} transactions · Share ID: <span className="font-mono">{shareId}</span>
        </p>
      </div>

      {/* Share link */}
      <section className="space-y-3">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Shareable link</p>

        {/* Expiry */}
        <div className="flex items-center gap-2 flex-wrap">
          <Clock className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-xs text-gray-500">Expires:</span>
          {EXPIRY_OPTIONS.map((opt) => (
            <button
              key={opt.label}
              onClick={() => setExpiry(opt)}
              className={clsx(
                'px-2.5 py-1 rounded-full text-xs font-medium transition-all',
                expiry.label === opt.label
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {expiryDate && (
          <p className="text-xs text-gray-400">Link expires: {expiryDate}</p>
        )}

        {/* URL + copy */}
        <div className="flex items-center gap-2">
          <div className="flex-1 flex items-center gap-2 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl overflow-hidden">
            <Link2 className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <span className="text-xs text-gray-600 truncate font-mono">{shareUrl}</span>
          </div>
          <button
            onClick={copyLink}
            className={clsx(
              'flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all shrink-0',
              copied
                ? 'bg-emerald-500 text-white'
                : 'bg-indigo-600 text-white hover:bg-indigo-700'
            )}
          >
            {copied ? <><Check className="w-3.5 h-3.5" />Copied!</> : <><Copy className="w-3.5 h-3.5" />Copy</>}
          </button>
        </div>
      </section>

      {/* QR Code */}
      <section className="space-y-3">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">QR Code</p>
        {!showQR ? (
          <button
            onClick={handleGenerateQR}
            className="flex items-center gap-2 px-4 py-2.5 w-full justify-center border-2 border-dashed border-gray-200 rounded-xl text-sm font-medium text-gray-500 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
          >
            <QrCode className="w-4 h-4" />
            Generate QR code
          </button>
        ) : (
          <div className="flex items-center gap-4">
            <div className="w-[120px] h-[120px] rounded-xl border border-gray-200 flex items-center justify-center bg-white shrink-0 overflow-hidden">
              {generatingQR ? (
                <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
              ) : qrDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={qrDataUrl} alt="QR code" className="w-full h-full object-cover rounded-xl" />
              ) : (
                <QrCode className="w-8 h-8 text-gray-300" />
              )}
            </div>
            <div className="text-xs text-gray-500 space-y-1">
              <p className="font-medium text-gray-700">Scan to view</p>
              <p>Point any camera app at this code to open the shared expense report.</p>
              {qrDataUrl && (
                <a
                  href={qrDataUrl}
                  download="expense-tracker-qr.png"
                  className="inline-flex items-center gap-1 text-indigo-600 hover:underline mt-1"
                >
                  Download PNG
                </a>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Email share */}
      <section className="space-y-3">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Send via email</p>
        <div className="space-y-2">
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
            <input
              type="email"
              placeholder="Recipient email address"
              value={emailDraft}
              onChange={(e) => setEmailDraft(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          <textarea
            rows={2}
            placeholder="Optional message…"
            value={emailNote}
            onChange={(e) => setEmailNote(e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm bg-white resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
          <button
            onClick={handleSendEmail}
            disabled={!emailDraft.includes('@') || sendingEmail}
            className={clsx(
              'w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all',
              emailSent
                ? 'bg-emerald-500 text-white'
                : emailDraft.includes('@') && !sendingEmail
                ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            )}
          >
            {emailSent ? (
              <><Check className="w-4 h-4" />Sent!</>
            ) : sendingEmail ? (
              <><Loader2 className="w-4 h-4 animate-spin" />Sending…</>
            ) : (
              <><Send className="w-4 h-4" />Send link</>
            )}
          </button>
        </div>
      </section>
    </div>
  )
}
