import AsyncStorage from '@react-native-async-storage/async-storage';
import { PairedDevice, SmsMessage } from '../store/useAppStore';

const KEYS = {
  PAIRED_DEVICES: '@linkr_paired_devices',
  SESSION_TOKEN: '@linkr_session_token',
  SAVED_MESSAGES: '@linkr_saved_messages',
};

export const savePairedDevicesToStorage = async (devices: PairedDevice[]): Promise<boolean> => {
  try {
    await AsyncStorage.setItem(KEYS.PAIRED_DEVICES, JSON.stringify(devices));
    return true;
  } catch (e) {
    console.error('[Storage] Error saving paired devices:', e);
    return false;
  }
};

export const loadPairedDevicesFromStorage = async (): Promise<PairedDevice[]> => {
  try {
    const data = await AsyncStorage.getItem(KEYS.PAIRED_DEVICES);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('[Storage] Error loading paired devices:', e);
    return [];
  }
};

export const saveSessionTokenToStorage = async (token: string): Promise<boolean> => {
  try {
    await AsyncStorage.setItem(KEYS.SESSION_TOKEN, token);
    return true;
  } catch (e) {
    console.error('[Storage] Error saving session token:', e);
    return false;
  }
};

export const loadSessionTokenFromStorage = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(KEYS.SESSION_TOKEN);
  } catch (e) {
    console.error('[Storage] Error loading session token:', e);
    return null;
  }
};

export const saveMessagesToStorage = async (messages: SmsMessage[]): Promise<boolean> => {
  try {
    await AsyncStorage.setItem(KEYS.SAVED_MESSAGES, JSON.stringify(messages.slice(0, 50)));
    return true;
  } catch (e) {
    console.error('[Storage] Error saving messages:', e);
    return false;
  }
};

export const loadMessagesFromStorage = async (): Promise<SmsMessage[]> => {
  try {
    const data = await AsyncStorage.getItem(KEYS.SAVED_MESSAGES);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('[Storage] Error loading messages:', e);
    return [];
  }
};
