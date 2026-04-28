import type { Transaction, Budget, Goal } from '../types'
import { EXPENSE_CATEGORIES } from './formatters'

export function getTotalBalance(transactions: Transaction[]): number {
  return transactions.reduce((acc, t) => {
    return t.type === 'income' ? acc + t.amount : acc - t.amount
  }, 0)
}

export function getMonthlyIncome(transactions: Transaction[], month?: string): number {
  const target = month ?? new Date().toISOString().slice(0, 7)
  return transactions
    .filter(t => t.type === 'income' && t.date.startsWith(target))
    .reduce((acc, t) => acc + t.amount, 0)
}

export function getMonthlyExpenses(transactions: Transaction[], month?: string): number {
  const target = month ?? new Date().toISOString().slice(0, 7)
  return transactions
    .filter(t => t.type === 'expense' && t.date.startsWith(target))
    .reduce((acc, t) => acc + t.amount, 0)
}

export function getExpensesByCategory(transactions: Transaction[], month?: string) {
  const target = month ?? new Date().toISOString().slice(0, 7)
  const expenses = transactions.filter(t => t.type === 'expense' && t.date.startsWith(target))
  const map: Record<string, number> = {}
  for (const t of expenses) {
    map[t.category] = (map[t.category] ?? 0) + t.amount
  }
  return map
}

export function getBudgetUsage(budget: Budget, transactions: Transaction[]) {
  const now = new Date()
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const spent = transactions
    .filter(t => t.type === 'expense' && t.category === budget.category && t.date.startsWith(month))
    .reduce((acc, t) => acc + t.amount, 0)
  const percent = budget.limit > 0 ? (spent / budget.limit) * 100 : 0
  return { spent, percent: Math.min(percent, 100), exceeded: spent > budget.limit }
}

export function getGoalProgress(goal: Goal) {
  const percent = goal.targetAmount > 0
    ? Math.min((goal.currentAmount / goal.targetAmount) * 100, 100)
    : 0
  const remaining = Math.max(goal.targetAmount - goal.currentAmount, 0)
  const daysLeft = Math.max(
    Math.ceil((new Date(goal.deadline).getTime() - Date.now()) / 86400000),
    0,
  )
  const monthsLeft = Math.max(Math.ceil(daysLeft / 30), 1)
  const monthlySuggested = remaining / monthsLeft
  return { percent, remaining, daysLeft, monthsLeft, monthlySuggested }
}

export function getLast6MonthsData(transactions: Transaction[]) {
  const months: Array<{ month: string; label: string; income: number; expense: number }> = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date()
    d.setMonth(d.getMonth() - i)
    const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const label = d.toLocaleDateString('pt-BR', { month: 'short' })
    const income = getMonthlyIncome(transactions, month)
    const expense = getMonthlyExpenses(transactions, month)
    months.push({ month, label, income, expense })
  }
  return months
}

export function detectAnomalies(transactions: Transaction[]): Transaction[] {
  const byCategory: Record<string, number[]> = {}
  const now = new Date()

  for (let i = 2; i >= 0; i--) {
    const d = new Date(now)
    d.setMonth(d.getMonth() - i)
    const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const expenses = transactions.filter(t => t.type === 'expense' && t.date.startsWith(month))
    for (const t of expenses) {
      byCategory[t.category] = byCategory[t.category] ?? []
      byCategory[t.category].push(t.amount)
    }
  }

  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const currentExpenses = transactions.filter(t => t.type === 'expense' && t.date.startsWith(currentMonth))

  return currentExpenses.filter(t => {
    const history = byCategory[t.category] ?? []
    if (history.length < 2) return false
    const avg = history.reduce((a, b) => a + b, 0) / history.length
    return t.amount > avg * 1.8
  })
}

export function getFinancialHealthScore(transactions: Transaction[], budgets: Budget[], goals: Goal[]): number {
  let score = 50

  const income = getMonthlyIncome(transactions)
  const expenses = getMonthlyExpenses(transactions)
  if (income > 0) {
    const savingsRate = (income - expenses) / income
    score += Math.min(savingsRate * 30, 30)
  }

  const budgetViolations = budgets.filter(b => {
    const { exceeded } = getBudgetUsage(b, transactions)
    return exceeded
  })
  score -= budgetViolations.length * 5

  const activeGoals = goals.filter(g => g.currentAmount < g.targetAmount)
  if (activeGoals.length > 0) score += 10

  const hasExpenseCategories = EXPENSE_CATEGORIES.some(c =>
    transactions.some(t => t.category === c),
  )
  if (hasExpenseCategories) score += 10

  return Math.max(0, Math.min(100, Math.round(score)))
}
