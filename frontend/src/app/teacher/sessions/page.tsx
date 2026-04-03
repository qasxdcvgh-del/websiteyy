"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import api from '@/lib/axios';
import Link from 'next/link';

export default function TeacherSessions() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form state
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('');
  const [jitsiRoomName, setJitsiRoomName] = useState('');

  const fetchSessions = async () => {
    try {
      const res = await api.get('/teacher/content');
      setSessions(res.data.sessions);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchSessions();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/teacher/sessions', { title, startTime, jitsiRoomName });
      setTitle(''); setStartTime(''); setJitsiRoomName('');
      fetchSessions();
    } catch (err) {
      alert('Failed to schedule session');
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Manage Live Sessions</h1>

      {/* Form */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 mb-8">
        <h2 className="text-xl font-semibold mb-4">Schedule New Session</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Session Title</label>
              <input type="text" required value={title} onChange={e => setTitle(e.target.value)}
                className="w-full border border-gray-300 rounded p-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Start Time</label>
              <input type="datetime-local" required value={startTime} onChange={e => setStartTime(e.target.value)}
                className="w-full border border-gray-300 rounded p-2" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Jitsi Room Name (Unique ID)</label>
            <div className="flex gap-2">
              <input type="text" required value={jitsiRoomName} onChange={e => setJitsiRoomName(e.target.value.replace(/[^a-zA-Z0-9]/g, ''))}
                placeholder="e.g. EduSessionAppIntro123"
                className="flex-1 border border-gray-300 rounded p-2" />
              <button type="button" onClick={() => setJitsiRoomName(`Session_${Math.random().toString(36).substr(2, 9)}`)}
                className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300 text-sm font-medium">Generate</button>
            </div>
          </div>
          <button type="submit" className="bg-brand-600 text-white px-6 py-2 rounded hover:bg-brand-700">
            Schedule Session
          </button>
        </form>
      </div>

      {/* List */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Scheduled Sessions</h2>
        {loading ? <p>Loading...</p> : sessions.length === 0 ? <p>No sessions found.</p> : (
          <div className="space-y-4">
            {sessions.map(sess => (
              <div key={sess._id} className="bg-white p-4 rounded shadow-sm border border-slate-100 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-lg">{sess.title}</h3>
                  <p className="text-sm text-gray-500">Starts: {new Date(sess.startTime).toLocaleString()}</p>
                  <p className="text-sm text-gray-400 mt-1">Room: {sess.jitsiRoomName}</p>
                </div>
                <Link href={`/session/${sess.jitsiRoomName}`} className="bg-brand-50 text-brand-700 px-4 py-2 rounded-lg font-medium hover:bg-brand-100 transition-colors">
                  Join Room
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
