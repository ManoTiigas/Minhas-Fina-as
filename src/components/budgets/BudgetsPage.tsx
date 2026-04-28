import { useState } from 'react'
import { Plus, AlertTriangle, CheckCircle, Trash2, Edit3 } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { getBudgetUsage } from '../../utils/calculations'
import { formatCurrency, CATEGORY_LABELS, EXPENSE_CATEGORIES } from '../../utils/formatters'
import type { Budget, Category } from '../../types'

function BudgetForm({
  budget, onSave, onClose,
}: {
  budget?: Budget | null; onSave: (data: Omit<Budget, 'id'>) => void; onClose: () => void
}) {
  const [category, setCategory] = useState<Category>(budget?.category ?? 'food')
  const [limit, setLimit] = useState(budget ? String(budget.limit) : '')
  const [alertPercent, setAlertPercent] = useState(budget ? String(budget.alertPercent) : '80')
  const [period, setPeriod] = useState<Budget['period']>(budget?.period ?? 'monthly')

  function handleSave() {
    if (!limit || parseFloat(limit) <= 0) return
    onSave({ category, limit: parseFloat(limit), period, alertPercent: parseInt(alertPercent) })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-5">
          {budget ? 'Editar orçamento' : 'Novo orçamento'}
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Limite (R$)</label>
              <input
                type="number"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                placeholder="0,00"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Período</label>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value as Budget['period'])}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              >
                <option value="monthly">Mensal</option>
                <option value="weekly">Semanal</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Alerta em {alertPercent}% do limite
            </label>
            <input
              type="range"
              min="50"
              max="100"
              value={alertPercent}
              onChange={(e) => setAlertPercent(e.target.value)}
              className="w-full accent-emerald-500"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-0.5">
              <span>50%</span><span>100%</span>
            </div>
          </div>
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="flex-1 border border-gray-200 py-2.5 rounded-lg text-gray-700 hover:bg-gray-50 transition">Cancelar</button>
          <button onClick={handleSave} className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-2.5 rounded-lg font-medium transition">Salvar</button>
        </div>
      </div>
    </div>
  )
}

export default function BudgetsPage() {
  const { budgets, transactions, addBudget, updateBudget, deleteBudget } = useStore((s) => ({
    budgets: s.budgets,
    transactions: s.transactions,
    addBudget: s.addBudget,
    updateBudget: s.updateBudget,
    deleteBudget: s.deleteBudget,
  }))

  const [showForm, setShowForm] = useState(false)
  const [editBudget, setEditBudget] = useState<Budget | null>(null)

  function handleSave(data: Omit<Budget, 'id'>) {
    if (editBudget) {
      updateBudget(editBudget.id, data)
    } else {
      addBudget(data)
    }
    setShowForm(false)
    setEditBudget(null)
  }

  const totalLimit = budgets.reduce((acc, b) => acc + b.limit, 0)
  const totalSpent = budgets.reduce((acc, b) => acc + getBudgetUsage(b, transactions).spent, 0)
  const exceededCount = budgets.filter((b) => getBudgetUsage(b, transactions).exceeded).length

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Orçamentos</h1>
          <p className="text-gray-500 text-sm">Gerencie seus limites por categoria</p>
        </div>
        <button
          onClick={() => { setEditBudget(null); setShowForm(true) }}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-medium transition"
        >
          <Plus size={16} /> Novo orçamento
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center">
          <p className="text-2xl font-bold text-gray-800">{budgets.length}</p>
          <p className="text-xs text-gray-500 mt-0.5">Orçamentos ativos</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center">
          <p className="text-2xl font-bold text-blue-600">{formatCurrency(totalLimit)}</p>
          <p className="text-xs text-gray-500 mt-0.5">Limite total mensal</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center">
          <p className={`text-2xl font-bold ${exceededCount > 0 ? 'text-red-500' : 'text-emerald-600'}`}>
            {exceededCount}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">Limites ultrapassados</p>
        </div>
      </div>

      {budgets.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm text-center py-12 text-gray-400">
          <p className="font-medium">Nenhum orçamento criado</p>
          <p className="text-sm">Crie limites por categoria para controlar seus gastos</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {budgets.map((budget) => {
            const { spent, percent, exceeded } = getBudgetUsage(budget, transactions)
            const isAlert = percent >= budget.alertPercent && !exceeded

            return (
              <div key={budget.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-gray-800">{CATEGORY_LABELS[budget.category]}</h3>
                    <p className="text-xs text-gray-400 mt-0.5 capitalize">{budget.period === 'monthly' ? 'Mensal' : 'Semanal'}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    {exceeded && <AlertTriangle size={16} className="text-red-500" />}
                    {isAlert && <AlertTriangle size={16} className="text-amber-500" />}
                    {!exceeded && !isAlert && <CheckCircle size={16} className="text-emerald-500" />}
                    <button
                      onClick={() => { setEditBudget(budget); setShowForm(true) }}
                      className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      onClick={() => deleteBudget(budget.id)}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-gray-600">Gasto: <strong>{formatCurrency(spent)}</strong></span>
                    <span className={`font-semibold ${exceeded ? 'text-red-600' : isAlert ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {Math.round(percent)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5">
                    <div
                      className={`h-2.5 rounded-full transition-all ${exceeded ? 'bg-red-500' : isAlert ? 'bg-amber-400' : 'bg-emerald-500'}`}
                      style={{ width: `${Math.min(percent, 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>{formatCurrency(spent)} gastos</span>
                    <span>Limite: {formatCurrency(budget.limit)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {exceeded && (
                    <span className="text-xs bg-red-50 text-red-600 px-2 py-1 rounded-full font-medium flex items-center gap-1">
                      <AlertTriangle size={11} /> Limite ultrapassado em {formatCurrency(spent - budget.limit)}
                    </span>
                  )}
                  {isAlert && !exceeded && (
                    <span className="text-xs bg-amber-50 text-amber-600 px-2 py-1 rounded-full font-medium flex items-center gap-1">
                      <AlertTriangle size={11} /> Alerta: {Math.round(percent)}% do limite
                    </span>
                  )}
                  {!exceeded && !isAlert && (
                    <span className="text-xs bg-emerald-50 text-emerald-600 px-2 py-1 rounded-full font-medium">
                      Dentro do limite
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Total usage */}
      {budgets.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h2 className="text-base font-semibold text-gray-800 mb-3">Resumo total</h2>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="w-full bg-gray-100 rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all ${totalSpent > totalLimit ? 'bg-red-500' : 'bg-emerald-500'}`}
                  style={{ width: `${Math.min((totalSpent / Math.max(totalLimit, 1)) * 100, 100)}%` }}
                />
              </div>
            </div>
            <span className="text-sm font-medium text-gray-700 whitespace-nowrap">
              {formatCurrency(totalSpent)} / {formatCurrency(totalLimit)}
            </span>
          </div>
        </div>
      )}

      {showForm && (
        <BudgetForm
          budget={editBudget}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditBudget(null) }}
        />
      )}
    </div>
  )
}
