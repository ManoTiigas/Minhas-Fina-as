import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  Transaction, Budget, Goal, RecurringTransaction,
  Account, User, Notification, AutoRule,
} from '../types'

function id() {
  return Math.random().toString(36).slice(2)
}

function dateStr(offset = 0) {
  const d = new Date()
  d.setDate(d.getDate() - offset)
  return d.toISOString().slice(0, 10)
}

function monthStr(monthOffset = 0, day = 15) {
  const d = new Date()
  d.setMonth(d.getMonth() - monthOffset)
  d.setDate(day)
  return d.toISOString().slice(0, 10)
}

const SEED_TRANSACTIONS: Transaction[] = [
  { id: id(), type: 'income', amount: 5500, category: 'salary', description: 'Salário mensal', date: monthStr(0, 5) },
  { id: id(), type: 'income', amount: 800, category: 'freelance', description: 'Projeto web', date: monthStr(0, 10) },
  { id: id(), type: 'expense', amount: 1200, category: 'housing', description: 'Aluguel', date: monthStr(0, 5) },
  { id: id(), type: 'expense', amount: 450, category: 'food', description: 'Supermercado', date: monthStr(0, 8) },
  { id: id(), type: 'expense', amount: 120, category: 'transport', description: 'Combustível', date: monthStr(0, 12) },
  { id: id(), type: 'expense', amount: 89, category: 'subscriptions', description: 'Netflix/Spotify', date: monthStr(0, 3) },
  { id: id(), type: 'expense', amount: 200, category: 'health', description: 'Plano de saúde', date: monthStr(0, 5) },
  { id: id(), type: 'expense', amount: 350, category: 'leisure', description: 'Restaurante', date: monthStr(0, 18) },
  { id: id(), type: 'income', amount: 5500, category: 'salary', description: 'Salário mensal', date: monthStr(1, 5) },
  { id: id(), type: 'expense', amount: 1200, category: 'housing', description: 'Aluguel', date: monthStr(1, 5) },
  { id: id(), type: 'expense', amount: 380, category: 'food', description: 'Supermercado', date: monthStr(1, 10) },
  { id: id(), type: 'expense', amount: 95, category: 'transport', description: 'Combustível', date: monthStr(1, 15) },
  { id: id(), type: 'income', amount: 5500, category: 'salary', description: 'Salário mensal', date: monthStr(2, 5) },
  { id: id(), type: 'expense', amount: 1200, category: 'housing', description: 'Aluguel', date: monthStr(2, 5) },
  { id: id(), type: 'expense', amount: 520, category: 'food', description: 'Supermercado + restaurantes', date: monthStr(2, 10) },
  { id: id(), type: 'expense', amount: 150, category: 'clothing', description: 'Roupas', date: monthStr(2, 20) },
  { id: id(), type: 'income', amount: 5500, category: 'salary', description: 'Salário mensal', date: monthStr(3, 5) },
  { id: id(), type: 'expense', amount: 1200, category: 'housing', description: 'Aluguel', date: monthStr(3, 5) },
  { id: id(), type: 'expense', amount: 410, category: 'food', description: 'Supermercado', date: monthStr(3, 8) },
  { id: id(), type: 'income', amount: 5500, category: 'salary', description: 'Salário mensal', date: monthStr(4, 5) },
  { id: id(), type: 'expense', amount: 1200, category: 'housing', description: 'Aluguel', date: monthStr(4, 5) },
  { id: id(), type: 'expense', amount: 390, category: 'food', description: 'Supermercado', date: monthStr(4, 8) },
  { id: id(), type: 'income', amount: 5500, category: 'salary', description: 'Salário mensal', date: monthStr(5, 5) },
  { id: id(), type: 'expense', amount: 1200, category: 'housing', description: 'Aluguel', date: monthStr(5, 5) },
  { id: id(), type: 'expense', amount: 430, category: 'food', description: 'Supermercado', date: monthStr(5, 8) },
]

const SEED_BUDGETS: Budget[] = [
  { id: id(), category: 'food', limit: 600, period: 'monthly', alertPercent: 80 },
  { id: id(), category: 'transport', limit: 200, period: 'monthly', alertPercent: 80 },
  { id: id(), category: 'leisure', limit: 300, period: 'monthly', alertPercent: 75 },
  { id: id(), category: 'subscriptions', limit: 150, period: 'monthly', alertPercent: 90 },
]

