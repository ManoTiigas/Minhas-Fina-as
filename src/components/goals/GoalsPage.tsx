import { useState } from 'react'
import { Plus, Target, Trophy, Calendar, Trash2, Edit3, PlusCircle } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { getGoalProgress } from '../../utils/calculations'
import { formatCurrency, formatDate } from '../../utils/formatters'
import type { Goal } from '../../types'

function GoalModal({
  goal, onSave, onClose,
}: {
  goal?: Goal | null; onSave: (data: Omit<Goal, 'id' | 'createdAt'>) => void; onClose: () => void
}) {
  const [name, setName] = useState(goal?.name ?? '')
  const [target, setTarget] = useState(goal ? String(goal.targetAmount) : '')
  const [current, setCurrent] = useState(goal ? String(goal.currentAmount) : '0')
  const [deadline, setDeadline] = useState(goal?.deadline ?? '')
  const [error, setError] = useState('')

  function handleSave() {
    if (!name.trim()) { setError('Informe o nome da meta'); return }
    if (!target || parseFloat(target) <= 0) { setError('Informe o valor alvo'); return }
    if (!deadline) { setError('Informe o prazo'); return }
    onSave({
      name: name.trim(),
      targetAmount: parseFloat(target),
      currentAmount: parseFloat(current) || 0,
      deadline,
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-5">{goal ? 'Editar meta' : 'Nova meta'}</h2>
        {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 mb-4 text-sm">{error}</div>}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nome da meta</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Reserva de emergência"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Valor alvo (R$)</label>
              <input
                type="number"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder="0,00"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Já guardado (R$)</label>
              <input
                type="number"
                value={current}
                onChange={(e) => setCurrent(e.target.value)}
                placeholder="0,00"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Prazo</label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              min={new Date().toISOString().slice(0, 10)}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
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

function ContributeModal({ goal, onClose }: { goal: Goal; onClose: () => void }) {
  const contributeToGoal = useStore((s) => s.contributeToGoal)
  const [amount, setAmount] = useState('')

  function handleContribute() {
    const val = parseFloat(amount)
    if (!val || val <= 0) return
    contributeToGoal(goal.id, val)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Adicionar contribuição</h2>
        <p className="text-sm text-gray-500 mb-5">Meta: <strong>{goal.name}</strong></p>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Valor (R$)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0,00"
            autoFocus
            className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="flex-1 border border-gray-200 py-2.5 rounded-lg text-gray-700 hover:bg-gray-50 transition">Cancelar</button>
          <button onClick={handleContribute} className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-2.5 rounded-lg font-medium transition">Contribuir</button>
        </div>
      </div>
    </div>
  )
}

export default function GoalsPage() {
  const { goals, addGoal, updateGoal, deleteGoal } = useStore((s) => ({
    goals: s.goals,
    addGoal: s.addGoal,
    updateGoal: s.updateGoal,
    deleteGoal: s.deleteGoal,
  }))

  const [showModal, setShowModal] = useState(false)
  const [editGoal, setEditGoal] = useState<Goal | null>(null)
  const [contributeGoal, setContributeGoal] = useState<Goal | null>(null)

  function handleSave(data: Omit<Goal, 'id' | 'createdAt'>) {
    if (editGoal) {
      updateGoal(editGoal.id, data)
    } else {
      addGoal(data)
    }
    setShowModal(false)
    setEditGoal(null)
  }

  const completed = goals.filter((g) => g.currentAmount >= g.targetAmount)
  const active = goals.filter((g) => g.currentAmount < g.targetAmount)

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Metas</h1>
          <p className="text-gray-500 text-sm">Objetivos de poupança e investimento</p>
        </div>
        <button
          onClick={() => { setEditGoal(null); setShowModal(true) }}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-medium transition"
        >
          <Plus size={16} /> Nova meta
        </button>
      </div>

      {goals.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm text-center py-16 text-gray-400">
          <Target size={48} className="mx-auto mb-3 opacity-30" />
          <p className="font-medium">Nenhuma meta criada</p>
          <p className="text-sm">Defina objetivos de poupança para alcançar seus sonhos</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...active, ...completed].map((goal) => {
            const { percent, remaining, daysLeft, monthlySuggested } = getGoalProgress(goal)
            const isDone = goal.currentAmount >= goal.targetAmount

            return (
              <div key={goal.id} className={`bg-white rounded-xl border shadow-sm p-5 ${isDone ? 'border-emerald-200 bg-emerald-50/30' : 'border-gray-100'}`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2">
                    {isDone
                      ? <Trophy size={20} className="text-amber-500" />
                      : <Target size={20} className="text-emerald-500" />}
                    <div>
                      <h3 className="font-semibold text-gray-800">{goal.name}</h3>
                      <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                        <Calendar size={11} />
                        Prazo: {formatDate(goal.deadline)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => { setEditGoal(goal); setShowModal(true) }}
                      className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      onClick={() => deleteGoal(goal.id)}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Progress */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-gray-600">{formatCurrency(goal.currentAmount)}</span>
                    <span className={`font-semibold ${isDone ? 'text-emerald-600' : 'text-gray-700'}`}>
                      {Math.round(percent)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5">
                    <div
                      className={`h-2.5 rounded-full transition-all ${isDone ? 'bg-amber-400' : 'bg-emerald-500'}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>Guardado</span>
                    <span>Meta: {formatCurrency(goal.targetAmount)}</span>
                  </div>
                </div>

                {isDone ? (
                  <div className="bg-amber-50 rounded-lg p-3 text-center">
                    <p className="text-amber-700 font-semibold text-sm flex items-center justify-center gap-1">
                      <Trophy size={14} /> Meta concluída!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="bg-emerald-50 rounded-lg p-3 text-sm">
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div>
                          <p className="font-bold text-emerald-700">{formatCurrency(remaining)}</p>
                          <p className="text-xs text-gray-500">Restante</p>
                        </div>
                        <div>
                          <p className="font-bold text-blue-600">{daysLeft}d</p>
                          <p className="text-xs text-gray-500">Dias restantes</p>
                        </div>
                        <div>
                          <p className="font-bold text-purple-600">{formatCurrency(monthlySuggested)}</p>
                          <p className="text-xs text-gray-500">Por mês</p>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => setContributeGoal(goal)}
                      className="w-full flex items-center justify-center gap-2 py-2 border border-emerald-200 text-emerald-700 rounded-lg text-sm font-medium hover:bg-emerald-50 transition"
                    >
                      <PlusCircle size={15} /> Adicionar contribuição
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {showModal && (
        <GoalModal
          goal={editGoal}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setEditGoal(null) }}
        />
      )}

      {contributeGoal && (
        <ContributeModal
          goal={contributeGoal}
          onClose={() => setContributeGoal(null)}
        />
      )}
    </div>
  )
}
