import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useTeeTime } from '../context/TeeTimeContext';
import { Ionicons } from '@expo/vector-icons';

export default function TeeTimeDetailScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { teeTimeId } = route.params;
  const { user } = useAuth();
  const { getTeeTimeById, joinTeeTime, leaveTeeTime, deleteTeeTime } = useTeeTime();
  
  const [teeTime, setTeeTime] = useState(null);

  useEffect(() => {
    loadTeeTime();
  }, [teeTimeId]);

  const loadTeeTime = () => {
    const tt = getTeeTimeById(teeTimeId);
    setTeeTime(tt);
  };

  if (!teeTime) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Tee time not found</Text>
      </View>
    );
  }

  const isJoined = teeTime.players.includes(user?.id);
  const isCreator = teeTime.createdBy === user?.id;
  const isFull = teeTime.players.length >= teeTime.maxPlayers;
  const canJoin = !isJoined && !isFull && !teeTime.isPrivate;

  const handleJoin = async () => {
    const success = await joinTeeTime(teeTimeId);
    if (success) {
      Alert.alert('Success', 'You have joined this tee time!');
      loadTeeTime();
    } else {
      Alert.alert('Error', 'Unable to join tee time');
    }
  };

  const handleLeave = async () => {
    Alert.alert(
      'Leave Tee Time',
      'Are you sure you want to leave this tee time?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: async () => {
            const success = await leaveTeeTime(teeTimeId);
            if (success) {
              Alert.alert('Success', 'You have left this tee time');
              loadTeeTime();
            }
          },
        },
      ]
    );
  };

  const handleDelete = async () => {
    Alert.alert(
      'Delete Tee Time',
      'Are you sure you want to delete this tee time? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteTeeTime(teeTimeId);
            Alert.alert('Success', 'Tee time deleted', [
              { text: 'OK', onPress: () => navigation.goBack() },
            ]);
          },
        },
      ]
    );
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (timeString) => {
    const time = new Date(timeString);
    return time.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.courseName}>{teeTime.courseName}</Text>
          <View style={styles.badgeContainer}>
            {teeTime.isPrivate && (
              <View style={styles.badge}>
                <Ionicons name="lock-closed" size={12} color="#fff" />
                <Text style={styles.badgeText}>Private</Text>
              </View>
            )}
            {isFull && (
              <View style={[styles.badge, styles.fullBadge]}>
                <Text style={styles.badgeText}>Full</Text>
              </View>
            )}
          </View>
        </View>
        <Text style={styles.location}>
          <Ionicons name="location-outline" size={16} color="#666" /> {teeTime.location}
        </Text>
      </View>

      <View style={styles.section}>
        <View style={styles.infoRow}>
          <Ionicons name="calendar-outline" size={20} color="#2d5016" />
          <Text style={styles.infoText}>{formatDate(teeTime.date)}</Text>
        </View>
        <View style={styles.infoRow}>
          <Ionicons name="time-outline" size={20} color="#2d5016" />
          <Text style={styles.infoText}>{formatTime(teeTime.time)}</Text>
        </View>
        <View style={styles.infoRow}>
          <Ionicons name="people-outline" size={20} color="#2d5016" />
          <Text style={styles.infoText}>
            {teeTime.players.length} / {teeTime.maxPlayers} players
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Players</Text>
        <View style={styles.playersList}>
          {teeTime.players.map((playerId, index) => (
            <View key={index} style={styles.playerItem}>
              <View style={styles.playerAvatar}>
                <Text style={styles.playerAvatarText}>
                  {playerId === user?.id ? 'You' : `P${index + 1}`}
                </Text>
              </View>
              <Text style={styles.playerName}>
                {playerId === user?.id ? 'You' : `Player ${index + 1}`}
              </Text>
            </View>
          ))}
          {Array.from({ length: teeTime.maxPlayers - teeTime.players.length }).map(
            (_, index) => (
              <View key={`empty-${index}`} style={styles.playerItem}>
                <View style={[styles.playerAvatar, styles.playerAvatarEmpty]}>
                  <Ionicons name="person-add-outline" size={20} color="#ccc" />
                </View>
                <Text style={styles.playerNameEmpty}>Open spot</Text>
              </View>
            )
          )}
        </View>
      </View>

      <View style={styles.actions}>
        {isJoined && (
          <TouchableOpacity
            style={styles.chatButton}
            onPress={() => navigation.navigate('Chat', { teeTimeId })}
          >
            <Ionicons name="chatbubbles-outline" size={20} color="#fff" />
            <Text style={styles.chatButtonText}>Open Chat</Text>
          </TouchableOpacity>
        )}

        {canJoin && (
          <TouchableOpacity style={styles.joinButton} onPress={handleJoin}>
            <Ionicons name="add-circle-outline" size={20} color="#fff" />
            <Text style={styles.joinButtonText}>Join Tee Time</Text>
          </TouchableOpacity>
        )}

        {isJoined && !isCreator && (
          <TouchableOpacity style={styles.leaveButton} onPress={handleLeave}>
            <Text style={styles.leaveButtonText}>Leave Tee Time</Text>
          </TouchableOpacity>
        )}

        {isCreator && (
          <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
            <Ionicons name="trash-outline" size={20} color="#fff" />
            <Text style={styles.deleteButtonText}>Delete Tee Time</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  courseName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  badgeContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  badge: {
    backgroundColor: '#2d5016',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  fullBadge: {
    backgroundColor: '#d32f2f',
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  location: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  section: {
    backgroundColor: '#fff',
    padding: 20,
    marginTop: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#e0e0e0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  infoText: {
    fontSize: 16,
    color: '#333',
  },
  playersList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  playerItem: {
    alignItems: 'center',
    width: '30%',
  },
  playerAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#2d5016',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  playerAvatarEmpty: {
    backgroundColor: '#f0f0f0',
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderStyle: 'dashed',
  },
  playerAvatarText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  playerName: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  playerNameEmpty: {
    fontSize: 14,
    color: '#999',
  },
  actions: {
    padding: 20,
    gap: 12,
  },
  joinButton: {
    backgroundColor: '#2d5016',
    borderRadius: 8,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  joinButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  chatButton: {
    backgroundColor: '#2d5016',
    borderRadius: 8,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  chatButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  leaveButton: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d32f2f',
  },
  leaveButtonText: {
    color: '#d32f2f',
    fontSize: 16,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#d32f2f',
    borderRadius: 8,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  errorText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginTop: 40,
  },
});

