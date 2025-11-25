import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  Platform,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../context/AuthContext";
import { useTeeTime } from "../context/TeeTimeContext";
import { useChat } from "../context/ChatContext";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Ionicons } from "@expo/vector-icons";

export default function CreateTeeTimeScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { createTeeTime } = useTeeTime();
  const { initializeChat } = useChat();

  const [courseName, setCourseName] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState(new Date());
  const [time, setTime] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [isPrivate, setIsPrivate] = useState(false);
  const [maxPlayers, setMaxPlayers] = useState(4);

  const handleCreate = async () => {
    if (!courseName.trim() || !location.trim()) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    try {
      const teeTimeData = {
        courseName: courseName.trim(),
        location: location.trim(),
        date: date.toISOString(),
        time: time.toISOString(),
        isPrivate,
        maxPlayers,
      };

      const newTeeTime = await createTeeTime(teeTimeData);
      await initializeChat(newTeeTime.id);

      Alert.alert("Success", "Tee time created successfully!", [
        {
          text: "OK",
          onPress: () => {
            navigation.navigate("Home");
            // Reset form
            setCourseName("");
            setLocation("");
            setDate(new Date());
            setTime(new Date());
            setIsPrivate(false);
            setMaxPlayers(4);
          },
        },
      ]);
    } catch (error) {
      Alert.alert("Error", "Failed to create tee time");
      console.error(error);
    }
  };

  const formatDate = (date) => {
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (time) => {
    return time.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.label}>Course Name *</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter course name"
          value={courseName}
          onChangeText={setCourseName}
        />

        <Text style={styles.label}>Location *</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter location"
          value={location}
          onChangeText={setLocation}
        />

        <Text style={styles.label}>Date *</Text>
        <TouchableOpacity
          style={styles.dateButton}
          onPress={() => setShowDatePicker(true)}
        >
          <Ionicons name="calendar-outline" size={20} color="#2d5016" />
          <Text style={styles.dateText}>{formatDate(date)}</Text>
        </TouchableOpacity>

        {showDatePicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            minimumDate={new Date()}
            onChange={(event, selectedDate) => {
              if (Platform.OS === "android") {
                setShowDatePicker(false);
              }
              if (selectedDate) {
                setDate(selectedDate);
              }
            }}
          />
        )}
        {Platform.OS === "ios" && showDatePicker && (
          <View style={styles.pickerButtons}>
            <TouchableOpacity
              style={styles.pickerButton}
              onPress={() => setShowDatePicker(false)}
            >
              <Text style={styles.pickerButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        )}

        <Text style={styles.label}>Time *</Text>
        <TouchableOpacity
          style={styles.dateButton}
          onPress={() => setShowTimePicker(true)}
        >
          <Ionicons name="time-outline" size={20} color="#2d5016" />
          <Text style={styles.dateText}>{formatTime(time)}</Text>
        </TouchableOpacity>

        {showTimePicker && (
          <DateTimePicker
            value={time}
            mode="time"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={(event, selectedTime) => {
              if (Platform.OS === "android") {
                setShowTimePicker(false);
              }
              if (selectedTime) {
                setTime(selectedTime);
              }
            }}
          />
        )}
        {Platform.OS === "ios" && showTimePicker && (
          <View style={styles.pickerButtons}>
            <TouchableOpacity
              style={styles.pickerButton}
              onPress={() => setShowTimePicker(false)}
            >
              <Text style={styles.pickerButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.switchContainer}>
          <Text style={styles.label}>Private Tee Time</Text>
          <Switch
            value={isPrivate}
            onValueChange={setIsPrivate}
            trackColor={{ false: "#ccc", true: "#2d5016" }}
            thumbColor={isPrivate ? "#fff" : "#f4f3f4"}
          />
        </View>
        <Text style={styles.hint}>
          Private tee times are only visible to you and players you invite
        </Text>

        <View style={styles.playersContainer}>
          <Text style={styles.label}>Max Players</Text>
          <View style={styles.playersButtons}>
            {[2, 3, 4].map((num) => (
              <TouchableOpacity
                key={num}
                style={[
                  styles.playerButton,
                  maxPlayers === num && styles.playerButtonActive,
                ]}
                onPress={() => setMaxPlayers(num)}
              >
                <Text
                  style={[
                    styles.playerButtonText,
                    maxPlayers === num && styles.playerButtonTextActive,
                  ]}
                >
                  {num}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity style={styles.createButton} onPress={handleCreate}>
          <Text style={styles.createButtonText}>Create Tee Time</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  content: {
    padding: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginTop: 16,
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  dateButton: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  dateText: {
    fontSize: 16,
    marginLeft: 8,
    color: "#333",
  },
  switchContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
    marginBottom: 8,
  },
  hint: {
    fontSize: 12,
    color: "#666",
    marginBottom: 16,
  },
  playersContainer: {
    marginTop: 8,
  },
  playersButtons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  playerButton: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#e0e0e0",
  },
  playerButtonActive: {
    borderColor: "#2d5016",
    backgroundColor: "#f0f7ed",
  },
  playerButtonText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#666",
  },
  playerButtonTextActive: {
    color: "#2d5016",
  },
  createButton: {
    backgroundColor: "#2d5016",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
    marginTop: 32,
    marginBottom: 20,
  },
  createButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  pickerButtons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    padding: 12,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
  },
  pickerButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  pickerButtonText: {
    color: "#2d5016",
    fontSize: 16,
    fontWeight: "600",
  },
});
