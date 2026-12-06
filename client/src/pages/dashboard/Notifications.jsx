import { useEffect, useState } from 'react';
import { notificationAPI } from '../../services/api';
import { formatDateTime } from '../../utils/helpers';
import { Bell, Check, CheckCheck } from 'lucide-react';
import toast from 'react-hot-toast';

const TYPE_STYLES = {
  new_order:            { bg: 'bg-blue-50',   icon: 'bg-blue-100 text-blue-600',   emoji: '🛒' },
  order_accepted:       { bg: 'bg-blue-50',   icon: 'bg-blue-100 text-blue-600',   emoji: '✅' },
  order_preparing:      { bg: 'bg-orange-50', icon: 'bg-orange-100 text-orange-600', emoji: '👨‍🍳' },
  order_ready:          { bg: 'bg-green-50',  icon: 'bg-green-100 text-green-600',  emoji: '🍽️' },
  order_completed:      { bg: 'bg-gray-50',   icon: 'bg-gray-100 text-gray-600',    emoji: '✓' },
  order_cancelled:      { bg: 'bg-red-50',    icon: 'bg-red-100 text-red-600',      emoji: '✕' },
  new_reservation:      { bg: 'bg-purple-50', icon: 'bg-purple-100 text-purple-600', emoji: '📅' },
  reservation_confirmed:{ bg: 'bg-green-50',  icon: 'bg-green-100 text-green-600',  emoji: '📅' },
  reservation_cancelled:{ bg: 'bg-red-50',    icon: 'bg-red-100 text-red-600',      emoji: '📅' },
  payment_received:     { bg: 'bg-green-50',  icon: 'bg-green-100 text-green-600',  emoji: '💳' },
  low_stock:            { bg: 'bg-red-50',    icon: 'bg-red-100 text-red-600',      emoji: '⚠️' },
  announcement:         { bg: 'bg-amber-50',  icon: 'bg-amber-100 text-amber-600',  emoji: '📢' },
};

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread]               = useState(0);
  const [loading, setLoading]             = useState(true);

  useEffect(() => {
    notificationAPI.getMy()
      .then((r) => { setNotifications(r.data.data); setUnread(r.data.unreadCount); })
      .finally(() => setLoading(false));
  }, []);

  const markRead = async (id) => {
    await notificationAPI.markRead(id);
    setNotifications((p) => p.map((n) => n._id === id ? { ...n, isRead: true } : n));
    setUnread((c) => Math.max(0, c - 1));
  };

  const markAllRead = async () => {
    await notificationAPI.markAllRead();
    setNotifications((p) => p.map((n) => ({ ...n, isRead: true })));
    setUnread(0);
    toast.success('All marked as read');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-black text-gray-900">Notifications</h1>
          {unread > 0 && (
            <span className="bg-red-500 text-white text-xs font-black px-2.5 py-1 rounded-full">{unread}</span>
          )}
        </div>
        {unread > 0 && (
          <button onClick={markAllRead}
            className="flex items-center gap-1.5 text-sm font-semibold text-amber-600 hover:text-amber-700 bg-amber-50 hover:bg-amber-100 px-4 py-2 rounded-xl transition-colors">
            <CheckCheck size={15} /> Mark All Read
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-8 h-8 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" /></div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-24 bg-white rounded-2xl border border-gray-100">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Bell size={28} className="text-gray-300" />
          </div>
          <p className="text-gray-500 font-semibold">No notifications yet</p>
          <p className="text-gray-400 text-sm mt-1">You're all caught up!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => {
            const style = TYPE_STYLES[n.type] || { bg: 'bg-gray-50', icon: 'bg-gray-100 text-gray-600', emoji: '🔔' };
            return (
              <div key={n._id}
                onClick={() => !n.isRead && markRead(n._id)}
                className={`flex items-start gap-4 p-4 rounded-2xl border transition-all cursor-pointer ${
                  n.isRead ? 'bg-white border-gray-100' : `${style.bg} border-transparent`
                } hover:shadow-sm`}>
                <div className={`w-11 h-11 ${style.icon} rounded-xl flex items-center justify-center flex-shrink-0 text-lg`}>
                  {style.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`text-sm ${!n.isRead ? 'font-bold text-gray-900' : 'font-semibold text-gray-700'}`}>{n.title}</p>
                    <span className="text-xs text-gray-400 flex-shrink-0 mt-0.5">{formatDateTime(n.createdAt)}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{n.message}</p>
                  {n.reference && (
                    <span className="inline-block text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full mt-1.5">
                      Ref: {n.reference}
                    </span>
                  )}
                </div>
                {!n.isRead && (
                  <div className="w-2.5 h-2.5 bg-amber-500 rounded-full flex-shrink-0 mt-1.5" />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
