"use client";

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/providers/AuthProvider';
import api from '@/lib/axios';
import Link from 'next/link';
import { loadStripe } from '@stripe/stripe-js';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_KEY || 'pk_test_123');

export default function ViewTeacherContent() {
  const params = useParams();
  const { user } = useAuth();
  const router = useRouter();
  
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Submission form state
  const [activeAssignment, setActiveAssignment] = useState<string | null>(null);
  const [fileUrl, setFileUrl] = useState('');

  useEffect(() => {
    if (!user) return;
    
    api.get(`/student/teacher/${params.id}/content`)
      .then(res => {
        setData(res.data);
      })
      .catch(err => {
        setError(err.response?.data?.message || 'Error loading content');
      })
      .finally(() => setLoading(false));
  }, [user, params.id]);

  const handlePayment = async () => {
    try {
      // Create payment intent
      const res = await api.post('/payment/create-intent', { teacherId: params.id, amount: 50 });
      alert('Mock payment successful - webhook would update access');
      // In a real app, redirect to Stripe Checkout or mount elements here.
    } catch (err) {
      alert('Payment failed');
    }
  };

  const submitAssignment = async (e: React.FormEvent, assignmentId: string) => {
    e.preventDefault();
    try {
      await api.post(`/student/assignments/${assignmentId}/submit`, { fileUrl });
      alert('Submitted successfully');
      setFileUrl('');
      setActiveAssignment(null);
    } catch (err) {
      alert('Failed to submit assignment');
    }
  };

  if (loading) return <div className="p-8">Loading content...</div>;
  if (error) return <div className="p-8 text-red-500">{error}</div>;

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/student" className="text-slate-500 hover:text-slate-800">← Back</Link>
          <h1 className="text-3xl font-bold">Course Content</h1>
        </div>

        {!data.hasPaid ? (
          <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-100 text-center">
            <h2 className="text-2xl font-bold mb-4">Course Locked</h2>
            <p className="text-slate-500 mb-6">You need to pay the subscription fee to access this teacher's content.</p>
            <button onClick={handlePayment} className="bg-brand-600 text-white px-8 py-3 rounded-lg font-bold shadow-md hover:bg-brand-700">
              Pay $50.00 to Unlock
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              {/* Materials */}
              <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <h2 className="text-xl font-bold mb-4">Materials</h2>
                {data.materials.length === 0 ? <p className="text-slate-500">No materials available.</p> : (
                  <div className="space-y-4">
                    {data.materials.map((mat: any) => (
                      <div key={mat._id} className="p-4 border rounded-lg hover:border-brand-300">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-semibold text-lg">{mat.title}</h3>
                            <p className="text-sm text-slate-500 capitalize">{mat.type}</p>
                            <p className="text-slate-600 mt-2 text-sm">{mat.description}</p>
                          </div>
                          <a href={mat.url} target="_blank" rel="noreferrer" className="text-brand-600 font-medium whitespace-nowrap px-4 py-2 bg-brand-50 rounded-lg">Open File</a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Assignments */}
              <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <h2 className="text-xl font-bold mb-4">Assignments</h2>
                {data.assignments.length === 0 ? <p className="text-slate-500">No assignments.</p> : (
                  <div className="space-y-4">
                    {data.assignments.map((assg: any) => (
                      <div key={assg._id} className="p-4 border rounded-lg">
                        <h3 className="font-semibold text-lg">{assg.title}</h3>
                        <p className="text-sm text-red-500">Due: {new Date(assg.deadline).toLocaleString()}</p>
                        <p className="text-slate-600 mt-2 text-sm max-w-xl">{assg.description}</p>
                        
                        <div className="mt-4 flex gap-4">
                          {assg.fileUrl && (
                            <a href={assg.fileUrl} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline text-sm font-medium">Download Attachment</a>
                          )}
                          <button onClick={() => setActiveAssignment(assg._id)} className="text-slate-700 hover:text-brand-600 text-sm font-medium">Add Submission</button>
                        </div>
                        
                        {activeAssignment === assg._id && (
                          <form onSubmit={(e) => submitAssignment(e, assg._id)} className="mt-4 flex gap-3">
                            <input type="url" required placeholder="Submission File URL" value={fileUrl} onChange={e => setFileUrl(e.target.value)}
                              className="flex-1 text-sm border rounded px-3 py-2" />
                            <button type="submit" className="bg-brand-600 text-white px-4 py-2 rounded text-sm">Submit</button>
                          </form>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Sidebar (Sessions & Chat) */}
            <div className="space-y-6">
              <div className="bg-brand-900 text-white p-6 rounded-xl shadow-sm">
                <h2 className="text-xl font-bold mb-4">Live Sessions</h2>
                {data.sessions.length === 0 ? <p className="text-white/70">No upcoming sessions.</p> : (
                  <div className="space-y-4">
                    {data.sessions.map((sess: any) => (
                      <div key={sess._id} className="border border-white/20 p-4 rounded-lg">
                        <h3 className="font-semibold text-lg">{sess.title}</h3>
                        <p className="text-sm text-brand-100 mb-4">{new Date(sess.startTime).toLocaleString()}</p>
                        <Link href={`/session/${sess.jitsiRoomName}`} className="block text-center w-full bg-white text-brand-900 font-bold py-2 rounded shadow hover:bg-brand-50">Join Session</Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <Link href={`/student/chat/${params.id}`} className="block w-full bg-white p-6 rounded-xl shadow-sm border border-slate-100 text-center hover:border-brand-500 group">
                <h2 className="text-xl font-bold text-slate-800 group-hover:text-brand-600">Open Private Chat</h2>
                <p className="text-sm text-slate-500 mt-1">Chat directly with the teacher</p>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
