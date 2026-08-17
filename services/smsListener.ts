import { addSmsListener, SmsEventPayload } from '../modules/sms-receiver';
import { useAppStore } from '../store/useAppStore';
import { socketServer } from './socketServer';

// Regex to extract 4-8 digit OTP / verification codes
const OTP_REGEX = /\b(?:\d{4,8}|[A-Z0-9]{4,8})\b/;

export const detectOtpCode = (body: string): string | undefined => {
  const match = body.match(OTP_REGEX);
  return match ? match[0] : undefined;
};

export const initSmsListener = () => {
  const subscription = addSmsListener((event: SmsEventPayload) => {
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
  });

  return () => {
    subscription?.remove();
  };
};
