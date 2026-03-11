'use client'

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { ExpenseStats } from '@/hooks/useExpenses'
import { CATEGORIES, CATEGORY_COLORS } from '@/types/expense'
import { formatCurrency } from '@/utils/currency'

interface CategoryBreakdownProps {
  stats: ExpenseStats
}

function CustomTooltip({ active, payload }: any) {
  if (active && payload && payload.length) {
    const { name, value } = payload[0]
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-lg px-4 py-3">
        <p className="text-xs font-medium text-gray-500 mb-1">{name}</p>
        <p className="text-sm font-bold text-gray-900">{formatCurrency(value)}</p>
      </div>
    )
  }
  return null
}

export function CategoryBreakdown({ stats }: CategoryBreakdownProps) {
  const total = Object.values(stats.categoryTotals).reduce((s, v) => s + v, 0)

  const data = CATEGORIES.filter((cat) => stats.categoryTotals[cat] > 0).map((cat) => ({
    name: cat,
    value: stats.categoryTotals[cat],
    pct: total > 0 ? (stats.categoryTotals[cat] / total) * 100 : 0,
  }))

  const isEmpty = data.length === 0

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-gray-900">Category Breakdown</h3>
        <p className="text-sm text-gray-500 mt-0.5">All-time spending by category</p>
      </div>

      {isEmpty ? (
        <div className="h-[220px] flex items-center justify-center text-gray-400 text-sm">
          No expenses yet
        </div>
      ) : (
        <>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
                dataKey="value"
              >
                {data.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={CATEGORY_COLORS[entry.name as keyof typeof CATEGORY_COLORS]}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>

          <div className="mt-2 space-y-2">
            {data
              .sort((a, b) => b.value - a.value)
              .slice(0, 4)
              .map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2.5 h-2.5 rounded-full"
                      style={{
                        backgroundColor:
                          CATEGORY_COLORS[item.name as keyof typeof CATEGORY_COLORS],
                      }}
                    />
                    <span className="text-sm text-gray-600">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-400">{item.pct.toFixed(1)}%</span>
                    <span className="text-sm font-medium text-gray-900">
                      {formatCurrency(item.value)}
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </>
      )}
    </div>
  )
}
