'use client';
import { useEffect, useState } from 'react';
import { Users, GraduationCap, BookOpen, DollarSign } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import api from '@/lib/axios';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get('/admin/analytics');
        if (res.success) {
          setStats(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Platform Overview</h1>
        <p className="text-slate-500 mt-1">High-level metrics and current status.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          loading={loading}
          title="Total Students" 
          value={stats?.totalStudents || 0} 
          icon={<Users className="w-6 h-6 text-blue-500" />} 
          trend="+12% from last month"
        />
        <StatCard 
          loading={loading}
          title="Total Teachers" 
          value={stats?.totalTeachers || 0} 
          icon={<GraduationCap className="w-6 h-6 text-indigo-500" />} 
          trend="+4 new this week"
        />
        <StatCard 
          loading={loading}
          title="Total Courses" 
          value={stats?.totalCourses || 0} 
          icon={<BookOpen className="w-6 h-6 text-emerald-500" />} 
          trend="8 active currently"
        />
        <StatCard 
          loading={loading}
          title="Total Revenue" 
          value={`$${stats?.totalRevenue || 0}`} 
          icon={<DollarSign className="w-6 h-6 text-amber-500" />} 
          trend="+23% from last month"
        />
      </div>

      <Card className="h-96 flex flex-col items-center justify-center border-dashed text-slate-400">
        <p>Charts and Deep Analytics widget goes here.</p>
      </Card>
    </div>
  );
}

function StatCard({ loading, title, value, icon, trend }: any) {
  if (loading) return <Skeleton className="h-32 rounded-xl" />;
  return (
    <Card className="flex flex-col border-slate-200 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start">
        <div className="p-2 border rounded-lg bg-slate-50">
          {icon}
        </div>
      </div>
      <div className="mt-4">
        <h3 className="text-slate-500 text-sm font-medium">{title}</h3>
        <p className="text-3xl font-bold text-slate-900 mt-1">{value}</p>
        <p className="text-xs text-slate-400 mt-2">{trend}</p>
      </div>
    </Card>
  );
}
