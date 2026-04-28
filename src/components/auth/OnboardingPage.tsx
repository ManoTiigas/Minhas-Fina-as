import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DollarSign, Target, TrendingUp, CreditCard, BarChart2 } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { OBJECTIVE_LABELS } from '../../utils/formatters'

const OBJECTIVES = [
  { value: 'save', icon: TrendingUp, label: 'Economizar dinheiro', color: 'emerald' },
  { value: 'debt_free', icon: CreditCard, label: 'Sair das dívidas', color: 'red' },
  { value: 'invest', icon: BarChart2, label: 'Começar a investir', color: 'blue' },
  { value: 'control', icon: Target, label: 'Controlar gastos', color: 'purple' },
] as const

export default function OnboardingPage() {
  const user = useStore((s) => s.user)
  const setUser = useStore((s) => s.setUser)
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [objective, setObjective] = useState<string>('')
  const [income, setIncome] = useState('')

  function handleFinish() {
    setUser({
      objective: objective as any || 'control',
      estimatedIncome: parseFloat(income) || 0,
    })
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-8">
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="bg-emerald-500 p-2 rounded-xl">
            <DollarSign className="text-white" size={24} />
          </div>
          <span className="text-xl font-bold text-gray-800">MinhasFinanças</span>
        </div>

        <div className="flex gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className={`flex-1 h-1.5 rounded-full transition-all ${s <= step ? 'bg-emerald-500' : 'bg-gray-200'}`} />
          ))}
        </div>

        {step === 1 && (
          <div>
            <h2 className="text-xl font-semibold text-gray-800 mb-1">
              Olá, {user?.name?.split(' ')[0] ?? 'usuário'}!
            </h2>
            <p className="text-gray-500 text-sm mb-6">Vamos personalizar sua experiência. Qual é seu principal objetivo financeiro?</p>
            <div className="grid grid-cols-2 gap-3 mb-8">
              {OBJECTIVES.map(({ value, icon: Icon, label }) => (
                <button
                  key={value}
                  onClick={() => setObjective(value)}
                  className={`p-4 rounded-xl border-2 text-left transition flex flex-col gap-2 ${
                    objective === value
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Icon size={22} className={objective === value ? 'text-emerald-600' : 'text-gray-500'} />
                  <span className={`text-sm font-medium ${objective === value ? 'text-emerald-700' : 'text-gray-700'}`}>{label}</span>
                </button>
              ))}
            </div>
            <button
              onClick={() => setStep(2)}
              disabled={!objective}
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-2.5 rounded-lg font-medium transition disabled:opacity-50"
            >
              Continuar
            </button>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="text-xl font-semibold text-gray-800 mb-1">Qual é sua renda mensal?</h2>
            <p className="text-gray-500 text-sm mb-6">Isso nos ajuda a calcular metas e orçamentos mais precisos.</p>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-1">Renda estimada (R$)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">R$</span>
                <input
                  type="number"
                  value={income}
                  onChange={(e) => setIncome(e.target.value)}
                  placeholder="0,00"
                  min="0"
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-400 text-lg font-semibold"
                />
              </div>
              <p className="text-xs text-gray-400 mt-2">Pode ser alterado depois nas configurações</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="flex-1 border border-gray-200 py-2.5 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition">
                Voltar
              </button>
              <button onClick={() => setStep(3)} className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-2.5 rounded-lg font-medium transition">
                Continuar
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="text-center">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Target size={32} className="text-emerald-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Tudo pronto!</h2>
            <p className="text-gray-500 text-sm mb-6">
              Seu objetivo é <strong>{OBJECTIVE_LABELS[objective]?.toLowerCase()}</strong> com renda estimada de{' '}
              <strong>R$ {parseFloat(income || '0').toLocaleString('pt-BR')}</strong>.
            </p>
            <div className="bg-emerald-50 rounded-xl p-4 mb-6 text-left space-y-2">
              {['Registro de transações', 'Orçamentos por categoria', 'Metas de economia', 'Relatórios e gráficos'].map((f) => (
                <div key={f} className="flex items-center gap-2 text-sm text-emerald-700">
                  <div className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center">
                    <svg viewBox="0 0 12 12" fill="none" width="8" height="8">
                      <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </div>
                  {f}
                </div>
              ))}
            </div>
            <button
              onClick={handleFinish}
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-lg font-medium transition"
            >
              Começar a usar
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
