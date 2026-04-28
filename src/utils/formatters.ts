import type { Category } from '../types'

export function formatCurrency(amount: number, currency = 'BRL'): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency,
  }).format(amount)
}

export function formatDate(dateStr: string): string {
  return new Intl.DateTimeFormat('pt-BR').format(new Date(dateStr))
}

export function formatMonth(dateStr: string): string {
  return new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(new Date(dateStr))
}

export const CATEGORY_LABELS: Record<Category, string> = {
  salary: 'Salário',
  freelance: 'Freelance',
  investment: 'Investimentos',
  other_income: 'Outras Receitas',
  food: 'Alimentação',
  transport: 'Transporte',
  housing: 'Moradia',
  health: 'Saúde',
  education: 'Educação',
  leisure: 'Lazer',
  clothing: 'Roupas',
  utilities: 'Utilidades',
  subscriptions: 'Assinaturas',
  other_expense: 'Outras Despesas',
}

export const CATEGORY_COLORS: Record<Category, string> = {
  salary: '#22c55e',
  freelance: '#16a34a',
  investment: '#15803d',
  other_income: '#86efac',
  food: '#f97316',
  transport: '#3b82f6',
  housing: '#8b5cf6',
  health: '#ec4899',
  education: '#06b6d4',
  leisure: '#f59e0b',
  clothing: '#a855f7',
  utilities: '#6366f1',
  subscriptions: '#14b8a6',
  other_expense: '#94a3b8',
}

export const INCOME_CATEGORIES: Category[] = ['salary', 'freelance', 'investment', 'other_income']
export const EXPENSE_CATEGORIES: Category[] = [
  'food', 'transport', 'housing', 'health', 'education',
  'leisure', 'clothing', 'utilities', 'subscriptions', 'other_expense',
]

export function getAvailableCategories(type: 'income' | 'expense'): Category[] {
  return type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES
}

export const OBJECTIVE_LABELS: Record<string, string> = {
  save: 'Economizar dinheiro',
  debt_free: 'Sair das dívidas',
  invest: 'Começar a investir',
  control: 'Controlar gastos',
}
