"use client";

import { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import api from '@/lib/axios';
import { io, Socket } from 'socket.io-client';

export default function TeacherChat() {
  const { user } = useAuth();
  const [students, setStudents] = useState<any[]>([]);
  const [activeStudent, setActiveStudent] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputMsg, setInputMsg] = useState('');
  const [loading, setLoading] = useState(true);
  
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch connections
  useEffect(() => {
    if (user) {
      api.get('/teacher/students').then(res => {
        setStudents(res.data);
        setLoading(false);
      });
    }
  }, [user]);

  // Setup Socket
  useEffect(() => {
    socketRef.current = io(process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000');
    
    socketRef.current.on('receive_message', (data) => {
      setMessages(prev => [...prev, data]);
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  // Fetch Chat History & Join Room when selecting student
  useEffect(() => {
    if (activeStudent && user) {
      const roomId = [user._id, activeStudent.studentId._id].sort().join('_');
      socketRef.current?.emit('join_chat', { roomId });
      
      api.get(`/chat/${activeStudent.studentId._id}`).then(res => {
        setMessages(res.data);
      });
    }
  }, [activeStudent, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim() || !activeStudent || !user) return;

    const roomId = [user._id, activeStudent.studentId._id].sort().join('_');
    const msgData = {
      roomId,
      senderId: user._id,
      receiverId: activeStudent.studentId._id,
      content: inputMsg,
    };

    socketRef.current?.emit('send_message', msgData);
    setMessages(prev => [...prev, msgData]);
    setInputMsg('');
  };

  if (loading) return <div className="p-8">Loading Chat...</div>;

  return (
    <div className="p-8 max-w-6xl mx-auto h-[90vh]">
      <h1 className="text-3xl font-bold mb-8">Student Chat</h1>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 flex h-full overflow-hidden">
        {/* Sidebar */}
        <div className="w-1/3 border-r border-slate-100 overflow-y-auto bg-slate-50">
          {students.length === 0 ? <p className="p-6 text-slate-500">No students connected yet.</p> : (
            students.map(conn => (
              <div 
                key={conn._id} 
                onClick={() => setActiveStudent(conn)}
                className={`p-4 border-b border-slate-100 cursor-pointer hover:bg-slate-100 transition-colors ${activeStudent?._id === conn._id ? 'bg-slate-200 border-l-4 border-l-brand-600' : ''}`}
              >
                <h3 className="font-bold text-slate-900">{conn.studentId.fullName}</h3>
                <p className="text-sm text-slate-500">@{conn.studentId.username}</p>
              </div>
            ))
          )}
        </div>

        {/* Chat Area */}
        <div className="w-2/3 flex flex-col bg-white">
          {activeStudent ? (
            <>
              <div className="p-4 border-b border-slate-100 bg-slate-50">
                <h2 className="font-bold text-lg">{activeStudent.studentId.fullName}</h2>
              </div>
              
              <div className="flex-1 p-6 overflow-y-auto space-y-4">
                {messages.map((m, i) => (
                  <div key={i} className={`flex ${m.senderId === user?._id || m.senderId?.username === user?.username || m.senderId?._id === user?._id ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] rounded-xl p-3 ${m.senderId === user?._id || m.senderId?.username === user?.username || m.senderId?._id === user?._id ? 'bg-brand-600 text-white rounded-tr-none' : 'bg-slate-100 text-slate-900 rounded-tl-none'}`}>
                      {m.content}
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-4 border-t border-slate-100 bg-slate-50">
                <form onSubmit={sendMessage} className="flex gap-2">
                  <input type="text" className="flex-1 border border-slate-300 rounded-lg px-4 py-2" placeholder="Type a message..."
                    value={inputMsg} onChange={e => setInputMsg(e.target.value)} />
                  <button type="submit" className="bg-brand-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-brand-700">Send</button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-500">
              Select a student to start chatting
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
