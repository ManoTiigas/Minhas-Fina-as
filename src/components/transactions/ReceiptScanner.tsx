import { useState, useRef } from 'react'
import { X, Camera, Upload, CheckCircle, Loader } from 'lucide-react'
import type { Category } from '../../types'
import { CATEGORY_LABELS } from '../../utils/formatters'
import { useStore } from '../../store/useStore'
import type { AutoRule } from '../../types'

function applyRules(description: string, rules: AutoRule[]): Category {
  const lower = description.toLowerCase()
  for (const rule of rules) {
    if (rule.active && lower.includes(rule.keyword.toLowerCase())) {
      return rule.category
    }
  }
  return 'other_expense'
}

interface Props { onClose: () => void }

export default function ReceiptScanner({ onClose }: Props) {
  const { addTransaction, autoRules } = useStore((s) => ({
    addTransaction: s.addTransaction,
    autoRules: s.autoRules,
  }))

  const [step, setStep] = useState<'capture' | 'processing' | 'review' | 'done'>('capture')
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<Category>('other_expense')
  const fileRef = useRef<HTMLInputElement>(null)

  function simulateOCR() {
    setStep('processing')
    setTimeout(() => {
      const samples = [
        { description: 'Mercado Extra', amount: '127.80' },
        { description: 'Posto Ipiranga', amount: '89.50' },
        { description: 'Farmácia Pacheco', amount: '45.20' },
        { description: 'McDonald\'s', amount: '38.90' },
      ]
      const sample = samples[Math.floor(Math.random() * samples.length)]
      setDescription(sample.description)
      setAmount(sample.amount)
      setCategory(applyRules(sample.description, autoRules))
      setStep('review')
    }, 2000)
  }

  function handleConfirm() {
    addTransaction({
      type: 'expense',
      amount: parseFloat(amount),
      category,
      description,
      date: new Date().toISOString().slice(0, 10),
      note: 'Via escaneamento de recibo',
    })
    setStep('done')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-gray-800">Escanear Recibo (OCR)</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>

        {step === 'capture' && (
          <div className="text-center">
            <div className="w-24 h-24 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border-2 border-dashed border-emerald-200">
              <Camera size={40} className="text-emerald-400" />
            </div>
            <p className="text-gray-600 text-sm mb-6">
              Tire uma foto ou faça upload do recibo. O OCR irá extrair automaticamente os valores.
            </p>
            <div className="space-y-3">
              <button
                onClick={simulateOCR}
                className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-lg font-medium transition"
              >
                <Camera size={18} /> Tirar foto
              </button>
              <button
                onClick={() => { fileRef.current?.click() }}
                className="w-full flex items-center justify-center gap-2 border border-gray-200 py-3 rounded-lg text-gray-700 hover:bg-gray-50 transition"
              >
                <Upload size={18} /> Carregar arquivo
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={simulateOCR} />
            </div>
          </div>
        )}

        {step === 'processing' && (
          <div className="text-center py-8">
            <Loader size={40} className="text-emerald-500 animate-spin mx-auto mb-4" />
            <p className="text-gray-600 font-medium">Processando recibo...</p>
            <p className="text-gray-400 text-sm">Reconhecimento óptico em andamento</p>
          </div>
        )}

        {step === 'review' && (
          <div>
            <div className="bg-emerald-50 rounded-lg p-3 mb-5 text-sm text-emerald-700 flex items-center gap-2">
              <CheckCircle size={16} /> Dados extraídos com sucesso! Revise e confirme.
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
                <input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Valor (R$)</label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Category)}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  >
                    {(['food','transport','health','leisure','clothing','utilities','subscriptions','other_expense'] as Category[]).map((c) => (
                      <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setStep('capture')} className="flex-1 border border-gray-200 py-2.5 rounded-lg text-gray-700 hover:bg-gray-50 transition">
                Tentar novamente
              </button>
              <button onClick={handleConfirm} className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-2.5 rounded-lg font-medium transition">
                Confirmar e salvar
              </button>
            </div>
          </div>
        )}

        {step === 'done' && (
          <div className="text-center py-6">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={32} className="text-emerald-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Salvo com sucesso!</h3>
            <p className="text-gray-500 text-sm mb-5">Transação registrada e saldo atualizado.</p>
            <button onClick={onClose} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-2.5 rounded-lg font-medium transition">
              Fechar
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
