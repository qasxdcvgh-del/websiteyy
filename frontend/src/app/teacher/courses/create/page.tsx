'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { Loader2, ArrowLeft, UploadCloud } from 'lucide-react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import api from '@/lib/axios';

export default function CreateCoursePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    thumbnailRaw: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await api.post('/teacher/courses', {
        title: formData.title,
        description: formData.description,
        price: Number(formData.price),
        thumbnail: formData.thumbnailRaw || 'https://via.placeholder.com/800x450'
      });
      
      if (res.success) {
        toast.success('Course created successfully!');
        router.push(`/teacher/courses/${res.data.course._id}`);
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to create course');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link href="/teacher/courses" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-1" />
        Back to courses
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-slate-900">Create New Course</h1>
        <p className="text-slate-500 mt-1">Fill in the details to start building your course.</p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-5 flex flex-col">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Course Title</label>
            <input 
              required
              type="text"
              placeholder="e.g. Advanced Frontend Development"
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea 
              required
              rows={4}
              placeholder="What will students learn in this course?"
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all resize-y"
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Price (USD)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">$</span>
                <input 
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  className="w-full pl-8 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                  value={formData.price}
                  onChange={e => setFormData({...formData, price: e.target.value})}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Thumbnail Image URL</label>
              <input 
                required
                type="text"
                placeholder="https://..."
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                value={formData.thumbnailRaw}
                onChange={e => setFormData({...formData, thumbnailRaw: e.target.value})}
              />
              <p className="text-xs text-slate-500 mt-1">Direct link to an image file.</p>
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button 
              type="button"
              onClick={() => router.back()}
              className="px-6 py-2.5 rounded-lg font-medium text-slate-600 hover:bg-slate-100 transition-colors mr-3"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={loading}
              className="bg-primary hover:bg-primary/90 text-white px-6 py-2.5 rounded-lg font-medium transition-colors flex items-center justify-center disabled:opacity-50 min-w-[140px]"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Create Course'}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
}
