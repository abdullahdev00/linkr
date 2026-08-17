import { NativeModules, NativeEventEmitter, Platform } from 'react-native';

export interface SmsEventPayload {
  sender: string;
  body: string;
  timestamp: number;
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

export const addSmsListener = (
  listener: (event: SmsEventPayload) => void
) => {
  if (emitter) {
    return emitter.addListener('onSmsReceived', listener);
  }
  return null;
};
