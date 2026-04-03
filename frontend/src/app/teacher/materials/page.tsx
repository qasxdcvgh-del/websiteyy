"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import api from '@/lib/axios';

export default function TeacherMaterials() {
  const { user } = useAuth();
  const [materials, setMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('pdf');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const fetchMaterials = async () => {
    try {
      const res = await api.get('/teacher/content');
      setMaterials(res.data.materials);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchMaterials();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return alert('Please select a file to upload');
    
    setUploading(true);
    try {
      // 1. Upload File
      const formData = new FormData();
      formData.append('file', file);
      
      const uploadRes = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      if (!uploadRes.success) throw new Error('Upload failed');
      
      const uploadedUrl = uploadRes.file.url;

      // 2. Create Material
      await api.post('/teacher/materials', { title, description, type, url: uploadedUrl });
      
      setTitle(''); setDescription(''); setFile(null);
      fetchMaterials();
    } catch (err) {
      console.error(err);
      alert('Failed to upload material');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Manage Materials</h1>

      {/* Upload Form */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 mb-8">
        <h2 className="text-xl font-semibold mb-4">Add New Material</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Title</label>
              <input type="text" required value={title} onChange={e => setTitle(e.target.value)}
                className="w-full border border-gray-300 rounded p-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Type</label>
              <select value={type} onChange={e => setType(e.target.value)}
                className="w-full border border-gray-300 rounded p-2">
                <option value="pdf">PDF Document</option>
                <option value="video">Video URL</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)}
              className="w-full border border-gray-300 rounded p-2"></textarea>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">File Upload (PDF/Image/Video)</label>
            <input type="file" required onChange={e => setFile(e.target.files ? e.target.files[0] : null)}
              className="w-full border border-gray-300 rounded p-2" />
          </div>
          <button type="submit" disabled={uploading} className="bg-brand-600 text-white px-6 py-2 rounded hover:bg-brand-700 disabled:opacity-50">
            {uploading ? 'Uploading...' : 'Upload'}
          </button>
        </form>
      </div>

      {/* List */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Uploaded Materials</h2>
        {loading ? <p>Loading...</p> : materials.length === 0 ? <p>No materials found.</p> : (
          <div className="space-y-4">
            {materials.map(mat => (
              <div key={mat._id} className="bg-white p-4 rounded shadow-sm border border-slate-100 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-lg">{mat.title}</h3>
                  <p className="text-sm text-gray-500">{mat.type.toUpperCase()} • {new Date(mat.createdAt).toLocaleDateString()}</p>
                  <p className="mt-1">{mat.description}</p>
                </div>
                <a href={mat.url} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline font-medium">
                  View File
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
