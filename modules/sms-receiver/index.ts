import { NativeModules, NativeEventEmitter, Platform } from 'react-native';

export interface SmsEventPayload {
  sender: string;
  body: string;
  timestamp: number;
}

export interface ReceiverPairedPayload {
  deviceId: string;
  deviceName: string;
  ipAddress: string;
}

const { SmsReceiver } = NativeModules;
const emitter = SmsReceiver ? new NativeEventEmitter(SmsReceiver) : null;

export const isNativeSmsAvailable = (): boolean => {
  return Platform.OS === 'android' && !!SmsReceiver;
};

export const startForegroundService = (): boolean => {
  if (Platform.OS === 'android' && SmsReceiver?.startForegroundService) {
    SmsReceiver.startForegroundService();
    return true;
  }
  return false;
};

export const stopForegroundService = (): boolean => {
  if (Platform.OS === 'android' && SmsReceiver?.stopForegroundService) {
    SmsReceiver.stopForegroundService();
    return true;
  }
  return false;
};

export const broadcastSmsToNativeServer = (
  smsId: string,
  sender: string,
  body: string,
  timestamp: number,
  otpCode?: string
): boolean => {
  if (Platform.OS === 'android' && SmsReceiver?.broadcastSmsToNativeServer) {
    SmsReceiver.broadcastSmsToNativeServer(smsId, sender, body, timestamp, otpCode || null);
    return true;
  }
  return false;
};

export const addSmsListener = (
  listener: (event: SmsEventPayload) => void
) => {
  if (emitter) {
    return emitter.addListener('onSmsReceived', listener);
  }
  return null;
};

export const addReceiverPairedListener = (
  listener: (event: ReceiverPairedPayload) => void
) => {
  if (emitter) {
    return emitter.addListener('onReceiverPaired', listener);
  }
  return null;
};
