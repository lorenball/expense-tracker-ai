export type Category =
  | 'Food'
  | 'Transportation'
  | 'Entertainment'
  | 'Shopping'
  | 'Bills'
  | 'Other'

export const CATEGORIES: Category[] = [
  'Food',
  'Transportation',
  'Entertainment',
  'Shopping',
  'Bills',
  'Other',
]

export const CATEGORY_COLORS: Record<Category, string> = {
  Food: '#f97316',
  Transportation: '#3b82f6',
  Entertainment: '#a855f7',
  Shopping: '#ec4899',
  Bills: '#ef4444',
  Other: '#6b7280',
}

export const CATEGORY_BG: Record<Category, string> = {
  Food: 'bg-orange-100 text-orange-700',
  Transportation: 'bg-blue-100 text-blue-700',
  Entertainment: 'bg-purple-100 text-purple-700',
  Shopping: 'bg-pink-100 text-pink-700',
  Bills: 'bg-red-100 text-red-700',
  Other: 'bg-gray-100 text-gray-700',
}

export interface Expense {
  id: string
  date: string
  amount: number
  category: Category
  description: string
  createdAt: string
  updatedAt: string
}

export interface ExpenseFormData {
  date: string
  amount: string
  category: Category
  description: string
}

export interface FilterOptions {
  dateFrom: string
  dateTo: string
  category: Category | 'All'
  search: string
  sortBy: 'date' | 'amount' | 'category'
  sortOrder: 'asc' | 'desc'
}

export const DEFAULT_FILTERS: FilterOptions = {
  dateFrom: '',
  dateTo: '',
  category: 'All',
  search: '',
  sortBy: 'date',
  sortOrder: 'desc',
}
