'use client';
import { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import api from '@/lib/axios';

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [currentImage, setCurrentImage] = useState<string | null>(null);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      const res = await api.get('/admin/payments?page=1&limit=100');
      if (res.success) {
        setPayments(res.data.payments);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Platform Payments Review</h1>
        <p className="text-slate-500 mt-1">Monitor all platform transaction receipts holistically.</p>
      </div>

      <Card className="p-0 overflow-hidden border-slate-200">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b">
              <tr>
                <th className="px-6 py-4 font-medium">Student</th>
                <th className="px-6 py-4 font-medium">Course</th>
                <th className="px-6 py-4 font-medium">Trans. Code</th>
                <th className="px-6 py-4 font-medium">Proof</th>
                <th className="px-6 py-4 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i}><td colSpan={5} className="p-4"><Skeleton className="h-8 w-full" /></td></tr>
                ))
              ) : payments.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-500">No payments found.</td></tr>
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
                    <td className="px-6 py-4 text-right">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        payment.status === 'approved' ? 'bg-green-100 text-green-700' :
                        payment.status === 'rejected' ? 'bg-red-100 text-red-700' :
                        'bg-amber-100 text-amber-700'
                      }`}>
                        {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                      </span>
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
