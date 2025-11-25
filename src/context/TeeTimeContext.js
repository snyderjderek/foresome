import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './AuthContext';

const TeeTimeContext = createContext();

export const useTeeTime = () => {
  const context = useContext(TeeTimeContext);
  if (!context) {
    throw new Error('useTeeTime must be used within a TeeTimeProvider');
  }
  return context;
};

export const TeeTimeProvider = ({ children }) => {
  const [teeTimes, setTeeTimes] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    loadTeeTimes();
  }, []);

  const loadTeeTimes = async () => {
    try {
      const stored = await AsyncStorage.getItem('teeTimes');
      if (stored) {
        setTeeTimes(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading tee times:', error);
    }
  };

  const saveTeeTimes = async (newTeeTimes) => {
    try {
      await AsyncStorage.setItem('teeTimes', JSON.stringify(newTeeTimes));
      setTeeTimes(newTeeTimes);
    } catch (error) {
      console.error('Error saving tee times:', error);
    }
  };

  const createTeeTime = async (teeTimeData) => {
    const newTeeTime = {
      id: Date.now().toString(),
      ...teeTimeData,
      createdBy: user?.id || 'anonymous',
      createdAt: new Date().toISOString(),
      players: [user?.id || 'anonymous'],
      maxPlayers: 4,
    };
    const updated = [...teeTimes, newTeeTime];
    await saveTeeTimes(updated);
    return newTeeTime;
  };

  const joinTeeTime = async (teeTimeId) => {
    if (!user) return false;
    
    const updated = teeTimes.map((tt) => {
      if (tt.id === teeTimeId && !tt.players.includes(user.id) && tt.players.length < tt.maxPlayers) {
        return { ...tt, players: [...tt.players, user.id] };
      }
      return tt;
    });
    
    await saveTeeTimes(updated);
    return true;
  };

  const leaveTeeTime = async (teeTimeId) => {
    if (!user) return false;
    
    const updated = teeTimes.map((tt) => {
      if (tt.id === teeTimeId && tt.players.includes(user.id)) {
        return { ...tt, players: tt.players.filter((p) => p !== user.id) };
      }
      return tt;
    });
    
    await saveTeeTimes(updated);
    return true;
  };

  const deleteTeeTime = async (teeTimeId) => {
    const updated = teeTimes.filter((tt) => tt.id !== teeTimeId);
    await saveTeeTimes(updated);
  };

  const getPublicTeeTimes = () => {
    return teeTimes.filter((tt) => !tt.isPrivate && tt.players.length < tt.maxPlayers);
  };

  const getUserTeeTimes = () => {
    if (!user) return [];
    return teeTimes.filter((tt) => tt.players.includes(user.id));
  };

  const getTeeTimeById = (id) => {
    return teeTimes.find((tt) => tt.id === id);
  };

  const value = {
    teeTimes,
    createTeeTime,
    joinTeeTime,
    leaveTeeTime,
    deleteTeeTime,
    getPublicTeeTimes,
    getUserTeeTimes,
    getTeeTimeById,
  };

  return <TeeTimeContext.Provider value={value}>{children}</TeeTimeContext.Provider>;
};

