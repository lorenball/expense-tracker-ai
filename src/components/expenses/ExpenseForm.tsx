'use client'

import { useState, useEffect } from 'react'
import { DollarSign, CalendarDays, Tag, FileText, AlertCircle } from 'lucide-react'
import { Expense, ExpenseFormData, CATEGORIES, Category } from '@/types/expense'
import { Modal } from '@/components/ui/Modal'
import { getTodayString } from '@/utils/date'

interface FormErrors {
  date?: string
  amount?: string
  category?: string
  description?: string
}

interface ExpenseFormProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: ExpenseFormData) => void
  editingExpense?: Expense | null
}

function validate(data: ExpenseFormData): FormErrors {
  const errors: FormErrors = {}

  if (!data.date) {
    errors.date = 'Date is required'
  } else {
    const d = new Date(data.date)
    if (isNaN(d.getTime())) errors.date = 'Enter a valid date'
  }

  if (!data.amount) {
    errors.amount = 'Amount is required'
  } else {
    const n = parseFloat(data.amount)
    if (isNaN(n) || n <= 0) errors.amount = 'Enter a valid positive amount'
    if (n > 1_000_000) errors.amount = 'Amount seems too large'
  }

  if (!data.category) {
    errors.category = 'Category is required'
  }

  if (!data.description.trim()) {
    errors.description = 'Description is required'
  } else if (data.description.trim().length > 200) {
    errors.description = 'Description must be 200 characters or less'
  }

  return errors
}

const EMPTY_FORM: ExpenseFormData = {
  date: '',
  amount: '',
  category: 'Food',
  description: '',
}

export function ExpenseForm({ isOpen, onClose, onSubmit, editingExpense }: ExpenseFormProps) {
  const [formData, setFormData] = useState<ExpenseFormData>(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors>({})
  const [touched, setTouched] = useState<Set<string>>(new Set())

  const isEditing = !!editingExpense

  useEffect(() => {
    if (isOpen) {
      if (editingExpense) {
        setFormData({
          date: editingExpense.date,
          amount: editingExpense.amount.toString(),
          category: editingExpense.category,
          description: editingExpense.description,
        })
      } else {
        setFormData({ ...EMPTY_FORM, date: getTodayString() })
      }
      setErrors({})
      setTouched(new Set())
    }
  }, [isOpen, editingExpense])

  const handleChange = (field: keyof ExpenseFormData, value: string) => {
    const updated = { ...formData, [field]: value }
    setFormData(updated)
    if (touched.has(field)) {
      setErrors(validate(updated))
    }
  }

  const handleBlur = (field: keyof ExpenseFormData) => {
    const newTouched = new Set(touched).add(field)
    setTouched(newTouched)
    setErrors(validate(formData))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const allTouched = new Set<string>(['date', 'amount', 'category', 'description'])
    setTouched(allTouched)
    const errs = validate(formData)
    setErrors(errs)
    if (Object.keys(errs).length > 0) return
    onSubmit(formData)
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Expense' : 'Add Expense'}
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="px-6 py-5 space-y-5">
          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Date
            </label>
            <div className="relative">
              <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              <input
                type="date"
                value={formData.date}
                onChange={(e) => handleChange('date', e.target.value)}
                onBlur={() => handleBlur('date')}
                className={`w-full pl-10 pr-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors ${
                  errors.date && touched.has('date')
                    ? 'border-red-300 bg-red-50'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              />
            </div>
            {errors.date && touched.has('date') && (
              <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.date}
              </p>
            )}
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Amount
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              <input
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={formData.amount}
                onChange={(e) => handleChange('amount', e.target.value)}
                onBlur={() => handleBlur('amount')}
                className={`w-full pl-10 pr-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors ${
                  errors.amount && touched.has('amount')
                    ? 'border-red-300 bg-red-50'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              />
            </div>
            {errors.amount && touched.has('amount') && (
              <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.amount}
              </p>
            )}
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Category
            </label>
            <div className="relative">
              <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              <select
                value={formData.category}
                onChange={(e) => handleChange('category', e.target.value)}
                onBlur={() => handleBlur('category')}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-white hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors appearance-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Description
            </label>
            <div className="relative">
              <FileText className="absolute left-3 top-3 w-4 h-4 text-gray-400 pointer-events-none" />
              <textarea
                rows={3}
                placeholder="What did you spend on?"
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                onBlur={() => handleBlur('description')}
                maxLength={200}
                className={`w-full pl-10 pr-4 py-2.5 border rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors ${
                  errors.description && touched.has('description')
                    ? 'border-red-300 bg-red-50'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              />
            </div>
            <div className="flex items-center justify-between mt-1">
              {errors.description && touched.has('description') ? (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.description}
                </p>
              ) : (
                <span />
              )}
              <span className="text-xs text-gray-400 ml-auto">
                {formData.description.length}/200
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50/50 rounded-b-2xl">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 text-sm font-medium text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 active:bg-indigo-800 transition-colors shadow-sm"
          >
            {isEditing ? 'Save Changes' : 'Add Expense'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
