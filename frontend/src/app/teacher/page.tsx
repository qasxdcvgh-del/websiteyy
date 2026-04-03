'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/axios';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

export default function TeacherDashboard() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/teacher/courses');
        setCourses(res.data.courses || []);
        setLoading(false);
      } catch (err) {
        toast.error('Failed to load dashboard data');
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-slate-500 mt-1">Overview of your teaching progress and courses.</p>
        </div>
      </div>

      {loading ? (
        <div className="animate-pulse grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1,2,3].map(i => <div key={i} className="h-64 bg-slate-200 rounded-xl"></div>)}
        </div>
      ) : courses.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col items-center">
          <div className="text-5xl mb-4">🚀</div>
          <h2 className="text-xl text-gray-800 font-medium text-slate-800 mb-2">No courses found</h2>
          <p className="text-slate-500 max-w-sm mx-auto mb-6">Start building your educational empire by creating your first course.</p>
          <button onClick={() => router.push('/teacher/courses/create')} className="bg-primary text-white px-6 py-2 rounded-lg font-medium hover:bg-primary/90 transition">
            Create First Course
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-6">
          {courses.map(course => (
            <div onClick={() => router.push(`/teacher/courses/${course._id}`)} key={course._id} className="bg-white overflow-hidden rounded-xl shadow-sm border border-gray-100 hover:shadow-lg transition-all cursor-pointer group flex flex-col">
              <div className="aspect-video relative overflow-hidden bg-slate-100">
                <img 
                  src={course.thumbnail || 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?auto=format&fit=crop&q=80&w=800'} 
                  alt={course.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                />
                <div className="absolute top-2 right-2 flex gap-2">
                   <span className={`text-xs px-2 py-1 rounded shadow backdrop-blur-md font-medium ${course.isPublished ? 'bg-emerald-500/90 text-white' : 'bg-amber-500/90 text-white'}`}>
                    {course.isPublished ? 'Published' : 'Draft'}
                  </span>
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <h3 className="text-lg font-bold text-gray-900 line-clamp-1 mb-2">{course.title}</h3>
                <p className="text-slate-500 mt-1 line-clamp-2 text-sm flex-1">{course.description}</p>
                <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
                  <span className="text-primary font-bold">${course.price}</span>
                  <span className="text-xs text-slate-400">View Details &rarr;</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
