'use client'

import { useState } from 'react'
import { Plus, FileDown } from 'lucide-react'
import { useExpenses } from '@/hooks/useExpenses'
import { useToast } from '@/hooks/useToast'
import { SummaryCards } from '@/components/dashboard/SummaryCards'
import { MonthlyChart } from '@/components/dashboard/MonthlyChart'
import { CategoryBreakdown } from '@/components/dashboard/CategoryBreakdown'
import { RecentExpenses } from '@/components/dashboard/RecentExpenses'
import { ExpenseForm } from '@/components/expenses/ExpenseForm'
import { ExportDrawer } from '@/components/export/ExportDrawer'
import { ToastContainer } from '@/components/ui/Toast'
import { ExpenseFormData } from '@/types/expense'

export default function DashboardPage() {
  const {
    expenses,
    stats,
    isLoaded,
    isFormOpen,
    editingExpense,
    openAddForm,
    closeForm,
    addExpense,
    updateExpense,
  } = useExpenses()

  const { toasts, addToast, removeToast } = useToast()
  const [isExportOpen, setIsExportOpen] = useState(false)

  const handleFormSubmit = (data: ExpenseFormData) => {
    if (editingExpense) {
      updateExpense(editingExpense.id, data)
      addToast('Expense updated successfully', 'success')
    } else {
      addExpense(data)
      addToast('Expense added successfully', 'success')
    }
  }

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-500">Loading your expenses...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">
            Overview of your spending and financial activity
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsExportOpen(true)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-colors shadow-sm"
          >
            <FileDown className="w-4 h-4" />
            <span className="hidden sm:inline">Export Data</span>
          </button>
          <button
            onClick={openAddForm}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 active:bg-indigo-800 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Expense</span>
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <SummaryCards stats={stats} />

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-5">
        <div className="lg:col-span-2">
          <MonthlyChart stats={stats} />
        </div>
        <div>
          <CategoryBreakdown stats={stats} />
        </div>
      </div>

      {/* Recent transactions */}
      <div className="mt-5">
        <RecentExpenses expenses={expenses} />
      </div>

      {/* Add/Edit form modal */}
      <ExpenseForm
        isOpen={isFormOpen}
        onClose={closeForm}
        onSubmit={handleFormSubmit}
        editingExpense={editingExpense}
      />

      {/* Advanced export drawer */}
      <ExportDrawer
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        expenses={expenses}
        onSuccess={(msg) => addToast(msg, 'success')}
      />

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  )
}
