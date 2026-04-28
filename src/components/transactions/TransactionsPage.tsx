import { useState, useMemo } from 'react'
import { Plus, Search, Filter, ArrowUpRight, ArrowDownRight, Trash2, Camera } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { formatCurrency, formatDate, CATEGORY_LABELS, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../utils/formatters'
import type { Transaction, Category, TransactionType } from '../../types'
import TransactionModal from './TransactionModal'
import ReceiptScanner from './ReceiptScanner'

export default function TransactionsPage() {
  const { transactions, deleteTransaction } = useStore((s) => ({
    transactions: s.transactions,
    deleteTransaction: s.deleteTransaction,
  }))

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<TransactionType | 'all'>('all')
  const [categoryFilter, setCategoryFilter] = useState<Category | 'all'>('all')
  const [showModal, setShowModal] = useState(false)
  const [editTx, setEditTx] = useState<Transaction | null>(null)
  const [showScanner, setShowScanner] = useState(false)

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      if (typeFilter !== 'all' && t.type !== typeFilter) return false
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false
      if (search && !t.description.toLowerCase().includes(search.toLowerCase())) return false
      return true
    })
  }, [transactions, typeFilter, categoryFilter, search])

  const allCategories = typeFilter === 'income' ? INCOME_CATEGORIES : typeFilter === 'expense' ? EXPENSE_CATEGORIES : [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES]

  function openEdit(t: Transaction) {
    setEditTx(t)
    setShowModal(true)
  }

  function openNew() {
    setEditTx(null)
    setShowModal(true)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Transações</h1>
          <p className="text-gray-500 text-sm">{filtered.length} registros</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowScanner(true)}
            className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition"
          >
            <Camera size={16} /> Escanear recibo
          </button>
          <button
            onClick={openNew}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-medium transition"
          >
            <Plus size={16} /> Nova transação
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar transação..."
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={typeFilter}
              onChange={(e) => { setTypeFilter(e.target.value as any); setCategoryFilter('all') }}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            >
              <option value="all">Todos os tipos</option>
              <option value="income">Receitas</option>
              <option value="expense">Despesas</option>
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as any)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            >
              <option value="all">Todas categorias</option>
              {allCategories.map((c) => (
                <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* List */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <Filter size={40} className="mx-auto mb-3 opacity-40" />
            <p className="font-medium">Nenhuma transação encontrada</p>
            <p className="text-sm">Tente ajustar os filtros</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {filtered.map((t) => (
              <div
                key={t.id}
                className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50 group"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${t.type === 'income' ? 'bg-emerald-50' : 'bg-red-50'}`}>
                  {t.type === 'income'
                    ? <ArrowUpRight size={20} className="text-emerald-500" />
                    : <ArrowDownRight size={20} className="text-red-500" />}
                </div>

                <div className="flex-1 min-w-0 cursor-pointer" onClick={() => openEdit(t)}>
                  <p className="text-sm font-medium text-gray-800 truncate">{t.description}</p>
                  <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                    <span className="bg-gray-100 px-1.5 py-0.5 rounded">{CATEGORY_LABELS[t.category]}</span>
                    <span>{formatDate(t.date)}</span>
                    {t.note && <span className="truncate text-gray-300">· {t.note}</span>}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`text-sm font-semibold ${t.type === 'income' ? 'text-emerald-600' : 'text-red-500'}`}>
                    {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                  </span>
                  <button
                    onClick={() => deleteTransaction(t.id)}
                    className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <TransactionModal
          transaction={editTx}
          onClose={() => setShowModal(false)}
        />
      )}

      {showScanner && (
        <ReceiptScanner onClose={() => setShowScanner(false)} />
      )}
    </div>
  )
}
