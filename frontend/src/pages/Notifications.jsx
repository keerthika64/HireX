// Notifications.jsx
import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setNotifications, markAllRead } from '../redux/slices/notifSlice'
import { Bell, CheckCheck } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { Link } from 'react-router-dom'
import api from '../utils/api'

export function Notifications() {
  const dispatch = useDispatch()
  const { notifications, unreadCount } = useSelector(s => s.notifications)

  useEffect(() => {
    api.get('/notifications').then(r => dispatch(setNotifications(r.data)))
  }, [])

  const handleMarkAll = async () => {
    await api.put('/notifications/read-all')
    dispatch(markAllRead())
  }

  const typeIcons = {
    application: '📋', stage_change: '🔄', interview: '📅',
    message: '💬', job_alert: '🔔', company_approved: '✅', review: '⭐'
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Notifications</h1>
          <p className="text-gray-500 mt-1">{unreadCount} unread</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={handleMarkAll} className="btn-secondary flex items-center gap-2 text-sm">
            <CheckCheck size={16} />Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="text-center py-16">
          <Bell size={48} className="mx-auto text-gray-200 dark:text-gray-700 mb-4" />
          <p className="text-gray-500">No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map(notif => (
            <Link key={notif._id} to={notif.link || '#'}
              className={`flex items-start gap-4 p-4 rounded-xl border transition-all hover:border-primary-200 dark:hover:border-primary-800 ${notif.isRead ? 'bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800' : 'bg-primary-50 dark:bg-primary-900/10 border-primary-100 dark:border-primary-900'}`}>
              <span className="text-xl flex-shrink-0 mt-0.5">{typeIcons[notif.type] || '🔔'}</span>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${notif.isRead ? 'text-gray-700 dark:text-gray-300' : 'text-gray-900 dark:text-white'}`}>{notif.title}</p>
                <p className="text-sm text-gray-500 mt-0.5">{notif.message}</p>
                <p className="text-xs text-gray-400 mt-1">{formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}</p>
              </div>
              {!notif.isRead && <span className="w-2 h-2 bg-primary-600 rounded-full flex-shrink-0 mt-2" />}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export default Notifications
