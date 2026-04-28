import { Link } from 'react-router-dom'
import {
  TrendingUp, TrendingDown, Wallet, AlertTriangle,
  ArrowUpRight, ArrowDownRight, ChevronRight, Bell,
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { useStore } from '../../store/useStore'
import {
  getTotalBalance, getMonthlyIncome, getMonthlyExpenses,
  getLast6MonthsData, getBudgetUsage,
} from '../../utils/calculations'
import { formatCurrency, formatDate, CATEGORY_LABELS } from '../../utils/formatters'

function StatCard({
  label, value, icon: Icon, trend, trendValue, color,
}: {
  label: string; value: string; icon: React.ElementType
  trend?: 'up' | 'down'; trendValue?: string; color: string
}) {
  return (
    <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-gray-500">{label}</span>
        <div className={`p-2 rounded-lg ${color}`}>
          <Icon size={18} />
        </div>
      </div>
      <p className="text-2xl font-bold text-gray-800 mb-1">{value}</p>
      {trend && trendValue && (
        <div className={`flex items-center gap-1 text-xs font-medium ${trend === 'up' ? 'text-emerald-600' : 'text-red-500'}`}>
          {trend === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {trendValue} vs mês anterior
        </div>
      )}
    </div>
  )
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white rounded-lg shadow-lg border border-gray-100 p-3 text-xs">
      <p className="font-semibold text-gray-700 mb-1">{label}</p>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-gray-500">{p.name === 'income' ? 'Receita' : 'Despesa'}:</span>
          <span className="font-medium">{formatCurrency(p.value)}</span>
        </div>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const { transactions, budgets, notifications, markNotificationRead } = useStore((s) => ({
    transactions: s.transactions,
    budgets: s.budgets,
    notifications: s.notifications,
    markNotificationRead: s.markNotificationRead,
  }))

  const chartData = getLast6MonthsData(transactions)
  const balance = getTotalBalance(transactions)
  const income = getMonthlyIncome(transactions)
  const expenses = getMonthlyExpenses(transactions)

  const prevMonth = new Date()
  prevMonth.setMonth(prevMonth.getMonth() - 1)
  const prevStr = `${prevMonth.getFullYear()}-${String(prevMonth.getMonth() + 1).padStart(2, '0')}`
  const prevIncome = getMonthlyIncome(transactions, prevStr)
  const prevExpenses = getMonthlyExpenses(transactions, prevStr)

  const incomeDiff = prevIncome > 0 ? Math.round(((income - prevIncome) / prevIncome) * 100) : 0
  const expensesDiff = prevExpenses > 0 ? Math.round(((expenses - prevExpenses) / prevExpenses) * 100) : 0

  const recentTransactions = transactions.slice(0, 5)
  const unreadNotifications = notifications.filter((n) => !n.read).slice(0, 3)
  const budgetAlerts = budgets
    .map((b) => ({ budget: b, ...getBudgetUsage(b, transactions) }))
    .filter(({ percent }) => percent >= 75)
    .slice(0, 3)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-500 text-sm">Visão geral das suas finanças</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Saldo total"
          value={formatCurrency(balance)}
          icon={Wallet}
          color="bg-emerald-100 text-emerald-600"
        />
        <StatCard
          label="Receitas do mês"
          value={formatCurrency(income)}
          icon={TrendingUp}
          color="bg-blue-100 text-blue-600"
          trend={incomeDiff >= 0 ? 'up' : 'down'}
          trendValue={`${Math.abs(incomeDiff)}%`}
        />
        <StatCard
          label="Despesas do mês"
          value={formatCurrency(expenses)}
          icon={TrendingDown}
          color="bg-red-100 text-red-600"
          trend={expensesDiff <= 0 ? 'up' : 'down'}
          trendValue={`${Math.abs(expensesDiff)}%`}
        />
        <StatCard
          label="Economia do mês"
          value={formatCurrency(income - expenses)}
          icon={income - expenses >= 0 ? TrendingUp : TrendingDown}
          color={income - expenses >= 0 ? 'bg-emerald-100 text-emerald-600' : 'bg-orange-100 text-orange-600'}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="xl:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h2 className="text-base font-semibold text-gray-800 mb-4">Últimos 6 meses</h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="income" stroke="#10b981" strokeWidth={2} fill="url(#incomeGrad)" />
              <Area type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2} fill="url(#expenseGrad)" />
            </AreaChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-2 justify-end">
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <div className="w-3 h-1 rounded bg-emerald-500" /> Receita
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <div className="w-3 h-1 rounded bg-red-500" /> Despesa
            </div>
          </div>
        </div>

        {/* Alerts */}
        <div className="space-y-4">
          {/* Notifications */}
          {unreadNotifications.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-gray-800 flex items-center gap-1.5">
                  <Bell size={15} className="text-emerald-500" /> Alertas
                </h2>
              </div>
              <div className="space-y-2">
                {unreadNotifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => markNotificationRead(n.id)}
                    className="flex items-start gap-2 p-2 bg-amber-50 rounded-lg cursor-pointer hover:bg-amber-100 transition"
                  >
                    <AlertTriangle size={14} className="text-amber-500 mt-0.5 shrink-0" />
                    <span className="text-xs text-gray-700">{n.message}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Budget alerts */}
          {budgetAlerts.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-gray-800">Orçamentos</h2>
                <Link to="/budgets" className="text-xs text-emerald-600 hover:underline flex items-center gap-0.5">
                  Ver todos <ChevronRight size={12} />
                </Link>
              </div>
              <div className="space-y-3">
                {budgetAlerts.map(({ budget, spent, percent, exceeded }) => (
                  <div key={budget.id}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-600">{CATEGORY_LABELS[budget.category]}</span>
                      <span className={`font-medium ${exceeded ? 'text-red-600' : 'text-amber-600'}`}>
                        {Math.round(percent)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full transition-all ${exceeded ? 'bg-red-500' : 'bg-amber-400'}`}
                        style={{ width: `${Math.min(percent, 100)}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-gray-400 mt-0.5">
                      <span>{formatCurrency(spent)}</span>
                      <span>{formatCurrency(budget.limit)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent transactions */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-800">Transações recentes</h2>
          <Link to="/transactions" className="text-sm text-emerald-600 hover:underline flex items-center gap-0.5">
            Ver todas <ChevronRight size={14} />
          </Link>
        </div>
        <div className="divide-y divide-gray-50">
          {recentTransactions.map((t) => (
            <div key={t.id} className="flex items-center gap-4 py-3">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${t.type === 'income' ? 'bg-emerald-50' : 'bg-red-50'}`}>
                {t.type === 'income'
                  ? <ArrowUpRight size={18} className="text-emerald-500" />
                  : <ArrowDownRight size={18} className="text-red-500" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{t.description}</p>
                <p className="text-xs text-gray-400">{CATEGORY_LABELS[t.category]} · {formatDate(t.date)}</p>
              </div>
              <span className={`text-sm font-semibold ${t.type === 'income' ? 'text-emerald-600' : 'text-red-500'}`}>
                {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
