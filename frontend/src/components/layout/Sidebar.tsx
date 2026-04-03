'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, BookOpen, CreditCard, PieChart, Settings, Presentation, MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';

const adminLinks = [
  { name: 'Analytics', href: '/admin', icon: PieChart },
  { name: 'Users', href: '/admin/users', icon: Users },
  { name: 'Courses', href: '/admin/courses', icon: BookOpen },
  { name: 'Payments', href: '/admin/payments', icon: CreditCard },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
];

const teacherLinks = [
  { name: 'Dashboard', href: '/teacher', icon: LayoutDashboard },
  { name: 'My Courses', href: '/teacher/courses', icon: BookOpen },
  { name: 'Live Sessions', href: '/teacher/sessions', icon: Presentation },
  { name: 'Payments', href: '/teacher/payments', icon: CreditCard },
  { name: 'Chat', href: '/teacher/chat', icon: MessageSquare },
];

const studentLinks = [
  { name: 'Dashboard', href: '/student', icon: LayoutDashboard },
  { name: 'Browse Courses', href: '/student/courses', icon: Search },
  { name: 'Chat', href: '/student/chat', icon: MessageSquare },
];

import { Search } from 'lucide-react';

export default function Sidebar({ isOpen, close }: { isOpen?: boolean; close?: () => void }) {
  const pathname = usePathname();
  const { user } = useAuthStore();
  
  let links = studentLinks;
  if (user?.role === 'Admin') links = adminLinks;
  if (user?.role === 'Teacher') links = teacherLinks;

  return (
    <aside className={cn(
      "fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-300 transition-transform duration-300 md:translate-x-0 md:static md:flex-shrink-0 flex flex-col",
      isOpen ? "translate-x-0" : "-translate-x-full"
    )}>
      <div className="h-16 flex items-center px-6 border-b border-slate-800 shrink-0">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg text-white">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white">
            E
          </div>
          EduPlatform
        </Link>
      </div>
      
      <div className="flex-1 overflow-y-auto py-4 shrink-0">
        <nav className="space-y-1 px-3">
          {links.map((link) => {
            const isActive = pathname === link.href || pathname?.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.name}
                href={link.href}
                onClick={close}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                  isActive 
                    ? "bg-primary/10 text-primary" 
                    : "hover:bg-slate-800 hover:text-white"
                )}
              >
                <link.icon className={cn("w-5 h-5", isActive ? "text-primary" : "text-slate-400")} />
                {link.name}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
