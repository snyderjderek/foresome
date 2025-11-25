import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useTeeTime } from '../context/TeeTimeContext';
import { Ionicons } from '@expo/vector-icons';
import TeeTimeCard from '../components/TeeTimeCard';

export default function HomeScreen() {
  const navigation = useNavigation();
  const { user, login } = useAuth();
  const { getPublicTeeTimes, getUserTeeTimes } = useTeeTime();
  const [activeTab, setActiveTab] = useState('public');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    // Auto-login for demo purposes
    if (!user) {
      login({
        id: 'user1',
        name: 'Demo User',
        email: 'demo@example.com',
      });
    }
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const publicTeeTimes = getPublicTeeTimes();
  const userTeeTimes = getUserTeeTimes();

  const data = activeTab === 'public' ? publicTeeTimes : userTeeTimes;

  const renderTeeTime = ({ item }) => (
    <TeeTimeCard
      teeTime={item}
      onPress={() => navigation.navigate('TeeTimeDetail', { teeTimeId: item.id })}
    />
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Foresome</Text>
        <Text style={styles.subtitle}>Find your next golf group</Text>
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'public' && styles.activeTab]}
          onPress={() => setActiveTab('public')}
        >
          <Text style={[styles.tabText, activeTab === 'public' && styles.activeTabText]}>
            Public Tee Times
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'my' && styles.activeTab]}
          onPress={() => setActiveTab('my')}
        >
          <Text style={[styles.tabText, activeTab === 'my' && styles.activeTabText]}>
            My Tee Times
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={data}
        renderItem={renderTeeTime}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="golf-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>
              {activeTab === 'public'
                ? 'No public tee times available'
                : "You haven't joined any tee times yet"}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#2d5016',
    padding: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  subtitle: {
    fontSize: 16,
    color: '#e0e0e0',
    marginTop: 4,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#2d5016',
  },
  tabText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#2d5016',
    fontWeight: 'bold',
  },
  list: {
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
    textAlign: 'center',
  },
});

