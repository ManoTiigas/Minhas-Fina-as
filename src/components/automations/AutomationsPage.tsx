import { useState } from 'react'
import { Plus, RefreshCw, Tag, Trash2, Edit3, ToggleLeft, ToggleRight } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { formatCurrency, CATEGORY_LABELS, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../utils/formatters'
import type { RecurringTransaction, AutoRule, Category, TransactionType } from '../../types'

function RecurringModal({
  item, onSave, onClose,
}: { item?: RecurringTransaction | null; onSave: (d: Omit<RecurringTransaction, 'id'>) => void; onClose: () => void }) {
  const [type, setType] = useState<TransactionType>(item?.type ?? 'expense')
  const [amount, setAmount] = useState(item ? String(item.amount) : '')
  const [category, setCategory] = useState<Category>(item?.category ?? 'housing')
  const [description, setDescription] = useState(item?.description ?? '')
  const [frequency, setFrequency] = useState<RecurringTransaction['frequency']>(item?.frequency ?? 'monthly')
  const [nextDate, setNextDate] = useState(item?.nextDate ?? new Date().toISOString().slice(0, 10))

  function handleSave() {
    if (!amount || !description) return
    onSave({ type, amount: parseFloat(amount), category, description, frequency, nextDate, active: item?.active ?? true })
  }

  const cats = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-5">{item ? 'Editar recorrência' : 'Nova transação recorrente'}</h2>
        <div className="space-y-4">
          <div className="flex rounded-lg border border-gray-200 p-1">
            {(['expense', 'income'] as TransactionType[]).map((t) => (
              <button key={t} onClick={() => { setType(t); setCategory(t === 'income' ? 'salary' : 'housing') }}
                className={`flex-1 py-2 rounded-md text-sm font-medium transition ${type === t ? (t === 'expense' ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white') : 'text-gray-500'}`}>
                {t === 'expense' ? 'Despesa' : 'Receita'}
              </button>
            ))}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
            <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ex: Aluguel" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Valor (R$)</label>
              <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
              <select value={category} onChange={(e) => setCategory(e.target.value as Category)} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400">
                {cats.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Frequência</label>
              <select value={frequency} onChange={(e) => setFrequency(e.target.value as any)} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400">
                <option value="daily">Diária</option>
                <option value="weekly">Semanal</option>
                <option value="monthly">Mensal</option>
                <option value="yearly">Anual</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Próxima data</label>
              <input type="date" value={nextDate} onChange={(e) => setNextDate(e.target.value)} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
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

function RuleModal({ rule, onSave, onClose }: { rule?: AutoRule | null; onSave: (d: Omit<AutoRule, 'id'>) => void; onClose: () => void }) {
  const [keyword, setKeyword] = useState(rule?.keyword ?? '')
  const [category, setCategory] = useState<Category>(rule?.category ?? 'food')

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-5">{rule ? 'Editar regra' : 'Nova regra de categorização'}</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Palavra-chave</label>
            <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Ex: mercado, posto..." className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
            <p className="text-xs text-gray-400 mt-1">Se a descrição contiver esta palavra, a categoria será aplicada automaticamente</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
            <select value={category} onChange={(e) => setCategory(e.target.value as Category)} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400">
              {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
            </select>
          </div>
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="flex-1 border border-gray-200 py-2.5 rounded-lg text-gray-700 hover:bg-gray-50 transition">Cancelar</button>
          <button onClick={() => { if (keyword.trim()) { onSave({ keyword: keyword.trim(), category, active: true }); onClose() } }} className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-2.5 rounded-lg font-medium transition">Salvar</button>
        </div>
      </div>
    </div>
  )
}

const FREQ_LABELS: Record<RecurringTransaction['frequency'], string> = {
  daily: 'Diária', weekly: 'Semanal', monthly: 'Mensal', yearly: 'Anual',
}

export default function AutomationsPage() {
  const {
    recurringTransactions, addRecurring, updateRecurring, deleteRecurring,
    autoRules, addAutoRule, updateAutoRule, deleteAutoRule,
  } = useStore((s) => ({
    recurringTransactions: s.recurringTransactions,
    addRecurring: s.addRecurring,
    updateRecurring: s.updateRecurring,
    deleteRecurring: s.deleteRecurring,
    autoRules: s.autoRules,
    addAutoRule: s.addAutoRule,
    updateAutoRule: s.updateAutoRule,
    deleteAutoRule: s.deleteAutoRule,
  }))

  const [showRecurring, setShowRecurring] = useState(false)
  const [editRecurring, setEditRecurring] = useState<RecurringTransaction | null>(null)
  const [showRule, setShowRule] = useState(false)
  const [editRule, setEditRule] = useState<AutoRule | null>(null)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Automações</h1>
        <p className="text-gray-500 text-sm">Transações recorrentes e categorização automática</p>
      </div>

      {/* Recurring */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <RefreshCw size={18} className="text-emerald-500" />
            <h2 className="text-base font-semibold text-gray-800">Transações recorrentes</h2>
          </div>
          <button onClick={() => { setEditRecurring(null); setShowRecurring(true) }} className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-medium transition">
            <Plus size={13} /> Nova
          </button>
        </div>

        {recurringTransactions.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-6">Nenhuma transação recorrente configurada</p>
        ) : (
          <div className="divide-y divide-gray-50">
            {recurringTransactions.map((r) => (
              <div key={r.id} className="flex items-center gap-4 py-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${r.type === 'income' ? 'bg-emerald-50' : 'bg-red-50'}`}>
                  <RefreshCw size={16} className={r.type === 'income' ? 'text-emerald-500' : 'text-red-500'} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{r.description}</p>
                  <p className="text-xs text-gray-400">{CATEGORY_LABELS[r.category]} · {FREQ_LABELS[r.frequency]}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className={`text-sm font-semibold ${r.type === 'income' ? 'text-emerald-600' : 'text-red-500'}`}>
                    {r.type === 'income' ? '+' : '-'}{formatCurrency(r.amount)}
                  </p>
                  <p className="text-xs text-gray-400">Próx: {r.nextDate}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => updateRecurring(r.id, { active: !r.active })} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg transition">
                    {r.active ? <ToggleRight size={18} className="text-emerald-500" /> : <ToggleLeft size={18} />}
                  </button>
                  <button onClick={() => { setEditRecurring(r); setShowRecurring(true) }} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition"><Edit3 size={14} /></button>
                  <button onClick={() => deleteRecurring(r.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Auto rules */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Tag size={18} className="text-purple-500" />
            <h2 className="text-base font-semibold text-gray-800">Categorização automática</h2>
          </div>
          <button onClick={() => { setEditRule(null); setShowRule(true) }} className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-xs font-medium transition">
            <Plus size={13} /> Nova regra
          </button>
        </div>
        <p className="text-xs text-gray-400 mb-4">Quando a descrição de uma transação contém uma palavra-chave, a categoria é aplicada automaticamente via OCR e importação.</p>

        {autoRules.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-6">Nenhuma regra configurada</p>
        ) : (
          <div className="divide-y divide-gray-50">
            {autoRules.map((r) => (
              <div key={r.id} className="flex items-center gap-4 py-3">
                <div className="w-9 h-9 rounded-lg bg-purple-50 flex items-center justify-center">
                  <Tag size={16} className="text-purple-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800">"{r.keyword}"</p>
                  <p className="text-xs text-gray-400">→ {CATEGORY_LABELS[r.category]}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => updateAutoRule(r.id, { active: !r.active })} className="p-1.5 rounded-lg transition">
                    {r.active ? <ToggleRight size={18} className="text-emerald-500" /> : <ToggleLeft size={18} className="text-gray-400" />}
                  </button>
                  <button onClick={() => { setEditRule(r); setShowRule(true) }} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition"><Edit3 size={14} /></button>
                  <button onClick={() => deleteAutoRule(r.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showRecurring && (
        <RecurringModal
          item={editRecurring}
          onSave={(d) => { editRecurring ? updateRecurring(editRecurring.id, d) : addRecurring(d); setShowRecurring(false) }}
          onClose={() => { setShowRecurring(false); setEditRecurring(null) }}
        />
      )}
      {showRule && (
        <RuleModal
          rule={editRule}
          onSave={(d) => { editRule ? updateAutoRule(editRule.id, d) : addAutoRule(d); setShowRule(false) }}
          onClose={() => { setShowRule(false); setEditRule(null) }}
        />
      )}
    </div>
  )
}
