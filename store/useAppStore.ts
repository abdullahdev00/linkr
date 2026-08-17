import { create } from 'zustand';
import * as Network from 'expo-network';
import {
  savePairedDevicesToStorage,
  loadPairedDevicesFromStorage,
  saveSessionTokenToStorage,
  loadSessionTokenFromStorage,
  saveMessagesToStorage,
  loadMessagesFromStorage,
} from '../services/storage';

export interface PairedDevice {
  id: string;
  name: string;
  ipAddress: string;
  port: number;
  status: 'connected' | 'disconnected' | 'connecting';
  lastSeen?: string;
  token?: string;
}

export interface SmsMessage {
  id: string;
  sender: string;
  body: string;
  timestamp: string;
  otpCode?: string;
  deviceId?: string;
}

export type AppRole = 'sender' | 'receiver' | 'unselected';

interface AppState {
  role: AppRole;
  serverStatus: 'running' | 'stopped';
  localIp: string;
  serverPort: number;
  sessionToken: string;
  pairedDevices: PairedDevice[];
  messages: SmsMessage[];
  selectedDeviceForModal: PairedDevice | null;
  isHydrated: boolean;
  
  // Actions
  initializeStorage: () => Promise<void>;
  detectRealIp: () => Promise<string>;
  setRole: (role: AppRole) => void;
  setServerStatus: (status: 'running' | 'stopped') => void;
  regenerateToken: () => void;
  addPairedDevice: (device: PairedDevice) => void;
  removePairedDevice: (id: string) => void;
  updateDeviceStatus: (id: string, status: 'connected' | 'disconnected' | 'connecting') => void;
  addMessage: (message: SmsMessage) => void;
  setSelectedDeviceForModal: (device: PairedDevice | null) => void;
  clearAllState: () => void;
}

const generateRandomToken = () =>
  `tk-${Math.random().toString(36).substring(2, 9)}-${Date.now().toString(36)}`;

export const useAppStore = create<AppState>((set, get) => ({
  role: 'unselected',
  serverStatus: 'running',
  localIp: 'Detecting IP...',
  serverPort: 8080,
  sessionToken: generateRandomToken(),
  selectedDeviceForModal: null,
  isHydrated: false,
  pairedDevices: [], // Clean empty initial state - no hardcoded dummy devices
  messages: [],      // Clean empty initial state - no dummy messages

  detectRealIp: async () => {
    try {
      const ip = await Network.getIpAddressAsync();
      if (ip && ip !== '0.0.0.0' && ip !== '127.0.0.1') {
        set({ localIp: ip });
        return ip;
      }
    } catch (e) {
      console.warn('[Network] Unable to detect IP address:', e);
    }
    const fallbackIp = '192.168.1.100';
    set({ localIp: fallbackIp });
    return fallbackIp;
  },

  initializeStorage: async () => {
    if (get().isHydrated) return;

    // Detect actual device IP on network
    await get().detectRealIp();

    const savedDevices = await loadPairedDevicesFromStorage();
    const savedToken = await loadSessionTokenFromStorage();
    const savedMsgs = await loadMessagesFromStorage();

    const token = savedToken || get().sessionToken;
    if (!savedToken) {
      saveSessionTokenToStorage(token);
    }

    set({
      sessionToken: token,
      pairedDevices: savedDevices,
      messages: savedMsgs,
      isHydrated: true,
    });
  },

  setRole: (role) => set({ role }),
  setServerStatus: (serverStatus) => set({ serverStatus }),
  regenerateToken: () => {
    const newToken = generateRandomToken();
    saveSessionTokenToStorage(newToken);
    set({ sessionToken: newToken });
  },

  addPairedDevice: (device) => {
    set((state) => {
      const existingIndex = state.pairedDevices.findIndex(
        (d) => d.id === device.id || d.ipAddress === device.ipAddress
      );
      let updated: PairedDevice[];

      if (existingIndex >= 0) {
        updated = [...state.pairedDevices];
        updated[existingIndex] = { ...updated[existingIndex], ...device };
      } else {
        updated = [...state.pairedDevices, device];
      }

      savePairedDevicesToStorage(updated);
      return { pairedDevices: updated };
    });
  },

  removePairedDevice: (id) => {
    set((state) => {
      const updated = state.pairedDevices.filter((d) => d.id !== id);
      savePairedDevicesToStorage(updated);
      return { pairedDevices: updated };
    });
  },

  updateDeviceStatus: (id, status) => {
    set((state) => {
      const updated = state.pairedDevices.map((d) =>
        d.id === id ? { ...d, status } : d
      );
      savePairedDevicesToStorage(updated);
      return { pairedDevices: updated };
    });
  },

  addMessage: (message) => {
    set((state) => {
      const updated = [message, ...state.messages];
      saveMessagesToStorage(updated);
      return { messages: updated };
    });
  },

  setSelectedDeviceForModal: (selectedDeviceForModal) =>
    set({ selectedDeviceForModal }),

  clearAllState: () => {
    savePairedDevicesToStorage([]);
    saveMessagesToStorage([]);
    set({ pairedDevices: [], messages: [] });
  },
}));
