"use client";

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/providers/AuthProvider';

export default function SessionPage() {
  const { id } = useParams(); // Jitsi Room Name
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.push('/login');
      return;
    }

    const domain = 'meet.jit.si';
    const numOrStrId = typeof id === 'string' ? id : (id?.[0] || 'Room');
    const options = {
      roomName: numOrStrId,
      width: '100%',
      height: '100%',
      parentNode: document.querySelector('#jitsi-container'),
      userInfo: {
        displayName: user.fullName
      },
      configOverwrite: {
        startWithAudioMuted: true,
        startWithVideoMuted: true,
      },
    };

    // Load Jitsi Meet API script dynamically
    const script = document.createElement('script');
    script.src = `https://${domain}/external_api.js`;
    script.async = true;
    script.onload = () => {
      // @ts-ignore
      const api = new window.JitsiMeetExternalAPI(domain, options);
    };
    document.body.appendChild(script);

    return () => {
      // Cleanup
      script.remove();
      const container = document.getElementById('jitsi-container');
      if (container) container.innerHTML = '';
    };
  }, [id, user, loading, router]);

  if (loading || !user) return <div className="p-8">Loading Session...</div>;

  return (
    <div className="h-screen w-full bg-slate-900 flex flex-col">
      <div className="p-4 bg-slate-800 text-white flex justify-between items-center">
        <h1 className="text-xl font-bold">Live Session: {id}</h1>
        <button onClick={() => router.back()} className="px-4 py-2 bg-red-500 rounded hover:bg-red-600">Leave Session</button>
      </div>
      <div id="jitsi-container" className="flex-1 w-full" />
    </div>
  );
}
