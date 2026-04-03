'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { Loader2, PlayCircle, FileText, CheckCircle2, Lock } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import api from '@/lib/axios';

export default function CourseDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentForm, setPaymentForm] = useState({ transactionNumber: '', screenshot: '' });
  const [submittingPayment, setSubmittingPayment] = useState(false);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const res = await api.get(`/student/courses/${id}`);
        if (res.success) {
          setData(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  const handleEnrollClick = () => {
    if (data?.isApproved) {
      router.push(`/student/learn/${id}`);
    } else {
      setPaymentModalOpen(true);
    }
  };

  const submitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingPayment(true);
    try {
      const res = await api.post('/student/payments', {
        courseId: id,
        ...paymentForm
      });
      if (res.success) {
        toast.success('Payment submitted! Awaiting teacher approval.');
        setPaymentModalOpen(false);
        setData({ ...data, paymentStatus: 'pending' });
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit payment');
    } finally {
      setSubmittingPayment(false);
    }
  };

  if (loading) return (
    <div className="max-w-4xl mx-auto space-y-8">
      <Skeleton className="w-full h-64 rounded-xl" />
      <div className="space-y-4">
        <Skeleton className="w-3/4 h-10" />
        <Skeleton className="w-1/2 h-6" />
      </div>
    </div>
  );

  if (!data?.course) return <div className="text-center py-20">Course not found.</div>;

  const { course, chapters, isApproved, paymentStatus } = data;

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="relative rounded-2xl overflow-hidden bg-slate-900 border">
        <img 
          src={course.thumbnail} 
          alt={course.title}
          className="w-full h-80 object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent flex flex-col justify-end p-8">
          <div className="inline-flex items-center gap-2 text-white/80 mb-4 text-sm font-medium">
            <span className="bg-primary px-2 py-1 rounded text-white">${course.price}</span>
            • By {course.teacherId?.fullName}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">{course.title}</h1>
          <p className="text-slate-300 max-w-2xl line-clamp-3 mb-6">{course.description}</p>
          
          <div>
            {isApproved ? (
              <button onClick={handleEnrollClick} className="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-lg font-medium transition-colors">
                Continue Learning
              </button>
            ) : paymentStatus === 'pending' ? (
              <button disabled className="bg-yellow-500/20 text-yellow-300 border border-yellow-500/50 px-8 py-3 rounded-lg font-medium cursor-not-allowed">
                Approval Pending
              </button>
            ) : paymentStatus === 'rejected' ? (
              <button onClick={() => setPaymentModalOpen(true)} className="bg-red-500 hover:bg-red-600 text-white px-8 py-3 rounded-lg font-medium transition-colors">
                Payment Rejected - Try Again
              </button>
            ) : (
              <button onClick={handleEnrollClick} className="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-lg font-medium transition-colors">
                Enroll Now
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <h2 className="text-2xl font-bold">Course Curriculum</h2>
          <div className="space-y-4">
            {chapters.length === 0 ? (
              <p className="text-slate-500">No content added yet.</p>
            ) : (
              chapters.map((chapter: any, idx: number) => (
                <Card key={chapter._id} className="p-0 overflow-hidden border-slate-200">
                  <div className="bg-slate-50 px-6 py-4 border-b">
                    <h3 className="font-medium text-slate-800">Chapter {idx + 1}: {chapter.title}</h3>
                  </div>
                  <div className="divide-y">
                    {chapter.contents?.map((content: any) => (
                      <div key={content._id} className="flex items-center gap-3 px-6 py-3 hover:bg-slate-50 transition-colors">
                        {content.type === 'video' ? <PlayCircle className="w-5 h-5 text-slate-400" /> : <FileText className="w-5 h-5 text-slate-400" />}
                        <span className="text-sm font-medium text-slate-600 flex-1">{content.title}</span>
                        {content.isLocked && <Lock className="w-4 h-4 text-slate-400" />}
                      </div>
                    ))}
                    {!chapter.contents?.length && (
                      <div className="px-6 py-4 text-sm text-slate-500">Empty chapter</div>
                    )}
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
        
        <div className="space-y-6">
          <Card className="border-slate-200">
            <h3 className="font-semibold mb-4">What's included</h3>
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="flex gap-2 items-center"><CheckCircle2 className="w-4 h-4 text-primary" /> Full lifetime access</li>
              <li className="flex gap-2 items-center"><CheckCircle2 className="w-4 h-4 text-primary" /> Access on mobile and web</li>
              <li className="flex gap-2 items-center"><CheckCircle2 className="w-4 h-4 text-primary" /> Certificate of completion</li>
            </ul>
          </Card>
        </div>
      </div>

      <Modal isOpen={paymentModalOpen} onClose={() => !submittingPayment && setPaymentModalOpen(false)} title="Submit Payment Proof">
        <form onSubmit={submitPayment} className="space-y-4">
          <p className="text-sm text-slate-600 mb-4">
            To unlock this course, please transfer <strong>${course.price}</strong> and upload the receipt.
          </p>
          <div>
            <label className="block text-sm font-medium mb-1">Transaction Number</label>
            <input 
              required type="text" 
              className="w-full border rounded-lg px-4 py-2 outline-none focus:border-primary"
              value={paymentForm.transactionNumber}
              onChange={e => setPaymentForm({...paymentForm, transactionNumber: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Screenshot URL (Cloudinary link for now)</label>
            <input 
              required type="text" 
              placeholder="https://..."
              className="w-full border rounded-lg px-4 py-2 outline-none focus:border-primary"
              value={paymentForm.screenshot}
              onChange={e => setPaymentForm({...paymentForm, screenshot: e.target.value})}
            />
          </div>
          <button 
            type="submit" 
            disabled={submittingPayment}
            className="w-full bg-primary text-white py-2.5 rounded-lg flex justify-center mt-6 hover:bg-primary/90 disabled:opacity-50"
          >
            {submittingPayment ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Submit Proof'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
