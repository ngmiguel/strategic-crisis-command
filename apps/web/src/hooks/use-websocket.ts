'use client';

import * as React from 'react';
import { io, type Socket } from 'socket.io-client';

import { API_BASE_URL } from '@/lib/api/client';

type WebsocketEvent = {
  event: string;
  payload: unknown;
  receivedAt: string;
};

function getSocketBaseUrl() {
  return API_BASE_URL.replace('/api/v1', '');
}

interface UseWebsocketOptions {
  crisisId?: string;
  enabled?: boolean;
}

export function useWebsocket(options: UseWebsocketOptions = {}) {
  const enabled = options.enabled ?? true;
  const [socket, setSocket] = React.useState<Socket | null>(null);
  const [isConnected, setIsConnected] = React.useState(false);
  const [events, setEvents] = React.useState<WebsocketEvent[]>([]);

  React.useEffect(() => {
    if (!enabled) {
      return;
    }

    const nextSocket = io(getSocketBaseUrl(), {
      transports: ['websocket'],
      autoConnect: true,
    });

    const handleConnect = () => {
      setIsConnected(true);
      if (options.crisisId) {
        nextSocket.emit('join-crisis', { crisisId: options.crisisId });
      }
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleAnyEvent = (event: string, payload: unknown) => {
      setEvents((prev) =>
        [{ event, payload, receivedAt: new Date().toISOString() }, ...prev].slice(0, 200)
      );
    };

    nextSocket.on('connect', handleConnect);
    nextSocket.on('disconnect', handleDisconnect);
    nextSocket.onAny(handleAnyEvent);

    setSocket(nextSocket);

    return () => {
      if (options.crisisId) {
        nextSocket.emit('leave-crisis', { crisisId: options.crisisId });
      }
      nextSocket.off('connect', handleConnect);
      nextSocket.off('disconnect', handleDisconnect);
      nextSocket.offAny(handleAnyEvent);
      nextSocket.disconnect();
    };
  }, [enabled, options.crisisId]);

  return {
    socket,
    isConnected,
    events,
  };
}
