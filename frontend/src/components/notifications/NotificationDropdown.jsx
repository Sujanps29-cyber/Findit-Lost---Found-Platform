import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { formatRelativeTime } from '../../utils/formatters';

export const NotificationDropdown = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const recent = notifications.slice(0, 6);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
        className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-[#141419]/85 text-[#9A9AA8] transition-colors hover:border-white/25 hover:text-[#F5F5F7]"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-sky-500 px-1 font-mono text-[10px] font-bold text-[#070709]">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl surface-card shadow-elevated z-40 overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/[0.09] px-4 py-3">
            <div>
              <h4 className="text-sm font-semibold text-[#F5F5F7]">Notifications</h4>
              <p className="text-[11px] text-[#9A9AA8]">
                {unreadCount > 0 ? `${unreadCount} unread update(s)` : 'All caught up'}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-sky-400 hover:bg-sky-500/10"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-white/[0.07]">
            {recent.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-[#9A9AA8]">
                No notifications yet. Activity on your reports and claims will appear here.
              </div>
            ) : (
              recent.map((notif) => (
                <div
                  key={notif._id}
                  className={`flex items-start gap-3 px-4 py-3 transition-colors ${
                    notif.isRead ? 'bg-transparent' : 'bg-sky-500/[0.05]'
                  }`}
                >
                  <div
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                      notif.isRead ? 'bg-white/15' : 'bg-sky-400'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#F5F5F7]">{notif.title}</p>
                    <p className="mt-0.5 text-xs text-[#9A9AA8] line-clamp-2">{notif.message}</p>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#777786]">
                      <span>{formatRelativeTime(notif.createdAt)}</span>
                      <div className="flex items-center gap-2">
                        {notif.relatedItem?._id && (
                          <Link
                            to={`/items/${notif.relatedItem._id}`}
                            onClick={() => setOpen(false)}
                            className="text-sky-400 hover:underline"
                          >
                            View item
                          </Link>
                        )}
                        {!notif.isRead && (
                          <button
                            type="button"
                            onClick={() => markAsRead(notif._id)}
                            className="inline-flex items-center gap-0.5 text-[#9A9AA8] hover:text-[#F5F5F7]"
                          >
                            <Check className="h-3 w-3" />
                            Read
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="border-t border-white/[0.09] bg-[#0B0C11] px-4 py-2.5 text-center">
            <Link
              to="/notifications"
              onClick={() => setOpen(false)}
              className="text-xs font-medium text-sky-400 hover:text-sky-300"
            >
              View all notifications
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
