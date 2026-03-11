'use client'

import { Plus, FileDown } from 'lucide-react'
import { useExpenses } from '@/hooks/useExpenses'
import { useToast } from '@/hooks/useToast'
import { ExpenseFilters } from '@/components/expenses/ExpenseFilters'
import { ExpenseList } from '@/components/expenses/ExpenseList'
import { ExpenseForm } from '@/components/expenses/ExpenseForm'
import { ExportDrawer } from '@/components/export/ExportDrawer'
import { ToastContainer } from '@/components/ui/Toast'
import { ExpenseFormData } from '@/types/expense'
import { formatCurrency } from '@/utils/currency'
import { useState } from 'react'

export default function ExpensesPage() {
  const {
    expenses,
    filteredExpenses,
    filters,
    setFilters,
    isLoaded,
    isFormOpen,
    editingExpense,
    openAddForm,
    openEditForm,
    closeForm,
    addExpense,
    updateExpense,
    deleteExpense,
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

  const handleDelete = (id: string) => {
    deleteExpense(id)
    addToast('Expense deleted', 'info')
  }

  // Total of currently filtered expenses
  const filteredTotal = filteredExpenses.reduce((sum, e) => sum + e.amount, 0)

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-500">Loading expenses...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Expenses</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage and track all your transactions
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

      {/* Filtered total banner */}
      {filteredExpenses.length > 0 && (
        <div className="mb-4 px-5 py-3 bg-indigo-50 rounded-xl border border-indigo-100 flex items-center justify-between">
          <p className="text-sm text-indigo-700">
            <span className="font-semibold">{filteredExpenses.length}</span>{' '}
            expense{filteredExpenses.length !== 1 ? 's' : ''}
            {filteredExpenses.length !== expenses.length && ' (filtered)'}
          </p>
          <p className="text-sm font-bold text-indigo-800">
            Total: {formatCurrency(filteredTotal)}
          </p>
        </div>
      )}

      {/* Filters */}
      <div className="mb-4">
        <ExpenseFilters
          filters={filters}
          onFilterChange={setFilters}
          totalCount={expenses.length}
          filteredCount={filteredExpenses.length}
        />
      </div>

      {/* Expense list */}
      <ExpenseList
        expenses={filteredExpenses}
        onEdit={openEditForm}
        onDelete={handleDelete}
      />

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
