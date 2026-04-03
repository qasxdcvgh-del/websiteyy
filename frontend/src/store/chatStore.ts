import { create } from 'zustand';

interface Message {
  _id: string;
  senderId: any;
  content: string;
  isRead: boolean;
  createdAt: string;
}

interface Conversation {
  _id: string;
  participants: any[];
  lastMessage?: string;
  unreadCount?: number;
}

interface ChatState {
  conversations: Conversation[];
  messages: Message[];
  activeConversation: string | null;
  setConversations: (conversations: Conversation[]) => void;
  setMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  setActiveConversation: (id: string | null) => void;
  markAsRead: (conversationId: string) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  conversations: [],
  messages: [],
  activeConversation: null,
  setConversations: (conversations) => set({ conversations }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  setActiveConversation: (activeConversation) => set({ activeConversation }),
  markAsRead: (conversationId) => set((state) => ({
    conversations: state.conversations.map(c => 
      c._id === conversationId ? { ...c, unreadCount: 0 } : c
    )
  }))
}));
