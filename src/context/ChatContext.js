import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './AuthContext';

const ChatContext = createContext();

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};

export const ChatProvider = ({ children }) => {
  const [chats, setChats] = useState({});
  const { user } = useAuth();

  useEffect(() => {
    loadChats();
  }, []);

  const loadChats = async () => {
    try {
      const stored = await AsyncStorage.getItem('chats');
      if (stored) {
        setChats(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading chats:', error);
    }
  };

  const saveChats = async (newChats) => {
    try {
      await AsyncStorage.setItem('chats', JSON.stringify(newChats));
      setChats(newChats);
    } catch (error) {
      console.error('Error saving chats:', error);
    }
  };

  const initializeChat = async (teeTimeId) => {
    if (chats[teeTimeId]) {
      return chats[teeTimeId];
    }
    
    const newChat = {
      teeTimeId,
      messages: [],
      createdAt: new Date().toISOString(),
    };
    
    const updated = { ...chats, [teeTimeId]: newChat };
    await saveChats(updated);
    return newChat;
  };

  const sendMessage = async (teeTimeId, messageText) => {
    if (!user) return;
    
    const message = {
      id: Date.now().toString(),
      text: messageText,
      userId: user.id,
      userName: user.name || 'Anonymous',
      timestamp: new Date().toISOString(),
    };

    const chat = chats[teeTimeId] || await initializeChat(teeTimeId);
    const updatedChat = {
      ...chat,
      messages: [...chat.messages, message],
    };

    const updated = { ...chats, [teeTimeId]: updatedChat };
    await saveChats(updated);
    return message;
  };

  const getChat = (teeTimeId) => {
    return chats[teeTimeId] || { teeTimeId, messages: [] };
  };

  const value = {
    chats,
    sendMessage,
    getChat,
    initializeChat,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

