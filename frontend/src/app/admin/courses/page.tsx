'use client';
import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

export default function AdminCourses() {
  const [courses, setCourses] = useState<any[]>([]);
  const router = useRouter();

  const fetchCourses = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await axios.get('http://localhost:5000/api/admin/courses', { headers: { Authorization: `Bearer ${token}` } });
      setCourses(res.data.data.courses);
    } catch {
      toast.error('Failed to load courses');
    }
  };

  useEffect(() => { fetchCourses(); }, []);

  const deleteCourse = async (id: string) => {
    if (!window.confirm('Delete this course globally?')) return;
    const token = localStorage.getItem('token');
    try {
      await axios.delete(`http://localhost:5000/api/admin/courses/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      toast.success('Course deleted');
      fetchCourses();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Platform Courses</h1>
        <button onClick={() => router.push('/teacher')} className="px-4 py-2 bg-indigo-600 text-white rounded-lg shadow-sm hover:bg-indigo-700 font-medium">
          Create Course Studio (Bypass)
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {courses.map(course => (
          <div key={course._id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <h3 className="text-xl font-bold text-gray-900 line-clamp-1">{course.title}</h3>
            <p className="text-gray-500 mt-2 line-clamp-2 text-sm">{course.description}</p>
            <div className="mt-4 flex justify-between items-center border-t border-gray-50 pt-4">
              <span className="text-xs text-gray-500">By: {course.teacherId?.fullName}</span>
              <button onClick={() => deleteCourse(course._id)} className="text-xs bg-red-50 text-red-600 px-3 py-1 rounded-md hover:bg-red-100">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
