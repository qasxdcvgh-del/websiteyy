'use client';
import { Bell, Search, Menu, LogOut } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useNotificationStore } from '@/store/notificationStore';
import { useRouter } from 'next/navigation';
import api from '@/lib/axios';

import NotificationsDropdown from '../NotificationsDropdown';

export default function Topbar({ toggleSidebar }: { toggleSidebar?: () => void }) {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch(e) {}
    logout();
    router.push('/login');
  };

  return (
    <header className="h-16 flex items-center justify-between border-b bg-white px-4 md:px-6 z-10 sticky top-0">
      <div className="flex items-center gap-4">
        {toggleSidebar && (
          <button onClick={toggleSidebar} className="md:hidden p-2 text-muted-foreground hover:bg-muted rounded-md">
            <Menu className="w-5 h-5" />
          </button>
        )}
        <div className="hidden md:flex relative group">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search..." 
            className="h-9 w-64 rounded-md border bg-gray-50 pl-10 pr-4 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
          />
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <NotificationsDropdown />
        
        <div className="flex items-center gap-3 border-l pl-4 cursor-pointer">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium leading-none">{user?.fullName || 'User'}</p>
            <p className="text-xs text-muted-foreground mt-1">{user?.role || 'Guest'}</p>
          </div>
          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
            {user?.fullName?.charAt(0) || 'U'}
          </div>
          <button onClick={handleLogout} className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors ml-2" title="Logout">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