const SEED_GOALS: Goal[] = [
  { id: id(), name: 'Reserva de emergência', targetAmount: 20000, currentAmount: 8000, deadline: '2026-12-31', createdAt: monthStr(3) },
  { id: id(), name: 'Viagem Europa', targetAmount: 15000, currentAmount: 3000, deadline: '2027-06-30', createdAt: monthStr(2) },
]

const SEED_RECURRING: RecurringTransaction[] = [
  { id: id(), type: 'income', amount: 5500, category: 'salary', description: 'Salário mensal', frequency: 'monthly', nextDate: monthStr(-1, 5), active: true },
  { id: id(), type: 'expense', amount: 1200, category: 'housing', description: 'Aluguel', frequency: 'monthly', nextDate: monthStr(-1, 5), active: true },
  { id: id(), type: 'expense', amount: 89, category: 'subscriptions', description: 'Netflix/Spotify', frequency: 'monthly', nextDate: monthStr(-1, 3), active: true },
]

const SEED_ACCOUNTS: Account[] = [
  { id: id(), name: 'Conta Corrente', type: 'checking', balance: 4200 },
  { id: id(), name: 'Poupança', type: 'savings', balance: 8000 },
  { id: id(), name: 'Cartão Nubank', type: 'credit', balance: -650, creditLimit: 5000, dueDay: 10 },
]

const SEED_NOTIFICATIONS: Notification[] = [
  { id: id(), type: 'budget_alert', message: 'Orçamento de Lazer atingiu 85% do limite', date: dateStr(1), read: false },
  { id: id(), type: 'tip', message: 'Você economizou R$ 650 a mais este mês. Considere investir!', date: dateStr(2), read: false },
]

const SEED_RULES: AutoRule[] = [
  { id: id(), keyword: 'mercado', category: 'food', active: true },
  { id: id(), keyword: 'posto', category: 'transport', active: true },
  { id: id(), keyword: 'netflix', category: 'subscriptions', active: true },
  { id: id(), keyword: 'spotify', category: 'subscriptions', active: true },
  { id: id(), keyword: 'aluguel', category: 'housing', active: true },
]

interface State {
  isAuthenticated: boolean
  user: User | null
  transactions: Transaction[]
  budgets: Budget[]
  goals: Goal[]
  recurringTransactions: RecurringTransaction[]
  accounts: Account[]
  notifications: Notification[]
  autoRules: AutoRule[]

  login: (email: string, name?: string) => void
  logout: () => void
  setUser: (updates: Partial<User>) => void

  addTransaction: (t: Omit<Transaction, 'id'>) => void
  updateTransaction: (id: string, updates: Partial<Transaction>) => void
  deleteTransaction: (id: string) => void

  addBudget: (b: Omit<Budget, 'id'>) => void
  updateBudget: (id: string, updates: Partial<Budget>) => void
  deleteBudget: (id: string) => void

  addGoal: (g: Omit<Goal, 'id' | 'createdAt'>) => void
  updateGoal: (id: string, updates: Partial<Goal>) => void
  deleteGoal: (id: string) => void
  contributeToGoal: (id: string, amount: number) => void

  addRecurring: (r: Omit<RecurringTransaction, 'id'>) => void
  updateRecurring: (id: string, updates: Partial<RecurringTransaction>) => void
  deleteRecurring: (id: string) => void

  addAccount: (a: Omit<Account, 'id'>) => void
  updateAccount: (id: string, updates: Partial<Account>) => void
  deleteAccount: (id: string) => void

  addAutoRule: (r: Omit<AutoRule, 'id'>) => void
  updateAutoRule: (id: string, updates: Partial<AutoRule>) => void
  deleteAutoRule: (id: string) => void

  markNotificationRead: (id: string) => void
  addNotification: (n: Omit<Notification, 'id'>) => void
  clearNotifications: () => void
}

