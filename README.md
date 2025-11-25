# Foresome - Golf Tee Time App

A React Native app that helps golfers organize tee times and connect with other players. Create public or private tee times, invite friends, and chat with your group all in one place.

## Features

- 🏌️ **Create Tee Times**: Set up tee times with course name, location, date, and time
- 🔒 **Public & Private**: Choose to make your tee times public or keep them private
- 👥 **Join Tee Times**: Browse and join available public tee times
- 💬 **Group Chat**: Each tee time has its own chat for coordinating with players
- 📱 **Modern UI**: Clean, intuitive interface designed for golfers

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (for Mac) or Android Emulator, or Expo Go app on your phone

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Run on your preferred platform:
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Scan QR code with Expo Go app on your phone

## Project Structure

```
foresome/
├── App.js                 # Main app entry point with navigation
├── src/
│   ├── context/           # State management contexts
│   │   ├── AuthContext.js
│   │   ├── TeeTimeContext.js
│   │   └── ChatContext.js
│   ├── screens/          # App screens
│   │   ├── HomeScreen.js
│   │   ├── CreateTeeTimeScreen.js
│   │   ├── TeeTimeDetailScreen.js
│   │   ├── ChatScreen.js
│   │   └── ProfileScreen.js
│   └── components/       # Reusable components
│       └── TeeTimeCard.js
└── package.json
```

## How It Works

### Creating a Tee Time

1. Navigate to the "Create" tab
2. Fill in course name, location, date, and time
3. Choose if it should be private or public
4. Select the maximum number of players (2-4)
5. Tap "Create Tee Time"

### Joining a Tee Time

1. Browse public tee times on the Home screen
2. Tap on a tee time to view details
3. Tap "Join Tee Time" if there are available spots
4. Access the chat to coordinate with other players

### Chatting

- Each tee time automatically gets a chat room
- Only players who have joined can access the chat
- Messages are stored locally (will be synced with backend in future versions)

## Current Implementation

This is a **local-only** version using AsyncStorage for data persistence. All data is stored on the device. For production, you'll want to:

- Add a backend API (Firebase, AWS, or custom server)
- Implement real user authentication
- Add push notifications
- Enable real-time chat synchronization
- Add user profiles and friend systems

## Tech Stack

- **React Native** with Expo
- **React Navigation** for routing
- **AsyncStorage** for local data persistence
- **Context API** for state management

## Future Enhancements

- [ ] Backend integration with real-time sync
- [ ] User authentication and profiles
- [ ] Push notifications for tee time updates
- [ ] Friend system and invitations
- [ ] Course search and integration
- [ ] Weather integration
- [ ] Payment processing for tee time bookings
- [ ] Ratings and reviews

## License

MIT

