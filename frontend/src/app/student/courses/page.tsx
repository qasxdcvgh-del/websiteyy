'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import api from '@/lib/axios';

export default function StudentCoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await api.get('/student/courses?page=1&limit=50');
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
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Explore Courses</h1>
          <p className="text-slate-500 mt-1">Find the perfect course for your journey.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {loading ? (
          Array(8).fill(0).map((_, i) => (
            <div key={i} className="flex flex-col space-y-3">
              <Skeleton className="h-[200px] w-full rounded-xl" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-[250px]" />
                <Skeleton className="h-4 w-[200px]" />
              </div>
            </div>
          ))
        ) : courses.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-500">
            <div className="text-4xl mb-4">📚</div>
            <p>No courses available at the moment.</p>
          </div>
        ) : (
          courses.map((course) => (
            <Link key={course._id} href={`/student/courses/${course._id}`}>
              <Card className="p-0 border-transparent shadow hover:shadow-lg transition-all group overflow-hidden cursor-pointer h-full flex flex-col">
                <div className="aspect-video w-full bg-slate-100 overflow-hidden relative">
                  <img 
                    src={course.thumbnail || 'https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&q=80&w=800'} 
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <div className="absolute top-2 right-2 bg-white/90 backdrop-blur px-2 py-1 rounded text-sm font-semibold text-primary">
                    ${course.price}
                  </div>
                </div>
                <div className="p-4 flex flex-col flex-1">
                  <h3 className="font-semibold text-slate-900 line-clamp-2 mb-2">{course.title}</h3>
                  <p className="text-slate-500 text-sm line-clamp-2 flex-1 mb-4">{course.description}</p>
                  
                  <div className="flex items-center gap-2 pt-4 border-t mt-auto">
                    <div className="w-6 h-6 rounded-full bg-slate-200 overflow-hidden">
                      {course.teacherId?.avatar && <img src={course.teacherId.avatar} alt="teacher" />}
                    </div>
                    <span className="text-xs text-slate-600 font-medium">{course.teacherId?.fullName}</span>
                  </div>
                </div>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
