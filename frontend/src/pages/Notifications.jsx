import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { useNotifications } from '../context/NotificationContext';
import { formatDateTime } from '../utils/formatters';

export default function Notifications() {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [filter, setFilter] = useState('all');

  const filtered =
    filter === 'unread' ? notifications.filter((n) => !n.isRead) : notifications;

  return (
    <AppLayout
      title="Notifications"
      subtitle="Stay updated on ownership claims, review decisions, and handover confirmations."
    >
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
              filter === 'all'
                ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30'
                : 'bg-slate-900/70 text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            All ({notifications.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('unread')}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
              filter === 'unread'
                ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30'
                : 'bg-slate-900/70 text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            Unread ({unreadCount})
          </button>
        </div>

        {unreadCount > 0 && (
          <button type="button" onClick={markAllAsRead} className="btn-secondary text-xs">
            <CheckCheck className="h-4 w-4 text-blue-400" />
            Mark All as Read
          </button>
        )}
      </div>

      <div className="surface-card rounded-2xl overflow-hidden divide-y divide-slate-800/70">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Bell className="h-10 w-10 text-slate-500 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-200">
              {filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Real-time updates appear here automatically and persist across refreshes.
            </p>
          </div>
        ) : (
          filtered.map((notif) => (
            <div
              key={notif._id}
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 py-4 transition-colors ${
                notif.isRead ? 'bg-transparent' : 'bg-blue-500/[0.04]'
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <span
                  className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                    notif.isRead ? 'bg-slate-700' : 'bg-blue-500'
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-100">{notif.title}</p>
                  <p className="mt-0.5 text-xs text-slate-400 leading-relaxed">{notif.message}</p>
                  <p className="mt-1.5 text-[11px] text-slate-500">
                    {formatDateTime(notif.createdAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-center">
                {notif.relatedItem?._id && (
                  <Link
                    to={`/items/${notif.relatedItem._id}`}
                    className="btn-secondary !py-1.5 !px-3 text-xs"
                  >
                    View Item
                  </Link>
                )}
                {notif.relatedClaim?._id && (
                  <Link to="/my-claims" className="btn-secondary !py-1.5 !px-3 text-xs">
                    Open Claim
                  </Link>
                )}
                {!notif.isRead && (
                  <button
                    type="button"
                    onClick={() => markAsRead(notif._id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-blue-500/25 bg-blue-500/10 px-3 py-1.5 text-xs font-medium text-blue-300 hover:bg-blue-500/20"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </AppLayout>
  );
}
