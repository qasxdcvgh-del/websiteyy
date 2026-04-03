'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

export default function StudentDashboard() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    
    axios.get('http://localhost:5000/api/student/courses', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => {
        setCourses(res.data.data.courses);
        setLoading(false);
      })
      .catch(err => {
        toast.error('Failed to load courses');
        setLoading(false);
        if(err.response?.status === 401) router.push('/login');
      });
  }, []);

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Discover Courses</h1>

      {loading ? (
        <div className="animate-pulse grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <div key={i} className="h-56 bg-gray-200 rounded-2xl"></div>)}
        </div>
      ) : courses.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-xl text-gray-500 font-medium">No courses available</h2>
          <p className="text-gray-400 mt-2">Check back later for new content.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {courses.map(course => (
            <div key={course._id} onClick={() => router.push(`/student/courses/${course._id}`)} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer">
              <div className="h-32 bg-indigo-50 rounded-lg mb-4 flex items-center justify-center">
                <span className="text-indigo-200 font-bold text-4xl">{course.title.charAt(0)}</span>
              </div>
              <h3 className="text-lg font-bold text-gray-900 line-clamp-1">{course.title}</h3>
              <p className="text-gray-500 mt-1 line-clamp-2 text-sm">{course.description}</p>
              
              <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 rounded-full bg-gray-200 border-2 border-white shadow-sm flex items-center justify-center text-xs overflow-hidden">
                    {course.teacherId?.avatar ? <img src={course.teacherId.avatar} /> : course.teacherId?.fullName?.charAt(0)}
                  </div>
                  <span className="text-xs text-gray-600">{course.teacherId?.fullName}</span>
                </div>
                <span className="text-indigo-600 font-bold">${course.price}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
