'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Edit, BookOpen, Clock, AlertCircle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import api from '@/lib/axios';

export default function TeacherCoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await api.get('/teacher/courses?page=1&limit=50');
        if (res.success) {
          setCourses(res.data.courses);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex sm:flex-row flex-col justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Courses</h1>
          <p className="text-slate-500 mt-1">Manage your course catalog and content.</p>
        </div>
        <Link 
          href="/teacher/courses/create" 
          className="bg-primary hover:bg-primary/90 text-white font-medium px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Create New Course
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-64 rounded-xl" />)}
        </div>
      ) : courses.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-16 text-center border-dashed">
          <BookOpen className="w-12 h-12 text-slate-300 mb-4" />
          <h3 className="text-lg font-medium text-slate-900 mb-2">No courses yet</h3>
          <p className="text-slate-500 mb-6 max-w-sm">You haven't created any courses. Start by creating your first course to begin teaching.</p>
          <Link 
            href="/teacher/courses/create" 
            className="bg-primary hover:bg-primary/90 text-white font-medium px-4 py-2 rounded-lg transition-colors"
          >
            Create your first course
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map(course => (
            <Card key={course._id} className="p-0 overflow-hidden flex flex-col group border hover:shadow-lg transition-shadow">
              <div className="aspect-video relative bg-slate-100 overflow-hidden">
                <img 
                  src={course.thumbnail || 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?auto=format&fit=crop&q=80&w=800'} 
                  alt={course.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                />
                {!course.isPublished && (
                  <div className="absolute top-2 left-2 bg-amber-500 text-white text-xs font-bold px-2 py-1 rounded flex items-center gap-1 backdrop-blur-sm shadow">
                    <AlertCircle className="w-3 h-3" /> Draft
                  </div>
                )}
                <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm text-primary text-xs font-bold px-2 py-1 rounded shadow">
                  ${course.price}
                </div>
              </div>
              <div className="p-5 flex flex-col flex-1 bg-white">
                <h3 className="font-semibold text-slate-900 line-clamp-1 mb-2">{course.title}</h3>
                <p className="text-sm text-slate-500 line-clamp-2 mb-4 flex-1">{course.description}</p>
                
                <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-auto">
                  <div className="text-sm text-slate-500 flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    Updated {new Date(course.updatedAt).toLocaleDateString()}
                  </div>
                  <Link 
                    href={`/teacher/courses/${course._id}`}
                    className="text-primary hover:underline text-sm font-medium flex items-center gap-1"
                  >
                    Edit course <Edit className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
