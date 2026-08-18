import { addSmsListener, addReceiverPairedListener, broadcastSmsToNativeServer, SmsEventPayload, ReceiverPairedPayload } from '../modules/sms-receiver';
import { useAppStore } from '../store/useAppStore';
import { socketServer } from './socketServer';

// Regex to extract 4-8 digit OTP / verification codes
const OTP_REGEX = /\b(?:\d{4,8}|[A-Z0-9]{4,8})\b/;

export const detectOtpCode = (body: string): string | undefined => {
  const match = body.match(OTP_REGEX);
  return match ? match[0] : undefined;
};

export const initSmsListener = () => {
  // 1. Listen for incoming native Android Bank SMS
  const smsSub = addSmsListener((event: SmsEventPayload) => {
    const formattedTime = new Date(event.timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const otpCode = detectOtpCode(event.body);
    const smsId = `msg-${Date.now()}`;

    const newMsg = {
      id: smsId,
      sender: event.sender,
      body: event.body,
      timestamp: formattedTime,
      otpCode,
    };

    useAppStore.getState().addMessage(newMsg);

    // Broadcast over local network transport to all connected receivers
    socketServer.broadcastSms(newMsg);
    broadcastSmsToNativeServer(newMsg.id, newMsg.sender, newMsg.body, event.timestamp, otpCode);
  });

  // 2. Listen for native LAN Receiver pairing events from iPhone
  const pairSub = addReceiverPairedListener((event: ReceiverPairedPayload) => {
    console.log('[smsListener] Receiver paired over LAN:', event);
    useAppStore.getState().addPairedDevice({
      id: event.deviceId,
      name: event.deviceName || 'iPhone Receiver',
      ipAddress: event.ipAddress,
      port: 8080,
      status: 'connected',
      lastSeen: 'Just now',
      token: useAppStore.getState().sessionToken,
      role: 'receiver',
    });
  });

  return () => {
    smsSub?.remove();
    pairSub?.remove();
  };
};
