'use client';
import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { MessageSquare, X, Send, MinusCircle } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useChatStore } from '@/store/chatStore';
import { Card } from './ui/Card';
import { cn } from '@/lib/utils';
import api from '@/lib/axios';

let socket: Socket | null = null;

export default function ChatWidget() {
  const { user } = useAuthStore();
  const { conversations, messages, activeConversation, setConversations, setMessages, addMessage, setActiveConversation } = useChatStore();
  
  const [isOpen, setIsOpen] = useState(false);
  const [minimzed, setMinimized] = useState(false);
  const [messageText, setMessageText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    
    // Connect to Socket.io
    socket = io(process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000');
    socket.emit('join_personal', { userId: user._id });

    // Fetch initial conversations
    api.get('/chat/conversations').then(res => {
      if (res.data.success) setConversations(res.data.conversations);
    });

    socket.on('receive_message', (data: any) => {
      addMessage(data);
      // We'd also ideally push conversation to top or update unread count here
    });

    return () => { socket?.disconnect(); };
  }, [user]);

  useEffect(() => {
    if (activeConversation) {
      api.get(`/chat/${activeConversation}/messages`).then(res => {
        if (res.data.success) setMessages(res.data.messages);
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      });
      // join room
      socket?.emit('join_conversation', { conversationId: activeConversation });
    }
  }, [activeConversation]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !activeConversation) return;

    try {
      const res = await api.post(`/chat/${activeConversation}/messages`, { content: messageText });
      if (res.success) {
        addMessage(res.data.message);
        socket?.emit('send_message', res.data.message); // If backend expects this explicitly
        setMessageText('');
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (!user) return null;

  return (
    <>
      {/* Floating Action Button */}
      {!isOpen && (
        <button 
          onClick={() => { setIsOpen(true); setMinimized(false); }}
          className="fixed bottom-6 right-6 w-14 h-14 bg-primary text-white rounded-full shadow-xl flex items-center justify-center hover:scale-105 transition-transform z-50"
        >
          <MessageSquare className="w-6 h-6" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <Card className={cn(
          "fixed right-6 z-50 flex flex-col p-0 overflow-hidden shadow-2xl transition-all duration-300",
          minimzed ? "bottom-6 h-14 w-80" : "bottom-6 h-[500px] w-80 md:w-96"
        )}>
          {/* Header */}
          <div className="bg-slate-900 text-white p-4 flex items-center justify-between shrink-0 cursor-pointer" onClick={() => setMinimized(!minimzed)}>
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              <span className="font-semibold">{activeConversation ? 'Chat' : 'Messages'}</span>
            </div>
            <div className="flex items-center gap-2">
              <button className="hover:text-slate-300"><MinusCircle className="w-4 h-4" /></button>
              <button 
                onClick={(e) => { e.stopPropagation(); setIsOpen(false); }} 
                className="hover:text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Body */}
          {!minimzed && (
            <div className="flex-1 flex flex-col overflow-hidden bg-slate-50 relative">
              {!activeConversation ? (
                // Conversations List
                <div className="flex-1 overflow-y-auto">
                  {conversations.length === 0 ? (
                    <div className="p-6 text-center text-slate-500 text-sm">No messages yet.</div>
                  ) : (
                    conversations.map((c) => {
                      const otherUser = c.participants.find((p: any) => p._id !== user._id) || { fullName: 'Unknown' };
                      return (
                        <div 
                          key={c._id} 
                          onClick={() => setActiveConversation(c._id)}
                          className="p-4 border-b border-slate-100 hover:bg-white cursor-pointer transition-colors flex items-center gap-3"
                        >
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold shrink-0">
                            {otherUser.fullName.charAt(0)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-semibold text-slate-900 truncate">{otherUser.fullName}</h4>
                            <p className="text-xs text-slate-500 truncate">{c.lastMessage}</p>
                          </div>
                          {(c.unreadCount || 0) > 0 && (
                            <div className="w-5 h-5 rounded-full bg-primary text-white text-[10px] flex items-center justify-center font-bold">
                              {c.unreadCount}
                            </div>
                          )}
                        </div>
                      )
                    })
                  )}
                </div>
              ) : (
                // Chat Area
                <div className="flex-1 flex flex-col min-h-0 bg-white">
                  <div className="bg-slate-100 p-2 border-b flex items-center text-sm font-medium text-slate-600 shrink-0">
                    <button onClick={() => setActiveConversation(null)} className="hover:bg-slate-200 px-2 py-1 rounded transition-colors mr-2 text-xs">
                      ← Back
                    </button>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.length === 0 && <div className="text-center text-slate-400 text-xs py-10">Start the conversation...</div>}
                    {messages.map((m) => {
                      const isMe = m.senderId === user._id || m.senderId?._id === user._id;
                      return (
                        <div key={m._id} className={cn("flex flex-col max-w-[80%]", isMe ? "ml-auto items-end" : "mr-auto items-start")}>
                          <div className={cn("px-4 py-2 rounded-2xl text-sm", isMe ? "bg-primary text-white rounded-br-none" : "bg-slate-100 text-slate-800 rounded-bl-none")}>
                            {m.content}
                          </div>
                          <span className="text-[10px] text-slate-400 mt-1">{new Date(m.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                        </div>
                      )
                    })}
                    <div ref={messagesEndRef} />
                  </div>

                  <form onSubmit={handleSend} className="p-3 bg-white border-t flex gap-2 shrink-0">
                    <input 
                      type="text" 
                      placeholder="Type a message..."
                      className="flex-1 border rounded-full px-4 text-sm outline-none focus:border-primary"
                      value={messageText}
                      onChange={e => setMessageText(e.target.value)}
                    />
                    <button type="submit" disabled={!messageText.trim()} className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary/90 disabled:opacity-50 transition-colors shrink-0">
                      <Send className="w-4 h-4 ml-0.5" />
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}
        </Card>
      )}
    </>
  );
}
