'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'react-hot-toast';
import api from '@/lib/axios';
import { useAuthStore } from '@/store/authStore';
import { Loader2 } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  
  const [formData, setFormData] = useState({ 
    fullName: '', 
    username: '', 
    phoneNumber: '', 
    password: '', 
    role: 'Student',
    educationalStage: 'Primary 1'
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await api.post('/auth/register', formData);
      if (res.success) {
        toast.success('Registration successful');
        setAuth(res.data.user, res.data.token);
        
        switch (res.data.user.role) {
          case 'Admin': return router.push('/admin');
          case 'Teacher': return router.push('/teacher/courses');
          case 'Student': return router.push('/student/courses');
          default: return router.push('/');
        }
      }
    } catch (error: any) {
      toast.error(error.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg border border-slate-100">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-primary text-white rounded-xl flex items-center justify-center text-xl font-bold mx-auto mb-4">
            E
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Create an account</h1>
          <p className="text-slate-500 mt-2">Join our learning platform today</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name (4 words)</label>
            <input
              type="text"
              required
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
            <input
              type="text"
              required
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number (Egyptian)</label>
            <input
              type="text"
              required
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
              value={formData.phoneNumber}
              onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password (min 8 chars)</label>
            <input
              type="password"
              required
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">I am a...</label>
            <select
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all bg-white"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            >
              <option value="Student">Student</option>
              <option value="Teacher">Teacher</option>
            </select>
          </div>

          {formData.role === 'Student' && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Educational Stage</label>
              <select
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all bg-white"
                value={formData.educationalStage}
                onChange={(e) => setFormData({ ...formData, educationalStage: e.target.value })}
              >
                <optgroup label="Primary Stage (ابتدائي)">
                  <option value="Primary 1">Primary 1 (First Grade)</option>
                  <option value="Primary 2">Primary 2 (Second Grade)</option>
                  <option value="Primary 3">Primary 3 (Third Grade)</option>
                  <option value="Primary 4">Primary 4 (Fourth Grade)</option>
                  <option value="Primary 5">Primary 5 (Fifth Grade)</option>
                  <option value="Primary 6">Primary 6 (Sixth Grade)</option>
                </optgroup>
                <optgroup label="Preparatory Stage (إعدادي)">
                  <option value="Prep 1">Prep 1 (First Grade)</option>
                  <option value="Prep 2">Prep 2 (Second Grade)</option>
                  <option value="Prep 3">Prep 3 (Third Grade)</option>
                </optgroup>
                <optgroup label="Secondary Stage (ثانوي)">
                  <option value="Secondary 1">Secondary 1 (First Grade)</option>
                  <option value="Secondary 2">Secondary 2 (Second Grade)</option>
                  <option value="Secondary 3">Secondary 3 (Third Grade)</option>
                </optgroup>
              </select>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center disabled:opacity-50 mt-6"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Register'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-6">
          Already have an account?{' '}
          <Link href="/login" className="text-primary hover:underline font-medium">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
