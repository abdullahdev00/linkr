package com.linkr.smsreceiver

import android.content.Context
import android.content.Intent
import android.os.Build
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class SmsReceiverModule : Module() {

    companion object {
        private var activeModule: SmsReceiverModule? = null

        fun sendSmsEvent(sender: String, body: String, timestamp: Long) {
            activeModule?.sendEvent(
                "onSmsReceived",
                mapOf(
                    "sender" to sender,
                    "body" to body,
                    "timestamp" to timestamp
                )
            )
        }
    }

    override fun definition() = ModuleDefinition {
        Name("SmsReceiver")

        Events("onSmsReceived")

        OnCreate {
            activeModule = this@SmsReceiverModule
        }

        OnDestroy {
            if (activeModule == this@SmsReceiverModule) {
                activeModule = null
            }
        }

        Function("startForegroundService") {
            val context = appContext.reactContext ?: return@Function false
            val intent = Intent(context, SmsRelayService::class.java)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                context.startForegroundService(intent)
            } else {
                context.startService(intent)
            }
            true
        }

        Function("stopForegroundService") {
            val context = appContext.reactContext ?: return@Function false
            val intent = Intent(context, SmsRelayService::class.java)
            context.stopService(intent)
            true
        }
    }
}
