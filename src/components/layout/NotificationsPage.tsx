import { Bell, CheckCheck, AlertTriangle, Info, Target, CreditCard } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { formatDate } from '../../utils/formatters'

const TYPE_ICON = {
  budget_alert: AlertTriangle,
  goal_reached: Target,
  anomaly: AlertTriangle,
  due_date: CreditCard,
  tip: Info,
}

const TYPE_COLOR = {
  budget_alert: 'text-amber-500 bg-amber-50',
  goal_reached: 'text-emerald-500 bg-emerald-50',
  anomaly: 'text-red-500 bg-red-50',
  due_date: 'text-blue-500 bg-blue-50',
  tip: 'text-purple-500 bg-purple-50',
}

export default function NotificationsPage() {
  const { notifications, markNotificationRead, clearNotifications } = useStore((s) => ({
    notifications: s.notifications,
    markNotificationRead: s.markNotificationRead,
    clearNotifications: s.clearNotifications,
  }))

  const unread = notifications.filter((n) => !n.read).length

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Notificações</h1>
          <p className="text-gray-500 text-sm">{unread} não lidas</p>
        </div>
        {unread > 0 && (
          <button
            onClick={clearNotifications}
            className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition"
          >
            <CheckCheck size={15} /> Marcar todas como lidas
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {notifications.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <Bell size={40} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium">Nenhuma notificação</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {notifications.map((n) => {
              const Icon = TYPE_ICON[n.type]
              const color = TYPE_COLOR[n.type]
              return (
                <div
                  key={n.id}
                  onClick={() => markNotificationRead(n.id)}
                  className={`flex items-start gap-4 p-4 cursor-pointer hover:bg-gray-50 transition ${!n.read ? 'bg-blue-50/30' : ''}`}
                >
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${color}`}>
                    <Icon size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm ${!n.read ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>{n.message}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{formatDate(n.date)}</p>
                  </div>
                  {!n.read && <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 shrink-0" />}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
