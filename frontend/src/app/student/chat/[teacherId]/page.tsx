"use client";

import { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/providers/AuthProvider';
import api from '@/lib/axios';
import { io, Socket } from 'socket.io-client';
import Link from 'next/link';

export default function StudentChat() {
  const { teacherId } = useParams();
  const { user } = useAuth();
  
  const [teacher, setTeacher] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputMsg, setInputMsg] = useState('');
  const [loading, setLoading] = useState(true);
  
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch teacher details & connect socket
  useEffect(() => {
    if (user && teacherId) {
      const initChat = async () => {
        try {
          // get connected teachers, find this one
          const res = await api.get('/student/teachers');
          const conn = res.data.find((c: any) => c.teacherId._id === teacherId);
          if (conn) setTeacher(conn.teacherId);

          // Get history
          const histRes = await api.get(`/chat/${teacherId}`);
          setMessages(histRes.data);
          setLoading(false);

          // Socket connect
          socketRef.current = io(process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000');
          
          const roomId = [user._id, teacherId].sort().join('_');
          socketRef.current.emit('join_chat', { roomId });
          
          socketRef.current.on('receive_message', (data) => {
            setMessages(prev => [...prev, data]);
          });
        } catch (err) {
          console.error(err);
        }
      };
      
      initChat();
    }

    return () => { socketRef.current?.disconnect(); };
  }, [user, teacherId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim() || !user || !teacher) return;

    const roomId = [user._id, teacher._id].sort().join('_');
    const msgData = {
      roomId,
      senderId: user._id,
      receiverId: teacher._id,
      content: inputMsg,
    };

    socketRef.current?.emit('send_message', msgData);
    setMessages(prev => [...prev, msgData]);
    setInputMsg('');
  };

  if (loading) return <div className="p-8">Loading Chat...</div>;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center py-8">
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col bg-white rounded-xl shadow-sm border border-slate-100 flex-1 overflow-hidden">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-100 bg-slate-900 text-white flex items-center justify-between">
          <div>
            <h2 className="font-bold text-xl">{teacher?.fullName}</h2>
            <p className="text-sm text-slate-400">@{teacher?.username}</p>
          </div>
          <Link href={`/student/teacher/${teacherId}`} className="text-sm bg-slate-800 px-4 py-2 rounded hover:bg-slate-700">Back to Course</Link>
        </div>
        
        {/* Messages */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-50">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.senderId === user?._id || m.senderId?.username === user?.username || m.senderId?._id === user?._id ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[70%] rounded-xl p-3 ${m.senderId === user?._id || m.senderId?.username === user?.username || m.senderId?._id === user?._id ? 'bg-brand-600 text-white rounded-tr-none' : 'bg-white border border-slate-200 text-slate-900 rounded-tl-none'}`}>
                {m.content}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-slate-100 bg-white">
          <form onSubmit={sendMessage} className="flex gap-2">
            <input type="text" className="flex-1 border border-slate-300 rounded-lg px-4 py-3 bg-slate-50 focus:bg-white transition-colors outline-none focus:ring-2 focus:ring-brand-500" placeholder="Message to teacher..."
              value={inputMsg} onChange={e => setInputMsg(e.target.value)} />
            <button type="submit" className="bg-brand-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-brand-700 active:scale-95 transition-all">Send</button>
          </form>
        </div>
      </div>
    </div>
  );
}
