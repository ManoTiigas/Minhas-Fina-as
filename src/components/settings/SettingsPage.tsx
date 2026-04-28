import { useState } from 'react'
import { User, Bell, Shield, CreditCard, Plus, Trash2, Edit3 } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { formatCurrency, OBJECTIVE_LABELS } from '../../utils/formatters'
import type { Account } from '../../types'

function ProfileTab() {
  const { user, setUser } = useStore((s) => ({ user: s.user, setUser: s.setUser }))
  const [name, setName] = useState(user?.name ?? '')
  const [income, setIncome] = useState(String(user?.estimatedIncome ?? ''))
  const [objective, setObjective] = useState<'save' | 'debt_free' | 'invest' | 'control'>(user?.objective ?? 'control')
  const [currency, setCurrency] = useState(user?.currency ?? 'BRL')
  const [saved, setSaved] = useState(false)

  function handleSave() {
    setUser({ name, estimatedIncome: parseFloat(income) || 0, objective: objective as any, currency })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
          <input
            value={user?.email ?? ''}
            disabled
            className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-gray-50 text-gray-400"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Renda estimada (R$)</label>
          <input
            type="number"
            value={income}
            onChange={(e) => setIncome(e.target.value)}
            className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Moeda</label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
          >
            <option value="BRL">R$ — Real Brasileiro</option>
            <option value="USD">$ — Dólar Americano</option>
            <option value="EUR">€ — Euro</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Objetivo financeiro principal</label>
          <select
            value={objective}
            onChange={(e) => setObjective(e.target.value as 'save' | 'debt_free' | 'invest' | 'control')}
            className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
          >
            {Object.entries(OBJECTIVE_LABELS).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
      </div>
      <button
        onClick={handleSave}
        className={`px-6 py-2.5 rounded-lg font-medium transition text-sm ${saved ? 'bg-gray-100 text-emerald-600' : 'bg-emerald-500 hover:bg-emerald-600 text-white'}`}
      >
        {saved ? 'Salvo!' : 'Salvar alterações'}
      </button>
    </div>
  )
}

function NotificationsTab() {
  const { user, setUser } = useStore((s) => ({ user: s.user, setUser: s.setUser }))
  const [enabled, setEnabled] = useState(user?.notificationsEnabled ?? true)
  const [budgetAlerts, setBudgetAlerts] = useState(true)
  const [goalAlerts, setGoalAlerts] = useState(true)
  const [dueDateAlerts, setDueDateAlerts] = useState(true)
  const [weeklyReport, setWeeklyReport] = useState(false)

  function toggle(setter: React.Dispatch<React.SetStateAction<boolean>>) {
    setter((v) => !v)
  }

  const ToggleRow = ({
    label, desc, value, onChange,
  }: { label: string; desc: string; value: boolean; onChange: () => void }) => (
    <div className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
      <div>
        <p className="text-sm font-medium text-gray-800">{label}</p>
        <p className="text-xs text-gray-400">{desc}</p>
      </div>
      <button
        onClick={onChange}
        className={`w-10 h-6 rounded-full transition-colors relative ${value ? 'bg-emerald-500' : 'bg-gray-200'}`}
      >
        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${value ? 'left-5' : 'left-1'}`} />
      </button>
    </div>
  )

  return (
    <div className="space-y-4">
      <ToggleRow
        label="Notificações"
        desc="Habilitar todas as notificações"
        value={enabled}
        onChange={() => { setEnabled(!enabled); setUser({ notificationsEnabled: !enabled }) }}
      />
      <ToggleRow label="Alertas de orçamento" desc="Avisos ao se aproximar do limite" value={budgetAlerts} onChange={() => toggle(setBudgetAlerts)} />
      <ToggleRow label="Alertas de metas" desc="Progresso e conquistas" value={goalAlerts} onChange={() => toggle(setGoalAlerts)} />
      <ToggleRow label="Vencimentos" desc="Alertas de cartão e contas" value={dueDateAlerts} onChange={() => toggle(setDueDateAlerts)} />
      <ToggleRow label="Relatório semanal" desc="Resumo de gastos toda segunda-feira" value={weeklyReport} onChange={() => toggle(setWeeklyReport)} />
    </div>
  )
}

function AccountModal({ account, onSave, onClose }: { account?: Account | null; onSave: (data: Omit<Account, 'id'>) => void; onClose: () => void }) {
  const [name, setName] = useState(account?.name ?? '')
  const [type, setType] = useState<Account['type']>(account?.type ?? 'checking')
  const [balance, setBalance] = useState(account ? String(account.balance) : '')
  const [creditLimit, setCreditLimit] = useState(account?.creditLimit ? String(account.creditLimit) : '')
  const [dueDay, setDueDay] = useState(account?.dueDay ? String(account.dueDay) : '')

  function handleSave() {
    if (!name.trim()) return
    onSave({
      name: name.trim(),
      type,
      balance: parseFloat(balance) || 0,
      creditLimit: type === 'credit' ? parseFloat(creditLimit) || undefined : undefined,
      dueDay: type === 'credit' ? parseInt(dueDay) || undefined : undefined,
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-5">{account ? 'Editar conta' : 'Nova conta'}</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Nubank" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
              <select value={type} onChange={(e) => setType(e.target.value as Account['type'])} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400">
                <option value="checking">Conta corrente</option>
                <option value="savings">Poupança</option>
                <option value="credit">Cartão de crédito</option>
                <option value="investment">Investimentos</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Saldo (R$)</label>
              <input type="number" value={balance} onChange={(e) => setBalance(e.target.value)} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
            </div>
          </div>
          {type === 'credit' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Limite (R$)</label>
                <input type="number" value={creditLimit} onChange={(e) => setCreditLimit(e.target.value)} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Dia vencimento</label>
                <input type="number" value={dueDay} onChange={(e) => setDueDay(e.target.value)} min="1" max="31" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
              </div>
            </div>
          )}
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="flex-1 border border-gray-200 py-2.5 rounded-lg text-gray-700 hover:bg-gray-50 transition">Cancelar</button>
          <button onClick={handleSave} className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-2.5 rounded-lg font-medium transition">Salvar</button>
        </div>
      </div>
    </div>
  )
}

function AccountsTab() {
  const { accounts, addAccount, updateAccount, deleteAccount } = useStore((s) => ({
    accounts: s.accounts,
    addAccount: s.addAccount,
    updateAccount: s.updateAccount,
    deleteAccount: s.deleteAccount,
  }))
  const [showModal, setShowModal] = useState(false)
  const [editAcc, setEditAcc] = useState<Account | null>(null)

  const TYPE_LABELS: Record<Account['type'], string> = {
    checking: 'Conta corrente', savings: 'Poupança', credit: 'Cartão de crédito', investment: 'Investimentos',
  }

  function handleSave(data: Omit<Account, 'id'>) {
    if (editAcc) { updateAccount(editAcc.id, data) } else { addAccount(data) }
    setShowModal(false)
    setEditAcc(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => { setEditAcc(null); setShowModal(true) }} className="flex items-center gap-2 px-3 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-medium transition">
          <Plus size={15} /> Conectar conta
        </button>
      </div>
      {accounts.map((acc) => (
        <div key={acc.id} className="flex items-center gap-4 p-4 border border-gray-100 rounded-xl hover:bg-gray-50">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${acc.type === 'credit' ? 'bg-red-50' : 'bg-emerald-50'}`}>
            <CreditCard size={20} className={acc.type === 'credit' ? 'text-red-500' : 'text-emerald-500'} />
          </div>
          <div className="flex-1">
            <p className="font-medium text-gray-800 text-sm">{acc.name}</p>
            <p className="text-xs text-gray-400">{TYPE_LABELS[acc.type]}{acc.dueDay ? ` · Vence dia ${acc.dueDay}` : ''}</p>
          </div>
          <div className="text-right">
            <p className={`font-semibold text-sm ${acc.balance < 0 ? 'text-red-600' : 'text-gray-800'}`}>{formatCurrency(acc.balance)}</p>
            {acc.creditLimit && <p className="text-xs text-gray-400">Limite: {formatCurrency(acc.creditLimit)}</p>}
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => { setEditAcc(acc); setShowModal(true) }} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition"><Edit3 size={14} /></button>
            <button onClick={() => deleteAccount(acc.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"><Trash2 size={14} /></button>
          </div>
        </div>
      ))}
      {showModal && <AccountModal account={editAcc} onSave={handleSave} onClose={() => { setShowModal(false); setEditAcc(null) }} />}
    </div>
  )
}

