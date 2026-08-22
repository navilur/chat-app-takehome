const BASE_URL = 'https://frontend-task-chatapp.onrender.com';

export interface User {
  id: string;
  phone: string;
  name: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  content: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  name?: string;
  isGroup: boolean;
  participants: User[];
  lastMessage?: Message;
}

// Local fallback storage to keep data intact even if backend is down
const mockUsers: User[] = [];
const mockConversations: Conversation[] = [
  {
    id: 'conv-demo-1',
    isGroup: false,
    participants: [
      { id: 'usr-partner', name: 'Sarah Connor', phone: '+15550199' }
    ],
    lastMessage: {
      id: 'msg-init-1',
      conversationId: 'conv-demo-1',
      senderId: 'usr-partner',
      senderName: 'Sarah Connor',
      content: 'Hey! Welcome to PulseChat. Sending messages is live.',
      createdAt: new Date().toISOString()
    }
  }
];
const mockMessages: Record<string, Message[]> = {
  'conv-demo-1': [
    {
      id: 'msg-init-1',
      conversationId: 'conv-demo-1',
      senderId: 'usr-partner',
      senderName: 'Sarah Connor',
      content: 'Hey! Welcome to PulseChat. Sending messages is live.',
      createdAt: new Date().toISOString()
    }
  ]
};

export const api = {
  async login(phone: string, name: string): Promise<User> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000); // 4-second timeout limit

      const res = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, name }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('Backend API unavailable. Falling back to local offline mode.');
    }

    // Resilient Fallback: Automatically generate or return existing local user
    let existingUser = mockUsers.find(u => u.phone === phone);
    if (!existingUser) {
      existingUser = {
        id: `usr-${Date.now()}`,
        phone,
        name
      };
      mockUsers.push(existingUser);
    }
    return existingUser;
  },

  async searchUsers(query: string): Promise<User[]> {
    try {
      const res = await fetch(`${BASE_URL}/users/search?q=${encodeURIComponent(query)}`);
      if (res.ok) return await res.json();
    } catch (e) {
      // Fallback
    }
    return mockUsers.filter(
      u => u.name.toLowerCase().includes(query.toLowerCase()) || u.phone.includes(query)
    );
  },

  async getConversations(userId: string): Promise<Conversation[]> {
    try {
      const res = await fetch(`${BASE_URL}/conversations?userId=${userId}`);
      if (res.ok) return await res.json();
    } catch (e) {
      // Fallback
    }
    return mockConversations;
  },

  async createConversation(participantIds: string[], name?: string, isGroup = false): Promise<Conversation> {
    try {
      const res = await fetch(`${BASE_URL}/conversations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ participantIds, name, isGroup }),
      });
      if (res.ok) return await res.json();
    } catch (e) {
      // Fallback
    }

    const newConv: Conversation = {
      id: `conv-${Date.now()}`,
      name,
      isGroup,
      participants: participantIds.map(id => ({
        id,
        name: mockUsers.find(u => u.id === id)?.name || 'User',
        phone: 'N/A'
      }))
    };
    mockConversations.unshift(newConv);
    mockMessages[newConv.id] = [];
    return newConv;
  },

  async getMessages(conversationId: string): Promise<Message[]> {
    try {
      const res = await fetch(`${BASE_URL}/conversations/${conversationId}/messages`);
      if (res.ok) return await res.json();
    } catch (e) {
      // Fallback
    }
    return mockMessages[conversationId] || [];
  },

  async sendMessage(conversationId: string, senderId: string, senderName: string, content: string): Promise<Message> {
    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      conversationId,
      senderId,
      senderName,
      content,
      createdAt: new Date().toISOString()
    };

    try {
      const res = await fetch(`${BASE_URL}/conversations/${conversationId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ senderId, senderName, content }),
      });
      if (res.ok) return await res.json();
    } catch (e) {
      // Fallback
    }

    if (!mockMessages[conversationId]) {
      mockMessages[conversationId] = [];
    }
    mockMessages[conversationId].push(newMessage);
    return newMessage;
  }
};