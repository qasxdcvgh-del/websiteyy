'use client';
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { Check, X, Eye } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import api from '@/lib/axios';

export default function TeacherPaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [currentImage, setCurrentImage] = useState<string | null>(null);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      const res = await api.get('/teacher/payments?page=1&limit=50');
      if (res.success) {
        setPayments(res.data.payments);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id: string, action: 'approve' | 'reject') => {
    try {
      // Assuming patch payload sets status
      const res = await api.patch(`/teacher/payments/${id}`, { status: action === 'approve' ? 'approved' : 'rejected' });
      if (res.success) {
        toast.success(`Payment ${action}d`);
        fetchPayments();
      }
    } catch (err: any) {
      toast.error(err.message || 'Action failed');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Manage Payments</h1>
        <p className="text-slate-500 mt-1">Review student payment receipts and grant course access.</p>
      </div>

      <Card className="p-0 overflow-hidden border-slate-200">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b">
              <tr>
                <th className="px-6 py-4 font-medium">Student</th>
                <th className="px-6 py-4 font-medium">Course</th>
                <th className="px-6 py-4 font-medium">Trans. Number</th>
                <th className="px-6 py-4 font-medium">Proof</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i}><td colSpan={6} className="p-4"><Skeleton className="h-8 w-full" /></td></tr>
                ))
              ) : payments.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-500">No payments found.</td></tr>
              ) : (
                payments.map(payment => (
                  <tr key={payment._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">{payment.studentId?.fullName}</td>
                    <td className="px-6 py-4 text-slate-600 line-clamp-1 max-w-[200px]">{payment.courseId?.title}</td>
                    <td className="px-6 py-4 text-slate-600 font-mono text-xs">{payment.transactionNumber}</td>
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => { setCurrentImage(payment.screenshot); setImageModalOpen(true); }}
                        className="flex items-center gap-1 text-primary hover:underline text-xs font-medium"
                      >
                        <Eye className="w-3 h-3" /> View
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        payment.status === 'approved' ? 'bg-green-100 text-green-700' :
                        payment.status === 'rejected' ? 'bg-red-100 text-red-700' :
                        'bg-amber-100 text-amber-700'
                      }`}>
                        {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      {payment.status === 'pending' && (
                        <>
                          <button onClick={() => handleAction(payment._id, 'approve')} className="inline-flex items-center justify-center w-8 h-8 rounded bg-green-50 text-green-600 hover:bg-green-100 transition-colors" title="Approve">
                            <Check className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleAction(payment._id, 'reject')} className="inline-flex items-center justify-center w-8 h-8 rounded bg-red-50 text-red-600 hover:bg-red-100 transition-colors" title="Reject">
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={imageModalOpen} onClose={() => setImageModalOpen(false)} title="Payment Proof">
        {currentImage ? (
          <img src={currentImage} alt="receipt" className="w-full rounded border bg-slate-50" />
        ) : (
          <div className="p-8 text-center text-slate-500">Invalid image URL</div>
        )}
        <div className="mt-4 flex justify-end">
          <button onClick={() => setImageModalOpen(false)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded font-medium transition-colors">
            Close
          </button>
        </div>
      </Modal>
    </div>
  );
}
