'use client';
import { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import api from '@/lib/axios';
import { useNotificationStore } from '@/store/notificationStore';
import { useAuthStore } from '@/store/authStore';

export default function NotificationsDropdown() {
  const { user } = useAuthStore();
  const { notifications, unreadCount, setNotifications, markAllAsRead, setUnreadCount } = useNotificationStore();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if(!user) return;
    api.get('/notifications').then(res => {
      if(res.data && res.data.success) {
        setNotifications(res.data.notifications);
        setUnreadCount(res.data.notifications.filter((n:any)=>!n.isRead).length);
      } else if (res.data && Array.isArray(res.data)) {
        setNotifications(res.data);
        setUnreadCount(res.data.filter((n:any)=>!n.isRead).length);
      }
    });
  }, [user]);

  const handleOpen = async () => {
    setIsOpen(!isOpen);
    if (!isOpen && unreadCount > 0) {
      try {
        await api.patch('/notifications/read');
        markAllAsRead();
      } catch (e) {}
    }
  };

  if(!user) return null;

  return (
    <div className="relative">
      <button 
        onClick={handleOpen}
        className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors focus:outline-none"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border border-white" />
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-50">
            <div className="px-4 py-2 border-b border-slate-100">
              <h3 className="font-semibold text-slate-900">Notifications</h3>
            </div>
            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="px-4 py-6 text-center text-slate-500 text-sm">
                  You have no new notifications.
                </div>
              ) : (
                notifications.map(n => (
                  <div key={n._id} className={`px-4 py-3 border-b border-slate-50 text-sm ${!n.isRead ? 'bg-primary/5' : ''}`}>
                    <p className="text-slate-800">{n.message}</p>
                    <span className="text-xs text-slate-400 mt-1 block">
                      {new Date(n.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
