import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5000';
let socket = null;

export const getSocket = () => {
  if (socket) return socket;

  const token = localStorage.getItem('token');
  socket = io(SOCKET_URL, {
    auth: { token },
    autoConnect: false
  });

  socket.on('connect', () => {
    console.log('Socket.io connected:', socket.id);
  });

  socket.on('disconnect', () => {
    console.log('Socket.io disconnected');
  });

  return socket;
};

export const connectSocket = () => {
  const s = getSocket();
  if (!s.connected) {
    const token = localStorage.getItem('token');
    s.auth = { token };
    s.connect();
  }
  return s;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
