import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/context/AuthContext';
import { TeeTimeProvider } from './src/context/TeeTimeContext';
import { ChatProvider } from './src/context/ChatContext';

// Screens
import HomeScreen from './src/screens/HomeScreen';
import CreateTeeTimeScreen from './src/screens/CreateTeeTimeScreen';
import TeeTimeDetailScreen from './src/screens/TeeTimeDetailScreen';
import ChatScreen from './src/screens/ChatScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import { Ionicons } from '@expo/vector-icons';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function HomeStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="HomeMain" 
        component={HomeScreen}
        options={{ title: 'Foresome' }}
      />
      <Stack.Screen 
        name="TeeTimeDetail" 
        component={TeeTimeDetailScreen}
        options={{ title: 'Tee Time Details' }}
      />
      <Stack.Screen 
        name="Chat" 
        component={ChatScreen}
        options={{ title: 'Chat' }}
      />
    </Stack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = focused ? 'golf' : 'golf-outline';
          } else if (route.name === 'Create') {
            iconName = focused ? 'add-circle' : 'add-circle-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#2d5016',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home" component={HomeStack} />
      <Tab.Screen 
        name="Create" 
        component={CreateTeeTimeScreen}
        options={{ title: 'Create Tee Time' }}
      />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <TeeTimeProvider>
        <ChatProvider>
          <NavigationContainer>
            <StatusBar style="auto" />
            <MainTabs />
          </NavigationContainer>
        </ChatProvider>
      </TeeTimeProvider>
    </AuthProvider>
  );
}

