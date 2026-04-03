'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

export default function AdminSettings() {
  const [settings, setSettings] = useState({ primaryColor: '#4f46e5', platformName: 'Education Platform' });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    axios.get('http://localhost:5000/api/settings')
      .then(res => {
        if (res.data.data.settings) {
          setSettings(res.data.data.settings);
        }
      }).catch(() => null);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem('token');
    
    try {
      await axios.patch('http://localhost:5000/api/settings', settings, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Theme Settings Saved! Refresh to apply globally.');
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Platform Identity</h1>
      
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <form onSubmit={handleSave} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Platform Name</label>
            <input 
              type="text" 
              value={settings.platformName}
              onChange={(e) => setSettings({...settings, platformName: e.target.value})}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Primary Aesthetic Color</label>
            <div className="flex items-center space-x-4">
              <input 
                type="color" 
                value={settings.primaryColor}
                onChange={(e) => setSettings({...settings, primaryColor: e.target.value})}
                className="h-12 w-24 cursor-pointer rounded-md border-0"
              />
              <input 
                type="text" 
                value={settings.primaryColor}
                onChange={(e) => setSettings({...settings, primaryColor: e.target.value})}
                className="flex-1 p-3 border border-gray-300 rounded-lg font-mono text-gray-600"
              />
            </div>
            <p className="mt-2 text-sm text-gray-500">Choose the main accent color that reflects your brand identity.</p>
          </div>

          <div className="pt-6 border-t border-gray-100 flex justify-end">
            <button 
              type="submit" 
              disabled={loading}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Apply Theme Globally'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
