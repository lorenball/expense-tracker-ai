import { Expense, Category, CATEGORIES } from '@/types/expense'
import { formatCurrency } from './currency'
import { formatDate, getMonthKey } from './date'

export interface ExportTemplate {
  id: string
  name: string
  description: string
  tags: string[]
  icon: string
  accent: string         // Tailwind bg color class
  accentText: string     // Tailwind text color class
  accentBorder: string
  defaultFormat: 'csv' | 'json' | 'pdf'
  filter: (expenses: Expense[]) => Expense[]
  buildCSV: (expenses: Expense[]) => string
}

function toCSV(rows: string[][]): string {
  return rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n')
}

const now = new Date()
const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
const currentYear = now.getFullYear()

export const TEMPLATES: ExportTemplate[] = [
  {
    id: 'tax-report',
    name: 'Tax Report',
    description: 'Category subtotals for the full tax year — ready to hand to your accountant.',
    tags: ['Tax', 'Annual', 'PDF'],
    icon: '🗂',
    accent: 'bg-blue-50',
    accentText: 'text-blue-700',
    accentBorder: 'border-blue-200',
    defaultFormat: 'pdf',
    filter: (expenses) =>
      expenses.filter((e) => new Date(e.date).getFullYear() === currentYear),
    buildCSV: (expenses) => {
      const header = [['Expense Report', `Tax Year ${currentYear}`, '', '']]
      const cols = [['Date', 'Category', 'Amount', 'Description']]
      const rows = expenses.map((e) => [
        formatDate(e.date), e.category, formatCurrency(e.amount), e.description,
      ])
      const subtotals = CATEGORIES.map((cat) => {
        const total = expenses.filter((e) => e.category === cat).reduce((s, e) => s + e.amount, 0)
        return total > 0 ? [`SUBTOTAL — ${cat}`, '', formatCurrency(total), ''] : null
      }).filter(Boolean) as string[][]
      const grand = [['GRAND TOTAL', '', formatCurrency(expenses.reduce((s, e) => s + e.amount, 0)), '']]
      return toCSV([...header, ...cols, ...rows, ['', '', '', ''], ...subtotals, ...grand])
    },
  },
  {
    id: 'monthly-summary',
    name: 'Monthly Summary',
    description: 'This month\'s transactions with category breakdown and daily averages.',
    tags: ['Monthly', 'Summary', 'CSV'],
    icon: '📅',
    accent: 'bg-emerald-50',
    accentText: 'text-emerald-700',
    accentBorder: 'border-emerald-200',
    defaultFormat: 'csv',
    filter: (expenses) => expenses.filter((e) => getMonthKey(e.date) === currentMonthKey),
    buildCSV: (expenses) => {
      const total = expenses.reduce((s, e) => s + e.amount, 0)
      const days = now.getDate()
      const summary = [
        ['Monthly Summary', now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }), '', ''],
        ['Total Spent', formatCurrency(total), '', ''],
        ['Daily Average', formatCurrency(total / days), '', ''],
        ['Transactions', String(expenses.length), '', ''],
        ['', '', '', ''],
        ['Date', 'Category', 'Amount', 'Description'],
      ]
      const rows = expenses.map((e) => [formatDate(e.date), e.category, formatCurrency(e.amount), e.description])
      return toCSV([...summary, ...rows])
    },
  },
  {
    id: 'category-analysis',
    name: 'Category Analysis',
    description: 'Spending distribution with percentages and averages per category.',
    tags: ['Analytics', 'Categories', 'CSV'],
    icon: '📊',
    accent: 'bg-purple-50',
    accentText: 'text-purple-700',
    accentBorder: 'border-purple-200',
    defaultFormat: 'csv',
    filter: (expenses) => expenses,
    buildCSV: (expenses) => {
      const total = expenses.reduce((s, e) => s + e.amount, 0)
      const header = [['Category Analysis', `All time · ${expenses.length} transactions`, '', '', '']]
      const cols = [['Category', 'Total', 'Share %', 'Transactions', 'Avg/Transaction']]
      const rows = CATEGORIES.map((cat) => {
        const catExp = expenses.filter((e) => e.category === cat)
        const catTotal = catExp.reduce((s, e) => s + e.amount, 0)
        const pct = total > 0 ? ((catTotal / total) * 100).toFixed(1) + '%' : '0%'
        const avg = catExp.length > 0 ? formatCurrency(catTotal / catExp.length) : '—'
        return [cat, formatCurrency(catTotal), pct, String(catExp.length), avg]
      }).filter((r) => parseFloat(r[1].replace(/[^0-9.]/g, '')) > 0)
      return toCSV([...header, ...cols, ...rows])
    },
  },
  {
    id: 'year-in-review',
    name: 'Year in Review',
    description: 'Monthly spending trends across all 12 months with highlights.',
    tags: ['Annual', 'Trends', 'CSV'],
    icon: '📈',
    accent: 'bg-rose-50',
    accentText: 'text-rose-700',
    accentBorder: 'border-rose-200',
    defaultFormat: 'csv',
    filter: (expenses) =>
      expenses.filter((e) => new Date(e.date).getFullYear() === currentYear),
    buildCSV: (expenses) => {
      const months = Array.from({ length: 12 }, (_, i) => {
        const d = new Date(currentYear, i, 1)
        const key = `${currentYear}-${String(i + 1).padStart(2, '0')}`
        const monthExp = expenses.filter((e) => getMonthKey(e.date) === key)
        const total = monthExp.reduce((s, e) => s + e.amount, 0)
        return [d.toLocaleDateString('en-US', { month: 'long' }), formatCurrency(total), String(monthExp.length)]
      })
      const header = [['Year in Review', String(currentYear), '']]
      const cols = [['Month', 'Total Spent', 'Transactions']]
      const grandTotal = expenses.reduce((s, e) => s + e.amount, 0)
      const footer = [['TOTAL', formatCurrency(grandTotal), String(expenses.length)]]
      return toCSV([...header, ...cols, ...months, ['', '', ''], ...footer])
    },
  },
  {
    id: 'full-export',
    name: 'Full Data Export',
    description: 'Every field, every record — perfect for backups and migrations.',
    tags: ['Backup', 'All data', 'JSON'],
    icon: '💾',
    accent: 'bg-slate-50',
    accentText: 'text-slate-700',
    accentBorder: 'border-slate-200',
    defaultFormat: 'json',
    filter: (expenses) => expenses,
    buildCSV: (expenses) => {
      const cols = [['ID', 'Date', 'Category', 'Amount', 'Description', 'Created At']]
      const rows = expenses.map((e) => [e.id, e.date, e.category, String(e.amount), e.description, e.createdAt])
      return toCSV([...cols, ...rows])
    },
  },
]

export function getTemplate(id: string): ExportTemplate | undefined {
  return TEMPLATES.find((t) => t.id === id)
}
