"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import api from '@/lib/axios';

export default function TeacherAssignments() {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [deadline, setDeadline] = useState('');

  const fetchAssignments = async () => {
    try {
      const res = await api.get('/teacher/content');
      setAssignments(res.data.assignments);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchAssignments();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/teacher/assignments', { title, description, fileUrl, deadline });
      setTitle(''); setDescription(''); setFileUrl(''); setDeadline('');
      fetchAssignments();
    } catch (err) {
      alert('Failed to create assignment');
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Manage Assignments</h1>

      {/* Form */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 mb-8">
        <h2 className="text-xl font-semibold mb-4">Create New Assignment</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Title</label>
              <input type="text" required value={title} onChange={e => setTitle(e.target.value)}
                className="w-full border border-gray-300 rounded p-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Deadline</label>
              <input type="datetime-local" required value={deadline} onChange={e => setDeadline(e.target.value)}
                className="w-full border border-gray-300 rounded p-2" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea required value={description} onChange={e => setDescription(e.target.value)}
              className="w-full border border-gray-300 rounded p-2"></textarea>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Supporting File URL (Optional)</label>
            <input type="url" value={fileUrl} onChange={e => setFileUrl(e.target.value)}
              className="w-full border border-gray-300 rounded p-2" />
          </div>
          <button type="submit" className="bg-brand-600 text-white px-6 py-2 rounded hover:bg-brand-700">
            Create Assignment
          </button>
        </form>
      </div>

      {/* List */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Active Assignments</h2>
        {loading ? <p>Loading...</p> : assignments.length === 0 ? <p>No assignments found.</p> : (
          <div className="space-y-4">
            {assignments.map(assg => (
              <div key={assg._id} className="bg-white p-4 rounded shadow-sm border border-slate-100 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-lg">{assg.title}</h3>
                  <p className="text-sm text-gray-500">Due: {new Date(assg.deadline).toLocaleString()}</p>
                  <p className="mt-1">{assg.description}</p>
                </div>
                {assg.fileUrl && (
                  <a href={assg.fileUrl} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline">
                    View Attachment
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
