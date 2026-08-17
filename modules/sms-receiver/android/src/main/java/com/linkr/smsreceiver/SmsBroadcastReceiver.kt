package com.linkr.smsreceiver

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.provider.Telephony
import android.util.Log

class SmsBroadcastReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context?, intent: Intent?) {
        if (intent?.action == Telephony.Sms.Intents.SMS_RECEIVED_ACTION) {
            try {
                val messages = Telephony.Sms.Intents.getMessagesFromIntent(intent)
                for (sms in messages) {
                    val sender = sms.displayOriginatingAddress ?: "Unknown"
                    val body = sms.displayMessageBody ?: ""
                    val timestamp = sms.timestampMillis

                    Log.d("SmsBroadcastReceiver", "SMS received from $sender: $body")

                    // Forward payload to Native Module listener
                    SmsReceiverModule.sendSmsEvent(sender, body, timestamp)
                }
            } catch (e: Exception) {
                Log.e("SmsBroadcastReceiver", "Error parsing SMS: ${e.message}")
            }
        }
    }
}
