import { API_BASE_URL } from '@/config';

import React, { useState, useEffect } from 'react';
import { MessageSquare, X, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import FloatingChatList from './FloatingChatList';
import FloatingChatWindow from './FloatingChatWindow';

interface ChatRoom {
  id: number;
  name?: string;
  isGroup: boolean;
  users: Array<{
    user: {
      id: number;
      username: string;
      isOnline: boolean;
      lastSeen: string;
    };
  }>;
  messages: Array<{
    id: number;
    content: string;
    createdAt: string;
    sender: {
      id: number;
      username: string;
    };
  }>;
  _count: {
    messages: number;
  };
}

const FloatingChatWidget = () => {
  const { user, isLoggedIn } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [openChats, setOpenChats] = useState<ChatRoom[]>([]);
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isLoggedIn && isOpen) {
      fetchChatRooms();
    }
  }, [isLoggedIn, isOpen]);

  const fetchChatRooms = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/chat/rooms`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const rooms = await response.json();
        setChatRooms(rooms);
      }
    } catch (error) {
      console.error('Error fetching chat rooms:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChatSelect = (room: ChatRoom) => {
    if (!openChats.find(chat => chat.id === room.id)) {
      setOpenChats(prev => [...prev, room]);
    }
  };

  const handleCloseChat = (roomId: number) => {
    setOpenChats(prev => prev.filter(chat => chat.id !== roomId));
  };

  const handleMinimizeWidget = () => {
    setIsOpen(false);
  };

  if (!isLoggedIn) {
    return null;
  }

  return (
    <div className="fixed bottom-0 right-4 z-50 flex items-end space-x-2">
      {/* Open Chat Windows */}
      <div className="flex space-x-2">
        {openChats.map((chat) => (
          <FloatingChatWindow
            key={chat.id}
            room={chat}
            currentUserId={user?.id ? Number(user.id) : undefined}
            onClose={() => handleCloseChat(chat.id)}
            onMessageSent={fetchChatRooms}
          />
        ))}
      </div>

      {/* Chat List Widget - positioned to the left of chat windows */}
      {isOpen && (
        <Card className="w-80 h-96 bg-sidebar border-sidebar-border shadow-lg">
          <FloatingChatList
            rooms={chatRooms}
            loading={loading}
            onChatSelect={handleChatSelect}
            onMinimize={handleMinimizeWidget}
            currentUserId={user?.id ? Number(user.id) : undefined}
          />
        </Card>
      )}

      {/* Chat Toggle Button - LinkedIn style rectangular black box */}
      {!isOpen && (
        <div
          onClick={() => setIsOpen(true)}
          className="w-16 h-12 bg-background hover:bg-secondary cursor-pointer transition-colors shadow-lg flex items-center justify-center text-foreground font-medium text-sm"
          style={{ borderRadius: '8px 8px 0 0' }}
        >
          <MessageSquare size={18} className="mr-1" />
          Chat
        </div>
      )}
    </div>
  );
};

export default FloatingChatWidget;