type Tab = 'profile' | 'notifications' | 'accounts' | 'security'

export default function SettingsPage() {
  const [tab, setTab] = useState<Tab>('profile')

  const TABS = [
    { id: 'profile' as Tab, icon: User, label: 'Perfil' },
    { id: 'notifications' as Tab, icon: Bell, label: 'Notificações' },
    { id: 'accounts' as Tab, icon: CreditCard, label: 'Contas' },
    { id: 'security' as Tab, icon: Shield, label: 'Segurança' },
  ]

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Configurações</h1>
        <p className="text-gray-500 text-sm">Gerencie seu perfil e preferências</p>
      </div>

      <div className="flex gap-1 bg-white border border-gray-100 rounded-xl p-1 shadow-sm w-fit">
        {TABS.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition ${tab === id ? 'bg-emerald-500 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        {tab === 'profile' && <ProfileTab />}
        {tab === 'notifications' && <NotificationsTab />}
        {tab === 'accounts' && <AccountsTab />}
        {tab === 'security' && (
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-xl text-sm text-blue-700 flex items-center gap-2">
              <Shield size={16} /> Autenticação biométrica e senha configuradas
            </div>
            <div className="space-y-3">
              <button className="w-full text-left p-3 border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition">
                Alterar senha
              </button>
              <button className="w-full text-left p-3 border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition">
                Ativar autenticação de dois fatores
              </button>
              <button className="w-full text-left p-3 border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition">
                Configurar biometria
              </button>
              <button className="w-full text-left p-3 border border-red-100 rounded-lg text-sm text-red-600 hover:bg-red-50 transition">
                Excluir conta
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
