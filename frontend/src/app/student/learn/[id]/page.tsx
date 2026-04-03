'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { PlayCircle, FileText, CheckCircle2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/Skeleton';
import api from '@/lib/axios';

export default function StudyPage() {
  const { id } = useParams();
  const router = useRouter();
  
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeContent, setActiveContent] = useState<any>(null);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const res = await api.get(`/student/courses/${id}`);
        if (res.success) {
          if (!res.data.isApproved) {
            router.push(`/student/courses/${id}`);
            return;
          }
          setData(res.data);
          // Set first content as active by default
          if (res.data.chapters?.length > 0 && res.data.chapters[0].contents?.length > 0) {
            setActiveContent(res.data.chapters[0].contents[0]);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id, router]);

  const markCompleted = async (contentId: string) => {
    try {
      await api.post('/student/progress', { courseId: id, contentId });
      // Update local state lightly (just visualizing it by color won't hurt, but for now we rely on a refetch or optimistic UI)
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) return (
    <div className="flex h-[calc(100vh-64px)] -m-4 md:-m-8">
      <div className="flex-1 p-8"><Skeleton className="w-full h-[60vh] rounded-xl" /></div>
      <div className="w-80 border-l p-4"><Skeleton className="w-full h-full rounded-xl" /></div>
    </div>
  );

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-64px)] -m-4 md:-m-6 lg:-m-8">
      {/* Video / Content Player */}
      <div className="flex-1 bg-slate-50 overflow-y-auto flex flex-col p-4 md:p-8">
        <div className="flex-1 flex flex-col max-w-5xl w-full mx-auto">
          {activeContent ? (
            <div className="flex-1 flex flex-col">
              <div className="aspect-video bg-black rounded-xl overflow-hidden shadow-lg border relative flex-shrink-0">
                {activeContent.type === 'video' ? (
                  <video 
                    controls 
                    className="w-full h-full object-contain"
                    src={activeContent.url}
                    onEnded={() => markCompleted(activeContent._id)}
                  />
                ) : (
                  <div className="flex items-center justify-center h-full bg-slate-100 flex-col gap-4">
                    <FileText className="w-16 h-16 text-primary" />
                    <a href={activeContent.url} target="_blank" rel="noreferrer" className="text-primary hover:underline font-medium p-2 bg-white rounded shadow">
                      Open PDF Document
                    </a>
                  </div>
                )}
              </div>
              <div className="mt-6 flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">{activeContent.title}</h2>
                  <p className="text-sm text-slate-500 mt-1">{data?.course?.title}</p>
                </div>
                <button 
                  onClick={() => markCompleted(activeContent._id)} 
                  className="flex items-center gap-2 text-primary bg-primary/10 px-4 py-2 rounded-lg hover:bg-primary/20 transition-colors font-medium text-sm"
                >
                  <CheckCircle2 className="w-4 h-4" /> Mark Complete
                </button>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-400">
              Select content from the sidebar to begin.
            </div>
          )}
        </div>
      </div>

      {/* Sidebar Chapters List */}
      <div className="w-full md:w-80 lg:w-96 border-l bg-white flex flex-col h-full overflow-hidden shrink-0">
        <div className="p-4 border-b bg-slate-50 shrink-0">
          <h3 className="font-semibold text-slate-900">Course Content</h3>
        </div>
        <div className="flex-1 overflow-y-auto w-full">
          {data?.chapters?.map((chapter: any, idx: number) => (
            <div key={chapter._id} className="border-b last:border-b-0">
              <div className="px-4 py-3 bg-slate-50/50">
                <h4 className="text-sm font-semibold text-slate-700">Chapter {idx + 1}: {chapter.title}</h4>
              </div>
              <div>
                {chapter.contents?.map((content: any) => (
                  <button
                    key={content._id}
                    onClick={() => setActiveContent(content)}
                    className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors text-sm hover:bg-slate-50 ${
                      activeContent?._id === content._id ? 'bg-primary/5 border-l-2 border-primary' : 'border-l-2 border-transparent'
                    }`}
                  >
                    {content.type === 'video' ? (
                      <PlayCircle className={`w-4 h-4 mt-0.5 shrink-0 ${activeContent?._id === content._id ? 'text-primary' : 'text-slate-400'}`} />
                    ) : (
                      <FileText className={`w-4 h-4 mt-0.5 shrink-0 ${activeContent?._id === content._id ? 'text-primary' : 'text-slate-400'}`} />
                    )}
                    <span className={`flex-1 font-medium ${activeContent?._id === content._id ? 'text-primary' : 'text-slate-600'}`}>
                      {content.title}
                    </span>
                  </button>
                ))}
                {!chapter.contents?.length && (
                  <div className="px-4 py-2 text-xs text-slate-400">No content available</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
