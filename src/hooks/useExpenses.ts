'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { Expense, ExpenseFormData, FilterOptions, DEFAULT_FILTERS, Category, CATEGORIES } from '@/types/expense'
import { getExpenses, saveExpenses, generateId } from '@/lib/storage'
import { SEED_EXPENSES } from '@/lib/seedData'
import { getTodayString, getCurrentMonthRange, getMonthKey, getMonthLabel } from '@/utils/date'

export interface ExpenseStats {
  totalAll: number
  totalMonth: number
  totalLastMonth: number
  avgPerTransaction: number
  transactionCount: number
  topCategory: Category | null
  categoryTotals: Record<Category, number>
  monthlyTotals: { month: string; label: string; total: number }[]
}

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [filters, setFilters] = useState<FilterOptions>(DEFAULT_FILTERS)
  const [isLoaded, setIsLoaded] = useState(false)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)

  // Load from localStorage on mount
  useEffect(() => {
    const stored = getExpenses()
    if (stored.length === 0) {
      // Seed with sample data on first load
      saveExpenses(SEED_EXPENSES)
      setExpenses(SEED_EXPENSES)
    } else {
      setExpenses(stored)
    }
    setIsLoaded(true)
  }, [])

  // Persist whenever expenses change (after initial load)
  useEffect(() => {
    if (isLoaded) {
      saveExpenses(expenses)
    }
  }, [expenses, isLoaded])

  const addExpense = useCallback((data: ExpenseFormData) => {
    const now = new Date().toISOString()
    const expense: Expense = {
      id: generateId(),
      date: data.date,
      amount: parseFloat(data.amount),
      category: data.category,
      description: data.description.trim(),
      createdAt: now,
      updatedAt: now,
    }
    setExpenses((prev) => [expense, ...prev].sort((a, b) => b.date.localeCompare(a.date)))
  }, [])

  const updateExpense = useCallback((id: string, data: ExpenseFormData) => {
    setExpenses((prev) =>
      prev.map((e) =>
        e.id === id
          ? {
              ...e,
              date: data.date,
              amount: parseFloat(data.amount),
              category: data.category,
              description: data.description.trim(),
              updatedAt: new Date().toISOString(),
            }
          : e
      ).sort((a, b) => b.date.localeCompare(a.date))
    )
  }, [])

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id))
  }, [])

  const openAddForm = useCallback(() => {
    setEditingExpense(null)
    setIsFormOpen(true)
  }, [])

  const openEditForm = useCallback((expense: Expense) => {
    setEditingExpense(expense)
    setIsFormOpen(true)
  }, [])

  const closeForm = useCallback(() => {
    setIsFormOpen(false)
    setEditingExpense(null)
  }, [])

  const filteredExpenses = useMemo(() => {
    let result = [...expenses]

    if (filters.search) {
      const q = filters.search.toLowerCase()
      result = result.filter(
        (e) =>
          e.description.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q)
      )
    }

    if (filters.category !== 'All') {
      result = result.filter((e) => e.category === filters.category)
    }

    if (filters.dateFrom) {
      result = result.filter((e) => e.date >= filters.dateFrom)
    }

    if (filters.dateTo) {
      result = result.filter((e) => e.date <= filters.dateTo)
    }

    result.sort((a, b) => {
      let cmp = 0
      if (filters.sortBy === 'date') cmp = a.date.localeCompare(b.date)
      else if (filters.sortBy === 'amount') cmp = a.amount - b.amount
      else if (filters.sortBy === 'category') cmp = a.category.localeCompare(b.category)
      return filters.sortOrder === 'desc' ? -cmp : cmp
    })

    return result
  }, [expenses, filters])

  const stats = useMemo<ExpenseStats>(() => {
    const now = new Date()
    const currentMonth = getMonthKey(
      `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
    )
    const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const lastMonth = getMonthKey(
      `${lastMonthDate.getFullYear()}-${String(lastMonthDate.getMonth() + 1).padStart(2, '0')}-01`
    )

    const totalAll = expenses.reduce((sum, e) => sum + e.amount, 0)
    const monthExpenses = expenses.filter((e) => getMonthKey(e.date) === currentMonth)
    const lastMonthExpenses = expenses.filter((e) => getMonthKey(e.date) === lastMonth)
    const totalMonth = monthExpenses.reduce((sum, e) => sum + e.amount, 0)
    const totalLastMonth = lastMonthExpenses.reduce((sum, e) => sum + e.amount, 0)
    const avgPerTransaction = expenses.length > 0 ? totalAll / expenses.length : 0

    const categoryTotals = CATEGORIES.reduce(
      (acc, cat) => {
        acc[cat] = expenses.filter((e) => e.category === cat).reduce((s, e) => s + e.amount, 0)
        return acc
      },
      {} as Record<Category, number>
    )

    const topCategory = CATEGORIES.reduce<Category | null>((top, cat) => {
      if (!top) return cat
      return categoryTotals[cat] > categoryTotals[top] ? cat : top
    }, null)

    // Last 6 months
    const monthlyTotals: { month: string; label: string; total: number }[] = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      const total = expenses
        .filter((e) => getMonthKey(e.date) === key)
        .reduce((s, e) => s + e.amount, 0)
      monthlyTotals.push({
        month: key,
        label: d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
        total,
      })
    }

    return {
      totalAll,
      totalMonth,
      totalLastMonth,
      avgPerTransaction,
      transactionCount: expenses.length,
      topCategory,
      categoryTotals,
      monthlyTotals,
    }
  }, [expenses])

  return {
    expenses,
    filteredExpenses,
    filters,
    setFilters,
    addExpense,
    updateExpense,
    deleteExpense,
    openAddForm,
    openEditForm,
    closeForm,
    editingExpense,
    isFormOpen,
    isLoaded,
    stats,
  }
}
