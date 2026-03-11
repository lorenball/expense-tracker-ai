import { Expense } from '@/types/expense'
import { generateId } from './storage'

function makeExpense(
  date: string,
  amount: number,
  category: Expense['category'],
  description: string
): Expense {
  const ts = new Date(date).toISOString()
  return {
    id: generateId(),
    date,
    amount,
    category,
    description,
    createdAt: ts,
    updatedAt: ts,
  }
}

export const SEED_EXPENSES: Expense[] = [
  // January 2026
  makeExpense('2026-01-03', 142.50, 'Food', 'Weekly grocery run – Whole Foods'),
  makeExpense('2026-01-05', 55.00, 'Transportation', 'Gas fill-up'),
  makeExpense('2026-01-08', 14.99, 'Entertainment', 'Netflix monthly subscription'),
  makeExpense('2026-01-10', 89.00, 'Shopping', 'Amazon – headphone cables & desk accessories'),
  makeExpense('2026-01-12', 320.00, 'Bills', 'Electricity & internet bill'),
  makeExpense('2026-01-15', 67.20, 'Food', 'Dinner with friends – Italian restaurant'),
  makeExpense('2026-01-18', 38.00, 'Transportation', 'Uber rides (3x)'),
  makeExpense('2026-01-20', 128.40, 'Food', 'Grocery shopping – Trader Joe\'s'),
  makeExpense('2026-01-22', 45.00, 'Entertainment', 'Movie tickets + popcorn'),
  makeExpense('2026-01-25', 199.99, 'Shopping', 'New running shoes'),
  makeExpense('2026-01-28', 1250.00, 'Bills', 'Monthly rent contribution'),
  makeExpense('2026-01-30', 32.50, 'Food', 'Coffee shop & lunch'),

  // February 2026
  makeExpense('2026-02-02', 115.80, 'Food', 'Grocery shopping – Costco'),
  makeExpense('2026-02-04', 48.00, 'Transportation', 'Gas fill-up'),
  makeExpense('2026-02-07', 25.00, 'Entertainment', 'Spotify + Hulu subscriptions'),
  makeExpense('2026-02-09', 76.50, 'Food', 'Valentine\'s dinner'),
  makeExpense('2026-02-11', 155.00, 'Shopping', 'Clothing – H&M haul'),
  makeExpense('2026-02-14', 95.00, 'Entertainment', 'Concert tickets'),
  makeExpense('2026-02-16', 315.00, 'Bills', 'Electricity & internet bill'),
  makeExpense('2026-02-18', 1250.00, 'Bills', 'Monthly rent contribution'),
  makeExpense('2026-02-20', 43.20, 'Transportation', 'Lyft rides (4x)'),
  makeExpense('2026-02-22', 98.75, 'Food', 'Weekly groceries – Whole Foods'),
  makeExpense('2026-02-25', 29.99, 'Entertainment', 'Video game – Steam'),
  makeExpense('2026-02-28', 64.00, 'Shopping', 'Household supplies'),

  // March 2026 (partial – up to March 11)
  makeExpense('2026-03-01', 122.30, 'Food', 'Monthly grocery stock-up'),
  makeExpense('2026-03-03', 52.00, 'Transportation', 'Gas fill-up'),
  makeExpense('2026-03-05', 1250.00, 'Bills', 'Monthly rent contribution'),
  makeExpense('2026-03-06', 310.00, 'Bills', 'Electricity & internet bill'),
  makeExpense('2026-03-08', 88.00, 'Shopping', 'Birthday gift for a friend'),
  makeExpense('2026-03-10', 37.50, 'Food', 'Lunch out + coffee'),
  makeExpense('2026-03-11', 22.00, 'Entertainment', 'Book store'),
]
