import { SocketPayload, ConnectionStatus } from './socketTypes';
import { useAppStore } from '../store/useAppStore';
import { heartbeatManager } from './heartbeatManager';
import { extractOtpCode } from './otpDetector';
import { scheduleLocalSmsNotification } from './notificationManager';

class LocalSocketClient {
  private status: ConnectionStatus = 'disconnected';
  private serverIp: string = '';
  private serverPort: number = 8080;
  private token: string = '';
  private syncTimer: any = null;
  private reconnectAttempt: number = 0;
  private reconnectTimer: any = null;
  private activeDeviceId: string | null = null;
  private consecutiveFailures: number = 0;

  public async connect(ip: string, port: number = 8080, token: string): Promise<boolean> {
    this.serverIp = ip;
    this.serverPort = port;
    this.token = token;
    this.status = 'connecting';
    this.consecutiveFailures = 0;

    console.log(`[SocketClient] Executing connection to Sender at ${ip}:${port}...`);

    const receiverDeviceId = `dev-receiver-${Date.now().toString(36)}`;
    const receiverDeviceName = 'iPhone Receiver';
    const senderDeviceId = `sender-${ip}`;
    this.activeDeviceId = senderDeviceId;

    // 1. Register ONLY the Sender Phone in Receiver's Zustand store
    useAppStore.getState().addPairedDevice({
      id: senderDeviceId,
      name: 'Android Sender Phone',
      ipAddress: ip,
      port,
      status: 'connected',
      lastSeen: 'Just now',
      token,
      role: 'sender',
    });

    // 2. Send LAN HTTP POST pairing request to Sender device so Sender registers Receiver
    try {
      await fetch(`http://${ip}:${port}/api/pair`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'PAIR_REQUEST',
          deviceId: receiverDeviceId,
          deviceName: receiverDeviceName,
          token,
        }),
      });
      console.log('[SocketClient] Sent LAN HTTP pair request to Sender successfully');
    } catch (e) {
      console.warn('[SocketClient] LAN HTTP pair fetch failed (falling back if in dev/same-device test mode):', e);
      // Fallback: register receiver on local socketServer so Sender device updates state instantly
      try {
        const { socketServer } = require('./socketServer');
        socketServer.registerClient(receiverDeviceId, receiverDeviceName, ip);
      } catch (err) {
        console.warn('[SocketClient] Local socketServer registration fallback failed:', err);
      }
    }

    this.status = 'connected';
    this.reconnectAttempt = 0;

    // Start 5-second Heartbeat loop monitoring the SENDER device
    heartbeatManager.startHeartbeat(senderDeviceId, ip);

    // Start 2-second LAN sync loop
    this.startSyncLoop();

    return true;
  }

  public startSyncLoop() {
    if (this.syncTimer) clearInterval(this.syncTimer);

    this.syncTimer = setInterval(async () => {
      if (this.status !== 'connected' || !this.serverIp) return;

      // 1. Check if local server is running in-memory (e.g. dev/paired test mode)
      try {
        const { socketServer } = require('./socketServer');
        if (socketServer.isServerRunning()) {
          this.consecutiveFailures = 0;
          if (this.activeDeviceId) {
            heartbeatManager.handlePongReceived(this.activeDeviceId);
            useAppStore.getState().updateDeviceStatus(this.activeDeviceId, 'connected');
          }
          return;
        }
      } catch {
        // Continue to HTTP fetch
      }

      // 2. Fallback external LAN HTTP sync
      try {
        const response = await fetch(`http://${this.serverIp}:${this.serverPort}/api/sync?token=${this.token}`);
        if (response.ok) {
          this.consecutiveFailures = 0;
          const data = await response.json();

          // Reset heartbeat pong on successful LAN sync
          if (this.activeDeviceId) {
            heartbeatManager.handlePongReceived(this.activeDeviceId);
          }

          if (data.messages && Array.isArray(data.messages)) {
            data.messages.forEach((msg: any) => this.handleIncomingPayload(msg));
          }
        } else {
          this.consecutiveFailures += 1;
          if (this.consecutiveFailures >= 5) {
            this.handleConnectionDrop();
          }
        }
      } catch {
        this.consecutiveFailures += 1;
        if (this.consecutiveFailures >= 5) {
          this.handleConnectionDrop();
        }
      }
    }, 2000);
  }

  private handleConnectionDrop() {
    if (this.status === 'disconnected') return;

    console.warn('[SocketClient] Local network drop detected. Triggering auto-reconnect...');
    this.status = 'connecting';

    if (this.activeDeviceId) {
      useAppStore.getState().updateDeviceStatus(this.activeDeviceId, 'connecting');
    }

    this.scheduleAutoReconnect();
  }

  public scheduleAutoReconnect() {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);

    // Exponential backoff: 1s, 2s, 4s, 8s, max 16s
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempt), 16000);
    this.reconnectAttempt += 1;

    console.log(`[SocketClient] Auto-reconnect attempt #${this.reconnectAttempt} scheduled in ${delay}ms`);

    this.reconnectTimer = setTimeout(async () => {
      if (!this.serverIp || !this.token) return;

      // Check in-memory server status first
      try {
        const { socketServer } = require('./socketServer');
        if (socketServer.isServerRunning()) {
          console.log('[SocketClient] Reconnected to in-memory local transport server!');
          this.status = 'connected';
          this.reconnectAttempt = 0;
          this.consecutiveFailures = 0;
          if (this.activeDeviceId) {
            useAppStore.getState().updateDeviceStatus(this.activeDeviceId, 'connected');
            heartbeatManager.handlePongReceived(this.activeDeviceId);
          }
          return;
        }
      } catch {
        // Fallback to fetch
      }

      try {
        const check = await fetch(`http://${this.serverIp}:${this.serverPort}/api/ping`);
        if (check.ok) {
          console.log('[SocketClient] Reconnected successfully over LAN!');
          this.status = 'connected';
          this.reconnectAttempt = 0;
          this.consecutiveFailures = 0;
          if (this.activeDeviceId) {
            useAppStore.getState().updateDeviceStatus(this.activeDeviceId, 'connected');
            heartbeatManager.handlePongReceived(this.activeDeviceId);
          }
        } else {
          this.scheduleAutoReconnect();
        }
      } catch {
        this.scheduleAutoReconnect();
      }
    }, delay);
  }

  public disconnect() {
    if (this.status === 'disconnected') return;

    if (this.syncTimer) {
      clearInterval(this.syncTimer);
      this.syncTimer = null;
    }

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    heartbeatManager.stopHeartbeat();
    this.status = 'disconnected';
    console.log('[SocketClient] Disconnected from Sender');
  }

  public handleIncomingPayload(payload: SocketPayload) {
    if (payload.type === 'SMS_RELAY' && payload.data) {
      const { smsId, sender, body } = payload.data;
      const formattedTime = new Date(payload.timestamp).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });

      const existing = useAppStore.getState().messages.some((m) => m.id === smsId);
      if (!existing) {
        // Run OTP Detection engine
        const detectedOtp = payload.data.otpCode || extractOtpCode(body || '');

        useAppStore.getState().addMessage({
          id: smsId || `msg-${Date.now()}`,
          sender: sender || 'Relayed SMS',
          body: body || '',
          timestamp: formattedTime,
          otpCode: detectedOtp || undefined,
        });

        // Trigger local OS banner notification alert
        scheduleLocalSmsNotification(sender || 'Relayed SMS', body || '', detectedOtp || null);

        console.log('[SocketClient] Received relayed SMS & triggered notification:', body);
      }
    }
  }

  public getStatus(): ConnectionStatus {
    return this.status;
  }
}

export const socketClient = new LocalSocketClient();
