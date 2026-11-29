import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [latestGlobalBid, setLatestGlobalBid] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    // Connect to WebSocket server via proxy or direct port
    const socketUrl = window.location.origin;
    const socketInstance = io(socketUrl, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 2000
    });

    socketInstance.on('connect', () => {
      // connected
    });

    socketInstance.on('global_bid_ticker', (data) => {
      setLatestGlobalBid(data);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  // Join user-specific room for notifications
  useEffect(() => {
    if (socket && user?.id) {
      socket.emit('join_user', user.id);
    }
  }, [socket, user?.id]);

  const joinAuction = (listingId) => {
    if (socket) {
      socket.emit('join_auction', listingId);
    }
  };

  const leaveAuction = (listingId) => {
    if (socket) {
      socket.emit('leave_auction', listingId);
    }
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        latestGlobalBid,
        joinAuction,
        leaveAuction
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  return context;
};
