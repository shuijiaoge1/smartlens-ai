import { io } from 'socket.io-client';

const WS_URL = '';

class WebSocketManager {
  constructor() {
    this.socket = null;
    this.connected = false;
    this.listeners = new Map();
    this.pendingQueue = [];
  }

  connect() {
    if (this.socket?.connected) return;

    const token = uni.getStorageSync('accessToken');

    this.socket = io(WS_URL + '/realtime', {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 2000,
      reconnectionAttempts: 5,
    });

    this.socket.on('connect', () => {
      this.connected = true;
      // Flush pending messages
      while (this.pendingQueue.length > 0) {
        const { event, data } = this.pendingQueue.shift();
        this.socket.emit(event, data);
      }
    });

    this.socket.on('disconnect', () => {
      this.connected = false;
    });

    this.socket.on('search:update', (data) => {
      this.emit('search:update', data);
    });

    this.socket.on('search:filtered', (data) => {
      this.emit('search:filtered', data);
    });

    this.socket.on('price:update', (data) => {
      this.emit('price:update', data);
    });

    this.socket.on('error', (data) => {
      this.emit('error', data);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.connected = false;
    }
  }

  subscribe(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);

    // Return unsubscribe function
    return () => {
      const set = this.listeners.get(event);
      if (set) {
        set.delete(callback);
        if (set.size === 0) this.listeners.delete(event);
      }
    };
  }

  emit(event, data) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach((cb) => cb(data));
    }
  }

  send(event, data) {
    if (this.connected && this.socket) {
      this.socket.emit(event, data);
    } else {
      this.pendingQueue.push({ event, data });
    }
  }

  subscribeSearch(searchId) {
    this.send('subscribe:search', { searchId });
  }

  subscribePrice(productId) {
    this.send('subscribe:price', { productId });
  }

  applyFilter(searchId, filterText, items) {
    this.send('filter:apply', { searchId, filterText, items });
  }

  refreshPrice(productId) {
    this.send('price:refresh', { productId });
  }
}

export const wsManager = new WebSocketManager();
