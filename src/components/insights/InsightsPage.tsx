import { useMemo } from 'react'
import { Lightbulb, AlertTriangle, TrendingUp, Heart, BarChart2, CheckCircle } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { detectAnomalies, getFinancialHealthScore, getMonthlyExpenses, getMonthlyIncome, getExpensesByCategory, getBudgetUsage } from '../../utils/calculations'
import { formatCurrency, CATEGORY_LABELS } from '../../utils/formatters'
import type { Category } from '../../types'

function HealthGauge({ score }: { score: number }) {
  const color = score >= 75 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444'
  const label = score >= 75 ? 'Excelente' : score >= 50 ? 'Regular' : 'Atenção'

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 120 70" width="200" height="120">
        <path d="M10 60 A50 50 0 0 1 110 60" fill="none" stroke="#e5e7eb" strokeWidth="12" strokeLinecap="round" />
        <path
          d="M10 60 A50 50 0 0 1 110 60"
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${(score / 100) * 157} 157`}
        />
        <text x="60" y="58" textAnchor="middle" fontSize="22" fontWeight="bold" fill={color}>{score}</text>
        <text x="60" y="70" textAnchor="middle" fontSize="10" fill="#9ca3af">{label}</text>
      </svg>
    </div>
  )
}

export default function InsightsPage() {
  const { transactions, budgets, goals } = useStore((s) => ({
    transactions: s.transactions,
    budgets: s.budgets,
    goals: s.goals,
  }))

  const score = useMemo(() => getFinancialHealthScore(transactions, budgets, goals), [transactions, budgets, goals])
  const anomalies = useMemo(() => detectAnomalies(transactions), [transactions])
  const income = getMonthlyIncome(transactions)
  const expenses = getMonthlyExpenses(transactions)
  const savingsRate = income > 0 ? ((income - expenses) / income) * 100 : 0
  const categoryMap = getExpensesByCategory(transactions)
  const topCategory = Object.entries(categoryMap).sort((a, b) => b[1] - a[1])[0]

  const insights: Array<{ type: 'good' | 'warn' | 'tip'; title: string; description: string }> = []

  if (savingsRate >= 20) {
    insights.push({ type: 'good', title: 'Excelente taxa de poupança!', description: `Você economizou ${savingsRate.toFixed(0)}% da sua renda este mês. Continue assim!` })
  } else if (savingsRate > 0) {
    insights.push({ type: 'tip', title: 'Aumente sua taxa de poupança', description: `Você economizou ${savingsRate.toFixed(0)}% da renda. Tente chegar a 20% reduzindo gastos variáveis.` })
  } else if (income > 0) {
    insights.push({ type: 'warn', title: 'Gastos maiores que a renda!', description: `Suas despesas (${formatCurrency(expenses)}) superaram sua renda (${formatCurrency(income)}) este mês.` })
  }

  if (topCategory) {
    const [cat, val] = topCategory
    const pct = income > 0 ? (val / income) * 100 : 0
    if (pct > 40) {
      insights.push({ type: 'warn', title: `${CATEGORY_LABELS[cat as Category]} consome muito`, description: `${formatCurrency(val)} (${pct.toFixed(0)}% da renda) foi gasto em ${CATEGORY_LABELS[cat as Category]} este mês.` })
    } else {
      insights.push({ type: 'tip', title: `Categoria principal: ${CATEGORY_LABELS[cat as Category]}`, description: `${formatCurrency(val)} gastos, representando ${pct.toFixed(0)}% da sua renda mensal.` })
    }
  }

  if (goals.length === 0) {
    insights.push({ type: 'tip', title: 'Defina metas financeiras', description: 'Criar metas ajuda a manter o foco e a disciplina financeira. Que tal começar hoje?' })
  }

  if (budgets.length === 0) {
    insights.push({ type: 'tip', title: 'Configure orçamentos por categoria', description: 'Orçamentos mensais por categoria ajudam a controlar onde seu dinheiro vai.' })
  }

  if (score >= 80) {
    insights.push({ type: 'good', title: 'Saúde financeira sólida', description: 'Você está no caminho certo! Continue monitorando seus gastos e poupando regularmente.' })
  }

  const iconMap = { good: CheckCircle, warn: AlertTriangle, tip: Lightbulb }
  const colorMap = {
    good: 'bg-emerald-50 border-emerald-100 text-emerald-700',
    warn: 'bg-red-50 border-red-100 text-red-700',
    tip: 'bg-blue-50 border-blue-100 text-blue-700',
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Insights & Análise</h1>
        <p className="text-gray-500 text-sm">Tendências, anomalias e sugestões personalizadas</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Financial health */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <Heart size={18} className="text-red-500" />
            <h2 className="text-base font-semibold text-gray-800">Saúde Financeira</h2>
          </div>
          <HealthGauge score={score} />
          <div className="mt-2 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Taxa de poupança</span>
              <span className={`font-medium ${savingsRate >= 20 ? 'text-emerald-600' : savingsRate > 0 ? 'text-amber-600' : 'text-red-600'}`}>
                {savingsRate.toFixed(1)}%
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Orçamentos respeitados</span>
              <span className="font-medium text-gray-800">
                {budgets.filter((b) => !getBudgetUsage(b, transactions).exceeded).length}/{budgets.length}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Metas ativas</span>
              <span className="font-medium text-gray-800">{goals.filter(g => g.currentAmount < g.targetAmount).length}</span>
            </div>
          </div>
        </div>

        {/* Anomalies */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle size={18} className="text-amber-500" />
            <h2 className="text-base font-semibold text-gray-800">Gastos Atípicos</h2>
          </div>
          {anomalies.length === 0 ? (
            <div className="text-center py-6">
              <CheckCircle size={36} className="text-emerald-400 mx-auto mb-2" />
              <p className="text-gray-500 text-sm">Nenhum gasto atípico detectado</p>
              <p className="text-gray-400 text-xs">Seus gastos estão dentro do padrão histórico</p>
            </div>
          ) : (
            <div className="space-y-3">
              {anomalies.map((t) => (
                <div key={t.id} className="flex items-center gap-3 p-3 bg-amber-50 rounded-lg border border-amber-100">
                  <AlertTriangle size={16} className="text-amber-500 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{t.description}</p>
                    <p className="text-xs text-amber-600">{CATEGORY_LABELS[t.category]} · {t.date}</p>
                  </div>
                  <span className="text-sm font-bold text-amber-700 shrink-0">{formatCurrency(t.amount)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Monthly overview */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <div className="flex items-center gap-2 mb-4">
          <BarChart2 size={18} className="text-blue-500" />
          <h2 className="text-base font-semibold text-gray-800">Resumo do mês</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Receita', value: formatCurrency(income), color: 'text-emerald-600' },
            { label: 'Despesas', value: formatCurrency(expenses), color: 'text-red-500' },
            { label: 'Economia', value: formatCurrency(income - expenses), color: income >= expenses ? 'text-emerald-600' : 'text-red-500' },
            { label: 'Taxa poupança', value: `${savingsRate.toFixed(1)}%`, color: savingsRate >= 20 ? 'text-emerald-600' : 'text-amber-600' },
          ].map((item) => (
            <div key={item.label} className="text-center p-3 bg-gray-50 rounded-lg">
              <p className={`text-xl font-bold ${item.color}`}>{item.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{item.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Personalized insights */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp size={18} className="text-purple-500" />
          <h2 className="text-base font-semibold text-gray-800">Insights personalizados</h2>
        </div>
        <div className="space-y-3">
          {insights.map((insight, i) => {
            const Icon = iconMap[insight.type]
            return (
              <div key={i} className={`flex items-start gap-3 p-4 rounded-xl border ${colorMap[insight.type]}`}>
                <Icon size={18} className="mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-sm">{insight.title}</p>
                  <p className="text-xs opacity-80 mt-0.5">{insight.description}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
