const { withAndroidManifest, AndroidConfig } = require('expo/config-plugins');

module.exports = function withSmsReceiver(config) {
  return withAndroidManifest(config, (config) => {
    const androidManifest = config.modResults;

    // 1. Add permissions
    const permissions = [
      'android.permission.RECEIVE_SMS',
      'android.permission.READ_SMS',
      'android.permission.FOREGROUND_SERVICE',
      'android.permission.FOREGROUND_SERVICE_SPECIAL_USE',
      'android.permission.POST_NOTIFICATIONS',
      'android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS',
    ];

    for (const permission of permissions) {
      AndroidConfig.Permissions.ensurePermission(androidManifest, permission);
    }

    // 2. Main application tag
    const mainApplication = AndroidConfig.Manifest.getMainApplicationOrThrow(androidManifest);

    // 3. Inject BroadcastReceiver
    if (!mainApplication.receiver) {
      mainApplication.receiver = [];
    }

    const receiverExists = mainApplication.receiver.some(
      (r) => r.$ && r.$['android:name'] === 'com.linkr.smsreceiver.SmsBroadcastReceiver'
    );

    if (!receiverExists) {
      mainApplication.receiver.push({
        $: {
          'android:name': 'com.linkr.smsreceiver.SmsBroadcastReceiver',
          'android:exported': 'true',
          'android:permission': 'android.permission.BROADCAST_SMS',
        },
        'intent-filter': [
          {
            $: {
              'android:priority': '999',
            },
            action: [
              {
                $: {
                  'android:name': 'android.provider.Telephony.SMS_RECEIVED',
                },
              },
            ],
          },
        ],
      });
    }

    // 4. Inject Foreground Service
    if (!mainApplication.service) {
      mainApplication.service = [];
    }

    const serviceExists = mainApplication.service.some(
      (s) => s.$ && s.$['android:name'] === 'com.linkr.smsreceiver.SmsRelayService'
    );

    if (!serviceExists) {
      mainApplication.service.push({
        $: {
          'android:name': 'com.linkr.smsreceiver.SmsRelayService',
          'android:enabled': 'true',
          'android:exported': 'false',
          'android:foregroundServiceType': 'specialUse',
        },
      });
    }

    return config;
  });
};