export const useStore = create<State>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      user: null,
      transactions: SEED_TRANSACTIONS,
      budgets: SEED_BUDGETS,
      goals: SEED_GOALS,
      recurringTransactions: SEED_RECURRING,
      accounts: SEED_ACCOUNTS,
      notifications: SEED_NOTIFICATIONS,
      autoRules: SEED_RULES,

      login: (email, name) =>
        set((s) => ({
          isAuthenticated: true,
          user: s.user ?? {
            id: id(),
            name: name ?? email.split('@')[0],
            email,
            objective: 'control',
            estimatedIncome: 5500,
            currency: 'BRL',
            theme: 'light',
            notificationsEnabled: true,
          },
        })),

      logout: () => set({ isAuthenticated: false }),

      setUser: (updates) =>
        set((s) => ({ user: s.user ? { ...s.user, ...updates } : s.user })),

      addTransaction: (t) =>
        set((s) => ({ transactions: [{ ...t, id: id() }, ...s.transactions] })),

      updateTransaction: (tid, updates) =>
        set((s) => ({
          transactions: s.transactions.map((t) => (t.id === tid ? { ...t, ...updates } : t)),
        })),

      deleteTransaction: (tid) =>
        set((s) => ({ transactions: s.transactions.filter((t) => t.id !== tid) })),

      addBudget: (b) =>
        set((s) => ({ budgets: [...s.budgets, { ...b, id: id() }] })),

      updateBudget: (bid, updates) =>
        set((s) => ({
          budgets: s.budgets.map((b) => (b.id === bid ? { ...b, ...updates } : b)),
        })),

      deleteBudget: (bid) =>
        set((s) => ({ budgets: s.budgets.filter((b) => b.id !== bid) })),

      addGoal: (g) =>
        set((s) => ({
          goals: [...s.goals, { ...g, id: id(), createdAt: new Date().toISOString().slice(0, 10) }],
        })),

      updateGoal: (gid, updates) =>
        set((s) => ({
          goals: s.goals.map((g) => (g.id === gid ? { ...g, ...updates } : g)),
        })),

      deleteGoal: (gid) =>
        set((s) => ({ goals: s.goals.filter((g) => g.id !== gid) })),

      contributeToGoal: (gid, amount) =>
        set((s) => ({
          goals: s.goals.map((g) =>
            g.id === gid
              ? { ...g, currentAmount: Math.min(g.currentAmount + amount, g.targetAmount) }
              : g,
          ),
        })),

      addRecurring: (r) =>
        set((s) => ({ recurringTransactions: [...s.recurringTransactions, { ...r, id: id() }] })),

      updateRecurring: (rid, updates) =>
        set((s) => ({
          recurringTransactions: s.recurringTransactions.map((r) =>
            r.id === rid ? { ...r, ...updates } : r,
          ),
        })),

      deleteRecurring: (rid) =>
        set((s) => ({
          recurringTransactions: s.recurringTransactions.filter((r) => r.id !== rid),
        })),

      addAccount: (a) =>
        set((s) => ({ accounts: [...s.accounts, { ...a, id: id() }] })),

      updateAccount: (aid, updates) =>
        set((s) => ({
          accounts: s.accounts.map((a) => (a.id === aid ? { ...a, ...updates } : a)),
        })),

      deleteAccount: (aid) =>
        set((s) => ({ accounts: s.accounts.filter((a) => a.id !== aid) })),

      addAutoRule: (r) =>
        set((s) => ({ autoRules: [...s.autoRules, { ...r, id: id() }] })),

      updateAutoRule: (rid, updates) =>
        set((s) => ({
          autoRules: s.autoRules.map((r) => (r.id === rid ? { ...r, ...updates } : r)),
        })),

      deleteAutoRule: (rid) =>
        set((s) => ({ autoRules: s.autoRules.filter((r) => r.id !== rid) })),

      markNotificationRead: (nid) =>
        set((s) => ({
          notifications: s.notifications.map((n) => (n.id === nid ? { ...n, read: true } : n)),
        })),

      addNotification: (n) =>
        set((s) => ({
          notifications: [{ ...n, id: id() }, ...s.notifications],
        })),

      clearNotifications: () =>
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, read: true })),
        })),
    }),
    { name: 'minhas-financas-store' },
  ),
)
