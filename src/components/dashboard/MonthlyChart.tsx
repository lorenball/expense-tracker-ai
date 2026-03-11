'use client'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import { ExpenseStats } from '@/hooks/useExpenses'
import { formatCurrency } from '@/utils/currency'

interface MonthlyChartProps {
  stats: ExpenseStats
}

function CustomTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-lg px-4 py-3">
        <p className="text-xs font-medium text-gray-500 mb-1">{label}</p>
        <p className="text-base font-bold text-gray-900">{formatCurrency(payload[0].value)}</p>
      </div>
    )
  }
  return null
}

export function MonthlyChart({ stats }: MonthlyChartProps) {
  const data = stats.monthlyTotals
  const maxVal = Math.max(...data.map((d) => d.total), 1)
  const currentMonthIdx = data.length - 1

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
      <div className="mb-5">
        <h3 className="text-base font-semibold text-gray-900">Monthly Spending</h3>
        <p className="text-sm text-gray-500 mt-0.5">Last 6 months overview</p>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 12, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
            tick={{ fontSize: 12, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
            width={40}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
          <Bar dataKey="total" radius={[6, 6, 0, 0]} maxBarSize={52}>
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={index === currentMonthIdx ? '#4f46e5' : '#c7d2fe'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-50">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-indigo-600" />
          <span className="text-xs text-gray-500">Current month</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-indigo-200" />
          <span className="text-xs text-gray-500">Previous months</span>
        </div>
      </div>
    </div>
  )
}
