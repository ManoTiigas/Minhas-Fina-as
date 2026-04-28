export type TransactionType = 'income' | 'expense'

export type Category =
  | 'salary' | 'freelance' | 'investment' | 'other_income'
  | 'food' | 'transport' | 'housing' | 'health' | 'education'
  | 'leisure' | 'clothing' | 'utilities' | 'subscriptions' | 'other_expense'

export interface Transaction {
  id: string
  type: TransactionType
  amount: number
  category: Category
  description: string
  date: string
  note?: string
  isRecurring?: boolean
  recurringId?: string
  accountId?: string
}

export interface Budget {
  id: string
  category: Category
  limit: number
  period: 'monthly' | 'weekly'
  alertPercent: number
}

export interface Goal {
  id: string
  name: string
  targetAmount: number
  currentAmount: number
  deadline: string
  createdAt: string
}

export interface RecurringTransaction {
  id: string
  type: TransactionType
  amount: number
  category: Category
  description: string
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly'
  nextDate: string
  active: boolean
}

export interface Account {
  id: string
  name: string
  type: 'checking' | 'savings' | 'credit' | 'investment'
  balance: number
  creditLimit?: number
  dueDay?: number
}

export interface User {
  id: string
  name: string
  email: string
  objective: 'save' | 'debt_free' | 'invest' | 'control'
  estimatedIncome: number
  currency: string
  theme: 'light' | 'dark' | 'auto'
  notificationsEnabled: boolean
}

export interface Notification {
  id: string
  type: 'budget_alert' | 'goal_reached' | 'anomaly' | 'due_date' | 'tip'
  message: string
  date: string
  read: boolean
}

export interface AutoRule {
  id: string
  keyword: string
  category: Category
  active: boolean
}
