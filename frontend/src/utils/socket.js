import { io } from 'socket.io-client';

const BACKEND_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

// Create socket connection
export const socket = io(BACKEND_URL, {
  transports: ['websocket', 'polling'],
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionAttempts: 10,
  reconnectionDelayMax: 5000,
  timeout: 20000,
  forceNew: false
});

// Socket event handlers
socket.on('connect', () => {
  console.log('✅ Connected to IntruDeteX backend');
  socket.emit('subscribe_threats');
});

socket.on('disconnect', (reason) => {
  console.log('❌ Disconnected from backend:', reason);
});

socket.on('connect_error', (error) => {
  console.error('❌ Connection error:', error);
});

socket.on('reconnect', (attemptNumber) => {
  console.log(`✅ Reconnected after ${attemptNumber} attempts`);
});

socket.on('reconnect_error', (error) => {
  console.error('❌ Reconnection error:', error);
});

// Utility functions
export const subscribeToThreats = (callback) => {
  socket.on('new_threat', callback);
  return () => socket.off('new_threat', callback);
};

export const subscribeToIPBlocks = (callback) => {
  socket.on('ip_blocked', callback);
  return () => socket.off('ip_blocked', callback);
};

export const subscribeToStatus = (callback) => {
  socket.on('status', callback);
  return () => socket.off('status', callback);
};

// Connection status utilities
export const isConnected = () => socket.connected;

export const getConnectionId = () => socket.id;

export const ping = () => {
  return new Promise((resolve) => {
    const startTime = Date.now();
    socket.emit('ping');
    
    const onPong = () => {
      socket.off('pong', onPong);
      resolve(Date.now() - startTime);
    };
    
    socket.on('pong', onPong);
    
    setTimeout(() => {
      socket.off('pong', onPong);
      resolve(-1); // Timeout
    }, 5000);
  });
};

export default socket;
