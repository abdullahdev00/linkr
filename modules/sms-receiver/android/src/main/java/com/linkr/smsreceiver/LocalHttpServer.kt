package com.linkr.smsreceiver

import android.util.Log
import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.io.OutputStream
import java.net.ServerSocket
import java.net.Socket
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.CopyOnWriteArrayList

class LocalHttpServer(private val port: Int = 8080) {

    private var serverSocket: ServerSocket? = null
    @Volatile private var isRunning = false
    private var serverThread: Thread? = null

    // Connected Receivers map: deviceId -> IP
    private val connectedClients = ConcurrentHashMap<String, String>()
    // SMS Message Queue for LAN polling/syncing
    private val pendingMessages = CopyOnWriteArrayList<JSONObject>()

    companion object {
        private const val TAG = "LocalHttpServer"
        @Volatile var instance: LocalHttpServer? = null
    }

    fun start() {
        if (isRunning) return
        isRunning = true
        instance = this

        serverThread = Thread {
            try {
                serverSocket = ServerSocket().apply {
                    reuseAddress = true
                    bind(java.net.InetSocketAddress(port))
                }
                Log.d(TAG, "Native LocalHttpServer started listening on port $port")

                while (isRunning && !Thread.currentThread().isInterrupted) {
                    val clientSocket = serverSocket?.accept() ?: break
                    Thread {
                        handleClientSocket(clientSocket)
                    }.start()
                }
            } catch (e: Exception) {
                if (isRunning) {
                    Log.e(TAG, "Error in LocalHttpServer listener loop: ${e.message}")
                }
            }
        }.apply { start() }
    }

    fun stop() {
        isRunning = false
        try {
            serverSocket?.close()
            serverSocket = null
        } catch (e: Exception) {
            Log.e(TAG, "Error closing ServerSocket: ${e.message}")
        }
        serverThread?.interrupt()
        serverThread = null
        instance = null
        Log.d(TAG, "Native LocalHttpServer stopped")
    }

    fun broadcastSms(smsId: String, sender: String, body: String, timestamp: Long, otpCode: String?) {
        val msgObj = JSONObject().apply {
            put("type", "SMS_RELAY")
            put("timestamp", timestamp)
            put("data", JSONObject().apply {
                put("smsId", smsId)
                put("sender", sender)
                put("body", body)
                put("otpCode", otpCode ?: "")
            })
        }
        pendingMessages.add(msgObj)
        Log.d(TAG, "Queued SMS broadcast payload in Native Server. Total pending: ${pendingMessages.size}")
    }

    private fun handleClientSocket(socket: Socket) {
        try {
            val reader = BufferedReader(InputStreamReader(socket.getInputStream()))
            val out = socket.getOutputStream()

            val requestLine = reader.readLine() ?: return
            Log.d(TAG, "Incoming HTTP Request: $requestLine from ${socket.inetAddress.hostAddress}")

            val parts = requestLine.split(" ")
            if (parts.size < 2) {
                sendHttpResponse(out, 400, "Bad Request", "{}")
                socket.close()
                return
            }

            val method = parts[0]
            val path = parts[1]

            // Read headers to determine Content-Length
            var contentLength = 0
            var line: String?
            while (reader.readLine().also { line = it } != null) {
                if (line!!.isEmpty()) break
                if (line!!.lowercase().startsWith("content-length:")) {
                    contentLength = line!!.substring(15).trim().toIntOrNull() ?: 0
                }
            }

            // Read JSON body if present
            var body = ""
            if (contentLength > 0) {
                val charArray = CharArray(contentLength)
                reader.read(charArray, 0, contentLength)
                body = String(charArray)
            }

            val clientIp = socket.inetAddress.hostAddress ?: "Unknown"

            when {
                method == "OPTIONS" -> {
                    sendHttpResponse(out, 200, "OK", "{}")
                }

                path.startsWith("/api/ping") -> {
                    if (!connectedClients.containsKey(clientIp)) {
                        val devId = "receiver-$clientIp"
                        val devName = "iPhone Receiver ($clientIp)"
                        connectedClients[devId] = clientIp
                        SmsReceiverModule.sendPairEvent(devId, devName, clientIp)
                    }

                    val res = JSONObject().apply {
                        put("status", "ok")
                        put("timestamp", System.currentTimeMillis())
                    }
                    sendHttpResponse(out, 200, "OK", res.toString())
                }

                path.startsWith("/api/pair") && method == "POST" -> {
                    try {
                        val json = JSONObject(body)
                        val deviceId = json.optString("deviceId", "receiver-$clientIp")
                        val deviceName = json.optString("deviceName", "iPhone Receiver")
                        connectedClients[deviceId] = clientIp

                        // Notify JS module of new Receiver device pairing
                        SmsReceiverModule.sendPairEvent(deviceId, deviceName, clientIp)

                        val res = JSONObject().apply {
                            put("status", "accepted")
                            put("message", "Paired cleanly with Android Sender")
                        }
                        sendHttpResponse(out, 200, "OK", res.toString())
                    } catch (e: Exception) {
                        sendHttpResponse(out, 400, "Bad Request", "{\"error\":\"Invalid JSON\"}")
                    }
                }

                path.startsWith("/api/sync") -> {
                    val jsonArray = JSONArray()
                    for (msg in pendingMessages) {
                        jsonArray.put(msg)
                    }
                    pendingMessages.clear()

                    val res = JSONObject().apply {
                        put("status", "ok")
                        put("messages", jsonArray)
                    }
                    sendHttpResponse(out, 200, "OK", res.toString())
                }

                else -> {
                    sendHttpResponse(out, 404, "Not Found", "{\"error\":\"Endpoint not found\"}")
                }
            }

            out.flush()
            socket.close()
        } catch (e: Exception) {
            Log.e(TAG, "Error handling client socket: ${e.message}")
        }
    }

    private fun sendHttpResponse(out: OutputStream, code: Int, statusText: String, jsonBody: String) {
        val bytes = jsonBody.toByteArray(Charsets.UTF_8)
        val headers = "HTTP/1.1 $code $statusText\r\n" +
                "Content-Type: application/json; charset=utf-8\r\n" +
                "Content-Length: ${bytes.size}\r\n" +
                "Access-Control-Allow-Origin: *\r\n" +
                "Access-Control-Allow-Methods: GET, POST, OPTIONS\r\n" +
                "Access-Control-Allow-Headers: Content-Type\r\n" +
                "Connection: close\r\n\r\n"
        out.write(headers.toByteArray(Charsets.UTF_8))
        out.write(bytes)
    }
}
