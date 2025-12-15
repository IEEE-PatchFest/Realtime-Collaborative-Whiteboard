# Realtime Collaborative Whiteboard

A real-time collaborative whiteboard application built with Next.js, React, and Socket.io featuring temporary guest authentication.

## ✅ **COMPLETED FEATURES**

### 🔐 Basic Authentication (Guest Login)
- **Simple Guest Login**: Users can join with a custom name or generate a random name
- **Unique User IDs**: Each user gets a unique ID (`user_${timestamp}_${randomString}`) to prevent conflicts
- **Persistent Sessions**: User data is stored in localStorage and cookies
- **Auto-redirect**: Users are automatically redirected based on authentication status
- **Graceful Name Generation**: Random creative names like "CreativeArtist123"

### 🎨 Real-time Collaboration
- **Live Drawing**: Draw collaboratively with other users in real-time
- **User Presence**: See who's online with user avatars and count
- **Live Cursors**: Track other users' cursor movements with name labels
- **Drawing Tools**: Brush, eraser, line, rectangle, and circle tools
- **Color Palette**: Multiple predefined colors plus custom color picker
- **Adjustable Brush Size**: Dynamic brush size control (1-50px)
- **Clear Canvas**: Collaborative canvas clearing with user attribution

### 🔌 Socket Management (FIXED ISSUES)
- **✅ Proper Socket Cleanup**: Users are properly removed when they disconnect
- **✅ Unique Identification**: Each user has both a socket ID and unique user ID
- **✅ No Name-Based Reaping**: Fixed the issue where disconnection removed all guests with same name
- **✅ Graceful Disconnection**: Handle both manual leave and unexpected disconnections
- **✅ Individual User Tracking**: Each user session is tracked independently

### 🎯 User Experience
- **Responsive Design**: Works on different screen sizes
- **Loading States**: Smooth loading indicators during connection
- **Visual Feedback**: Clear indicators for online users and activities
- **Intuitive UI**: Clean, modern interface with Tailwind CSS

---

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/hs-2428/Realtime-Collaborative-Whiteboard.git
cd Realtime-Collaborative-Whiteboard
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

The application will automatically:
- Start the Socket.io server on port 3001
- Redirect you to the login page if not authenticated
- Connect you to the collaborative whiteboard after login

---

## How It Works

### Authentication Flow
1. Users visit the homepage and are redirected to `/login`
2. Users can enter a custom name or generate a random name
3. User data is stored in localStorage and cookies for persistence
4. Users are redirected to `/board` and connected to the socket server
5. User presence is broadcasted to all connected users

### Socket Events
- `user-join`: User joins with their information
- `users-update`: Broadcast updated list of connected users
- `draw`: Real-time drawing data sharing
- `cursor-move`: Live cursor position updates
- `clear-canvas`: Collaborative canvas clearing
- `user-left`: Handle user disconnections

### User Management Solution
The original issues have been **SOLVED**:

❌ **Old Problem**: "no socket cleanup, you reap based on name, one disconnection will remove all guests"

✅ **New Solution**: 
- Each user gets a unique ID: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
- Users are tracked by socket ID in a Map structure
- Only the specific disconnecting user is removed
- No name-based conflicts or mass removal of users

---

## Project Structure

```
app/
├── api/socket/route.js      # Socket.io server with user management
├── login/page.js           # Guest authentication page
├── board/page.js           # Main whiteboard application
├── page.js                 # Homepage with auth redirect
└── layout.tsx              # App layout and metadata

components/
├── canvas.js               # Drawing canvas with real-time collaboration
└── toolbar.js              # Drawing tools and controls

middleware.js               # Socket server initialization
```

---

## Tech Stack

### **Frontend**
- Next.js 16 (App Router)
- React 19
- Tailwind CSS
- Socket.io-client

### **Backend**
- Next.js API routes
- Socket.io server
- In-memory user management

---

## Future Enhancements

- [ ] Persistent canvas state (save/load drawings)
- [ ] User avatars and profiles  
- [ ] Drawing layers and history
- [ ] Text annotations
- [ ] Shape tools improvements
- [ ] Mobile touch support
- [ ] Room-based collaboration
- [ ] Admin controls

---

## Contributing

1. Pick an issue from the GitHub Issues tab
2. Create a feature branch (`git checkout -b feature/issue-name`)
3. Implement your feature
4. Open a Pull Request
5. Tag maintainers for review

---

## Contributors can work on:

**Canvas Features**
- Shape tools (rectangle, circle, line)
- Text annotations
- Layers system
- Undo/redo functionality

**Real-time Features**
- Improved cursor tracking
- Voice chat integration
- Screen sharing
- Multi-room support

**UI/UX**
- Mobile responsiveness
- Keyboard shortcuts
- Accessibility improvements
- Dark mode

**Infrastructure**
- Database persistence
- User authentication upgrade
- Performance optimizations
- Deployment improvements
