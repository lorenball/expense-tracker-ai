'use client'

import { TrendingUp, TrendingDown, DollarSign, ShoppingBag, BarChart2, Hash } from 'lucide-react'
import { ExpenseStats } from '@/hooks/useExpenses'
import { formatCurrency } from '@/utils/currency'

interface SummaryCardsProps {
  stats: ExpenseStats
}

function ChangeIndicator({ current, previous }: { current: number; previous: number }) {
  if (previous === 0) return null
  const pct = ((current - previous) / previous) * 100
  const isUp = pct > 0
  const color = isUp ? 'text-red-500' : 'text-emerald-500'
  const Icon = isUp ? TrendingUp : TrendingDown
  return (
    <span className={`inline-flex items-center gap-0.5 text-xs font-medium ${color}`}>
      <Icon className="w-3.5 h-3.5" />
      {Math.abs(pct).toFixed(1)}% vs last month
    </span>
  )
}

export function SummaryCards({ stats }: SummaryCardsProps) {
  const cards = [
    {
      title: 'Total Spent',
      value: formatCurrency(stats.totalAll),
      subtitle: `${stats.transactionCount} transactions`,
      icon: DollarSign,
      iconBg: 'bg-indigo-100',
      iconColor: 'text-indigo-600',
      gradient: 'from-indigo-50 to-white',
    },
    {
      title: 'This Month',
      value: formatCurrency(stats.totalMonth),
      subtitle: (
        <ChangeIndicator current={stats.totalMonth} previous={stats.totalLastMonth} />
      ),
      icon: BarChart2,
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600',
      gradient: 'from-blue-50 to-white',
    },
    {
      title: 'Avg. per Transaction',
      value: formatCurrency(stats.avgPerTransaction),
      subtitle: 'across all expenses',
      icon: Hash,
      iconBg: 'bg-violet-100',
      iconColor: 'text-violet-600',
      gradient: 'from-violet-50 to-white',
    },
    {
      title: 'Top Category',
      value: stats.topCategory ?? '—',
      subtitle: stats.topCategory
        ? formatCurrency(stats.categoryTotals[stats.topCategory]) + ' total'
        : 'No expenses yet',
      icon: ShoppingBag,
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-600',
      gradient: 'from-amber-50 to-white',
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.title}
          className={`bg-gradient-to-br ${card.gradient} rounded-2xl p-5 border border-gray-100 shadow-card hover:shadow-card-hover transition-shadow`}
        >
          <div className="flex items-start justify-between mb-3">
            <p className="text-sm font-medium text-gray-500">{card.title}</p>
            <div className={`p-2 rounded-xl ${card.iconBg}`}>
              <card.icon className={`w-4 h-4 ${card.iconColor}`} />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900 mb-1">{card.value}</p>
          <div className="text-xs text-gray-500">
            {typeof card.subtitle === 'string' ? card.subtitle : card.subtitle}
          </div>
        </div>
      ))}
    </div>
  )
}
