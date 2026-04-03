import SidebarLayout from '@/components/layout/SidebarLayout';

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return <SidebarLayout>{children}</SidebarLayout>;
}
