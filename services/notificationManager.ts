import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configure foreground notification presentation rules
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  try {
    const settings: any = await Notifications.getPermissionsAsync();
    let isGranted = settings?.status === 'granted' || settings?.granted === true;

    if (!isGranted) {
      const request: any = await Notifications.requestPermissionsAsync();
      isGranted = request?.status === 'granted' || request?.granted === true;
    }

    return Boolean(isGranted);
  } catch (e) {
    console.warn('[NotificationManager] Permission request warning:', e);
    return false;
  }
}

export async function scheduleLocalSmsNotification(
  sender: string,
  body: string,
  otpCode?: string | null
) {
  try {
    const title = `📲 SMS from ${sender}`;
    const notificationBody = otpCode ? `🔐 OTP Code: ${otpCode} — ${body}` : body;

    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body: notificationBody,
        data: { sender, otpCode, body },
        sound: true,
      },
      trigger: null, // Trigger immediately
    });

    console.log(`[NotificationManager] Presented local banner alert for ${sender}`);
  } catch (e) {
    console.error('[NotificationManager] Error scheduling notification:', e);
  }
}
