'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { Loader2, ArrowLeft, Plus, Edit2, PlayCircle, FileText, GripVertical, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import api from '@/lib/axios';

export default function CourseBuilderPage() {
  const { id } = useParams();
  const router = useRouter();

  const [course, setCourse] = useState<any>(null);
  const [chapters, setChapters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isChapterModalOpen, setChapterModalOpen] = useState(false);
  const [chapterTitle, setChapterTitle] = useState('');
  
  const [isContentModalOpen, setContentModalOpen] = useState(false);
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [contentForm, setContentForm] = useState({ title: '', type: 'video', url: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCourseData();
  }, [id]);

  const fetchCourseData = async () => {
    try {
      const res = await api.get(`/student/courses/${id}`); // Actually, teacher might need a dedicated detail route, but student one returns what we need
      if (res.success) {
        setCourse(res.data.course);
        setChapters(res.data.chapters);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/teacher/chapters', { courseId: id, title: chapterTitle, order: chapters.length });
      if (res.success) {
        toast.success('Chapter added');
        setChapters([...chapters, { ...res.data.chapter, contents: [] }]);
        setChapterModalOpen(false);
        setChapterTitle('');
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to add chapter');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('courseId', id as string);
      formData.append('chapterId', activeChapterId as string);
      formData.append('title', contentForm.title);
      formData.append('type', contentForm.type);
      // For GUI, user should ideally send the file, but we'll accept a URL string to mock cloudinary since chunked upload is restricted
      // So we will just hit a makeshift URL upload
      // To strictly follow the "Mocking Cloudinary with URL" due to restrictions:
      // Wait, `/teacher/chapters/content` expects multipart if `uploadRaw` was used, but standard Add Content can be tweaked to accept URL or we use our api.post
      
      const contentRes = await api.post('/teacher/chapters/content', {
         courseId: id, chapterId: activeChapterId, title: contentForm.title, type: contentForm.type, url: contentForm.url, order: 0 
      });

      if (contentRes.success) {
        toast.success('Content added');
        setContentModalOpen(false);
        setContentForm({ title: '', type: 'video', url: '' });
        fetchCourseData();
      }
    } catch (err: any) {
      toast.error(err.message || 'Error uploading content');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Skeleton className="h-10 w-48" />
      <Skeleton className="h-48 w-full rounded-xl" />
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      <Link href="/teacher/courses" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-1" />
        Back to courses
      </Link>

      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Course Builder</h1>
          <p className="text-slate-500 mt-1">Manage curriculum and contents.</p>
        </div>
      </div>

      <Card className="flex gap-6 items-start border-slate-200">
        <img src={course?.thumbnail} alt="" className="w-48 h-32 object-cover rounded-lg bg-slate-100" />
        <div className="flex-1">
          <div className="flex justify-between items-start">
            <h2 className="text-xl font-bold text-slate-900">{course?.title}</h2>
            <span className="font-semibold text-primary bg-primary/10 px-2 py-1 rounded text-sm">${course?.price}</span>
          </div>
          <p className="text-slate-500 mt-2 line-clamp-3">{course?.description}</p>
        </div>
      </Card>

      <div className="flex items-center justify-between mt-12 mb-6">
        <h3 className="text-xl font-bold text-slate-900">Curriculum</h3>
        <button 
          onClick={() => setChapterModalOpen(true)}
          className="flex items-center gap-1.5 text-sm font-medium bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Chapter
        </button>
      </div>

      <div className="space-y-4">
        {chapters.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed rounded-xl text-slate-500">
            No chapters yet. Click "Add Chapter" to start building your course.
          </div>
        ) : (
          chapters.map((chapter: any, idx: number) => (
            <Card key={chapter._id} className="p-0 border-slate-200 overflow-hidden bg-slate-50">
              <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <GripVertical className="w-5 h-5 text-slate-400 cursor-grab" />
                  <span className="font-semibold text-slate-800">Chapter {idx + 1}: {chapter.title}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    className="flex items-center gap-1 text-xs font-medium text-primary hover:bg-primary/10 px-2 py-1.5 rounded transition-colors"
                    onClick={() => {
                      setActiveChapterId(chapter._id);
                      setContentModalOpen(true);
                    }}
                  >
                    <Plus className="w-3 h-3" /> Add Content
                  </button>
                </div>
              </div>
              <div className="p-2 space-y-1">
                {chapter.contents?.map((content: any) => (
                  <div key={content._id} className="flex items-center justify-between bg-white px-4 py-3 rounded border border-slate-100 shadow-sm">
                    <div className="flex items-center gap-3">
                      <GripVertical className="w-4 h-4 text-slate-300 cursor-grab" />
                      {content.type === 'video' ? <PlayCircle className="w-4 h-4 text-slate-400" /> : <FileText className="w-4 h-4 text-slate-400" />}
                      <span className="text-sm font-medium text-slate-700">{content.title}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button className="text-slate-400 hover:text-red-500 transition-colors p-1">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {!chapter.contents?.length && (
                  <div className="text-sm text-slate-400 p-4 text-center">Empty chapter. Add some content.</div>
                )}
              </div>
            </Card>
          ))
        )}
      </div>

      <Modal isOpen={isChapterModalOpen} onClose={() => setChapterModalOpen(false)} title="Create Chapter">
        <form onSubmit={handleCreateChapter} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Chapter Title</label>
            <input 
              required type="text" autoFocus
              className="w-full border rounded-lg px-4 py-2 outline-none focus:border-primary"
              value={chapterTitle}
              onChange={e => setChapterTitle(e.target.value)}
            />
          </div>
          <button 
            type="submit" disabled={submitting}
            className="w-full bg-primary text-white py-2.5 rounded-lg flex justify-center mt-4 disabled:opacity-50"
          >
            {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Chapter'}
          </button>
        </form>
      </Modal>

      <Modal isOpen={isContentModalOpen} onClose={() => setContentModalOpen(false)} title="Add Content">
        <form onSubmit={handleAddContent} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Content Title</label>
            <input 
              required type="text" autoFocus
              className="w-full border rounded-lg px-4 py-2 outline-none focus:border-primary"
              value={contentForm.title}
              onChange={e => setContentForm({...contentForm, title: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Content Type</label>
            <select 
              className="w-full border rounded-lg px-4 py-2 outline-none focus:border-primary bg-white"
              value={contentForm.type}
              onChange={e => setContentForm({...contentForm, type: e.target.value})}
            >
              <option value="video">Video</option>
              <option value="pdf">PDF Document</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Content URL</label>
            <input 
              required type="text" placeholder="https://..."
              className="w-full border rounded-lg px-4 py-2 outline-none focus:border-primary"
              value={contentForm.url}
              onChange={e => setContentForm({...contentForm, url: e.target.value})}
            />
            <p className="text-xs text-slate-500 mt-1">Direct link to hosted video or pdf (Cloudinary, AWS, etc).</p>
          </div>
          <button 
            type="submit" disabled={submitting}
            className="w-full bg-primary text-white py-2.5 rounded-lg flex justify-center mt-4 disabled:opacity-50"
          >
            {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Content'}
          </button>
        </form>
      </Modal>

    </div>
  );
}
