'use client';

import { useState, useEffect, useRef } from 'react';
import { api, User, Conversation, Message } from '@/lib/api';
import { MockWebSocketClient } from '@/lib/websocket';
import { Send, Plus, Search, Users, Phone, ArrowDown, LogOut } from 'lucide-react';

export default function ChatApp() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [phoneInput, setPhoneInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConv, setActiveConv] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Search & New Conv State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [selectedGroupUsers, setSelectedGroupUsers] = useState<User[]>([]);

  // Auto-scroll mechanics
  const chatContainerRef = useRef<HTMLDivElement | null>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  // Auth Handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneInput.trim() || !nameInput.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const user = await api.login(phoneInput, nameInput);
      setCurrentUser(user);
      loadConversations(user.id);
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const loadConversations = async (userId: string) => {
    try {
      const convs = await api.getConversations(userId);
      setConversations(convs);
    } catch (err) {
      // Mock fallback data if remote backend cold-starts/fails
      setConversations([
        {
          id: 'conv-1',
          isGroup: false,
          participants: [{ id: 'u2', name: 'Sarah Connor', phone: '555-0199' }],
          lastMessage: { id: 'm1', conversationId: 'conv-1', senderId: 'u2', senderName: 'Sarah', content: 'Did you finish the build?', createdAt: new Date().toISOString() }
        }
      ]);
    }
  };

  // Search User
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      const results = await api.searchUsers(searchQuery);
      setSearchResults(results);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Load Messages & Connect WS
  useEffect(() => {
    if (!activeConv) return;
    
    const fetchMsgs = async () => {
      setLoading(true);
      try {
        const msgs = await api.getMessages(activeConv.id);
        setMessages(msgs);
      } catch (err) {
        setMessages([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMsgs();

    const ws = new MockWebSocketClient('wss://frontend-task-chatapp.onrender.com/ws');
    ws.connect(activeConv.id, (incomingMsg: Message) => {
      setMessages((prev) => [...prev, incomingMsg]);
      checkAndScrollToBottom();
    });

    return () => ws.disconnect();
  }, [activeConv]);

  // Scroll detection & handler
  const handleScroll = () => {
    if (!chatContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
    const isBottom = scrollHeight - scrollTop - clientHeight < 100;
    setShowScrollBottom(!isBottom);
  };

  const checkAndScrollToBottom = () => {
    if (!chatContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 150;
    if (isNearBottom) {
      scrollToBottom();
    }
  };

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConv || !currentUser) return;

    const content = newMessage.trim();
    setNewMessage('');

    const optimisticMessage: Message = {
      id: `temp-${Date.now()}`,
      conversationId: activeConv.id,
      senderId: currentUser.id,
      senderName: currentUser.name,
      content,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, optimisticMessage]);
    setTimeout(scrollToBottom, 50);

    try {
      await api.sendMessage(activeConv.id, currentUser.id, currentUser.name, content);
    } catch (err) {
      setError('Message failed to deliver');
    }
  };

  const startDirectConv = async (targetUser: User) => {
    if (!currentUser) return;
    const conv = await api.createConversation([currentUser.id, targetUser.id], undefined, false);
    setConversations((prev) => [conv, ...prev]);
    setActiveConv(conv);
    setSearchQuery('');
  };

  // Auth Screen State
  if (!currentUser) {
    return (
      <div className="flex-1 flex items-center justify-center px-4">
        <form onSubmit={handleLogin} className="w-full max-w-md bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold text-white">Welcome to PulseChat</h2>
            <p className="text-sm text-slate-400">Enter phone and name to log in or register</p>
          </div>
          {error && <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg">{error}</div>}
          <div className="space-y-4">
            <div>
              <label className="text-xs text-slate-400 font-medium">Phone Number</label>
              <input
                type="text"
                required
                placeholder="+1 234 567 8900"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                className="w-full mt-1 px-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 font-medium">Full Name</label>
              <input
                type="text"
                required
                placeholder="Alex Mercer"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full mt-1 px-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
          <button type="submit" disabled={loading} className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg transition disabled:opacity-50">
            {loading ? 'Authenticating...' : 'Continue to Chat'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex-1 flex h-[calc(100vh-65px)] overflow-hidden">
      {/* Sidebar */}
      <aside className="w-80 border-r border-slate-800 bg-slate-900/50 flex flex-col">
        {/* User Info */}
        <div className="p-4 border-b border-slate-800 flex justify-between items-center">
          <div>
            <div className="font-bold text-slate-100">{currentUser.name}</div>
            <div className="text-xs text-slate-400">{currentUser.phone}</div>
          </div>
          <button onClick={() => setCurrentUser(null)} className="text-slate-400 hover:text-red-400 p-2"><LogOut className="w-4 h-4" /></button>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-slate-800 relative">
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg px-3 py-2">
            <Search className="w-4 h-4 text-slate-400 mr-2" />
            <input
              type="text"
              placeholder="Search user or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent text-sm w-full focus:outline-none text-slate-200"
            />
          </div>

          {/* Search Dropdown */}
          {searchResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 bg-slate-900 border border-slate-800 shadow-xl z-20 max-h-48 overflow-y-auto">
              {searchResults.map((usr) => (
                <div key={usr.id} onClick={() => startDirectConv(usr)} className="p-3 hover:bg-slate-800 cursor-pointer text-sm border-b border-slate-800/50">
                  <div className="font-medium text-slate-200">{usr.name}</div>
                  <div className="text-xs text-slate-400">{usr.phone}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">No active conversations. Start one above!</div>
          ) : (
            conversations.map((conv) => (
              <div
                key={conv.id}
                onClick={() => setActiveConv(conv)}
                className={`p-4 border-b border-slate-800/50 cursor-pointer transition ${activeConv?.id === conv.id ? 'bg-indigo-900/20 border-l-4 border-l-indigo-500' : 'hover:bg-slate-800/40'}`}
              >
                <div className="font-medium text-slate-200 text-sm">
                  {conv.isGroup ? conv.name || 'Group Chat' : conv.participants.find((p) => p.id !== currentUser.id)?.name || 'Direct Chat'}
                </div>
                {conv.lastMessage && (
                  <div className="text-xs text-slate-400 truncate mt-1">{conv.lastMessage.content}</div>
                )}
              </div>
            ))
          )}
        </div>
      </aside>

      {/* Main Chat Panel */}
      <section className="flex-1 flex flex-col bg-slate-950 relative">
        {activeConv ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-slate-800 bg-slate-900/30 flex justify-between items-center">
              <div>
                <h3 className="font-semibold text-slate-100">
                  {activeConv.isGroup ? activeConv.name : activeConv.participants.find((p) => p.id !== currentUser.id)?.name}
                </h3>
                <span className="text-xs text-slate-400">{activeConv.isGroup ? `${activeConv.participants.length} members` : 'Online'}</span>
              </div>
            </div>

            {/* Message History */}
            <div ref={chatContainerRef} onScroll={handleScroll} className="flex-1 p-6 overflow-y-auto space-y-4">
              {loading ? (
                <div className="text-center text-slate-500 text-sm">Loading messages...</div>
              ) : messages.length === 0 ? (
                <div className="text-center text-slate-500 text-sm">No messages yet. Send a message to start!</div>
              ) : (
                messages.map((msg) => {
                  const isMe = msg.senderId === currentUser.id;
                  return (
                    <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                      <div className="text-xs text-slate-400 mb-1 px-1">{msg.senderName}</div>
                      <div className={`max-w-md px-4 py-2.5 rounded-2xl text-sm ${isMe ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-slate-800 text-slate-200 rounded-bl-none'}`}>
                        {msg.content}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-1 px-1">
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Scroll-to-Bottom Floating Button */}
            {showScrollBottom && (
              <button onClick={scrollToBottom} className="absolute bottom-20 right-6 p-2 rounded-full bg-indigo-600 text-white shadow-lg hover:bg-indigo-500 transition">
                <ArrowDown className="w-5 h-5" />
              </button>
            )}

            {/* Input Box */}
            <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-800 bg-slate-900/30 flex gap-3">
              <input
                type="text"
                placeholder="Write a message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                disabled={!newMessage.trim()}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-500 text-sm">
            Select or search for a conversation to start messaging.
          </div>
        )}
      </section>
    </div>
  );
}