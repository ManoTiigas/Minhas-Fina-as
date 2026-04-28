import { useState } from 'react'
import { X } from 'lucide-react'
import { useStore } from '../../store/useStore'
import type { Transaction, Category, TransactionType } from '../../types'
import { CATEGORY_LABELS, getAvailableCategories } from '../../utils/formatters'

interface Props {
  transaction: Transaction | null
  onClose: () => void
  prefill?: Partial<Transaction>
}

export default function TransactionModal({ transaction, onClose, prefill }: Props) {
  const { addTransaction, updateTransaction } = useStore((s) => ({
    addTransaction: s.addTransaction,
    updateTransaction: s.updateTransaction,
  }))

  const isEdit = !!transaction
  const [type, setType] = useState<TransactionType>(transaction?.type ?? prefill?.type ?? 'expense')
  const [amount, setAmount] = useState(transaction ? String(transaction.amount) : prefill?.amount ? String(prefill.amount) : '')
  const [category, setCategory] = useState<Category>(transaction?.category ?? prefill?.category ?? 'food')
  const [description, setDescription] = useState(transaction?.description ?? prefill?.description ?? '')
  const [date, setDate] = useState(transaction?.date ?? new Date().toISOString().slice(0, 10))
  const [note, setNote] = useState(transaction?.note ?? '')
  const [error, setError] = useState('')

  const categories = getAvailableCategories(type)

  function handleSave() {
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      setError('Informe um valor válido')
      return
    }
    if (!description.trim()) { setError('Informe uma descrição'); return }

    const data = {
      type,
      amount: parseFloat(amount),
      category,
      description: description.trim(),
      date,
      note: note.trim() || undefined,
    }

    if (isEdit) {
      updateTransaction(transaction.id, data)
    } else {
      addTransaction(data)
    }
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-gray-800">
            {isEdit ? 'Editar transação' : 'Nova transação'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 mb-4 text-sm">{error}</div>
        )}

        {/* Type toggle */}
        <div className="flex rounded-lg border border-gray-200 p-1 mb-5">
          {(['expense', 'income'] as TransactionType[]).map((t) => (
            <button
              key={t}
              onClick={() => { setType(t); setCategory(getAvailableCategories(t)[0]) }}
              className={`flex-1 py-2 rounded-md text-sm font-medium transition ${type === t ? (t === 'expense' ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white') : 'text-gray-500 hover:text-gray-700'}`}
            >
              {t === 'expense' ? 'Despesa' : 'Receita'}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Valor (R$)</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0,00"
              min="0"
              step="0.01"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex: Supermercado"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Data</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nota (opcional)</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Observações adicionais..."
              rows={2}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 resize-none"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 border border-gray-200 py-2.5 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-2.5 rounded-lg font-medium transition"
          >
            {isEdit ? 'Salvar' : 'Adicionar'}
          </button>
        </div>
      </div>
    </div>
  )
}
