/**
 * Quelo Realtime WebSocket Client (NestJS Socket.IO contract)
 *
 * Namespaces:
 * - /ws/tracking : rooms `live-bus` and `bus:{busId}` -> event `bus:location`
 * - /ws/queues   : room `service:{serviceId}`         -> event `queue:updated`
 */

const WS_BASE_URL = import.meta.env.VITE_WS_URL || 'http://localhost:8080';

class WebSocketService {
  constructor() {
    this.trackingSocket = null;
    this.connected = false;
  }

  async connect(onMessage, busId = null) {
    if (this.connected && this.trackingSocket) return;
    try {
      const { io } = await import('socket.io-client');
      this.trackingSocket = io(`${WS_BASE_URL}/ws/tracking`, {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionDelay: 3000,
      });

      this.trackingSocket.on('connect', () => {
        this.connected = true;
        this.trackingSocket.emit('bus:subscribe', busId ? { busId } : {});
      });

      this.trackingSocket.on('bus:location', (payload) => {
        if (typeof onMessage === 'function') {
          onMessage(payload);
        }
      });

      this.trackingSocket.on('disconnect', () => {
        this.connected = false;
      });
    } catch (error) {
      console.warn('Realtime Socket.IO client unavailable:', error);
    }
  }

  disconnect() {
    if (this.trackingSocket) {
      this.trackingSocket.disconnect();
      this.trackingSocket = null;
      this.connected = false;
    }
  }

  isConnected() {
    return this.connected;
  }
}

export const wsService = new WebSocketService();
