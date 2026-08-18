import { SocketPayload, ConnectionStatus } from './socketTypes';
import { useAppStore } from '../store/useAppStore';

class LocalSocketServer {
  private isRunning: boolean = false;
  private connectedClients: Map<string, { id: string; name: string; ip: string; lastPing: number }> = new Map();

  public startServer(port: number = 8080): boolean {
    if (this.isRunning) return true;

    this.isRunning = true;
    useAppStore.getState().setServerStatus('running');
    console.log(`[SocketServer] Local network transport server started on port ${port}`);
    return true;
  }

  public stopServer(): boolean {
    if (!this.isRunning) return true;

    this.isRunning = false;
    this.connectedClients.clear();
    useAppStore.getState().setServerStatus('stopped');
    console.log('[SocketServer] Local network transport server stopped');
    return true;
  }

  public isServerRunning(): boolean {
    return this.isRunning;
  }

  public registerClient(deviceId: string, name: string, ip: string) {
    this.connectedClients.set(deviceId, { id: deviceId, name, ip, lastPing: Date.now() });

    // Update Sender's Zustand store & AsyncStorage so Connected Receiver appears on Sender dashboard!
    useAppStore.getState().addPairedDevice({
      id: deviceId,
      name: name || 'Paired Receiver Device',
      ipAddress: ip,
      port: 8080,
      status: 'connected',
      lastSeen: 'Just now',
      token: useAppStore.getState().sessionToken,
      role: 'receiver',
    });

    console.log(
      `[SocketServer] Registered receiver client ${name} (${ip}). Total connected: ${this.connectedClients.size}`
    );
  }

  public broadcastSms(sms: { id: string; sender: string; body: string; timestamp: string; otpCode?: string }) {
    if (!this.isRunning) {
      console.warn('[SocketServer] Cannot broadcast SMS: Server is stopped');
      return;
    }

    const payload: SocketPayload = {
      type: 'SMS_RELAY',
      token: useAppStore.getState().sessionToken,
      deviceId: 'sender-sim-1',
      deviceName: 'SIM Android Phone',
      timestamp: Date.now(),
      data: {
        smsId: sms.id,
        sender: sms.sender,
        body: sms.body,
        otpCode: sms.otpCode,
      },
    };

    console.log(`[SocketServer] Broadcasting SMS payload over LAN:`, payload);

    // 1. Forward payload to Native Android HTTP Server queue for iPhones
    try {
      const { broadcastSmsToNativeServer } = require('../modules/sms-receiver');
      broadcastSmsToNativeServer(
        sms.id,
        sms.sender,
        sms.body,
        Date.now(),
        sms.otpCode || null
      );
    } catch {
      // Ignored if non-Android
    }

    // 2. Forward payload to local client socket listener
    try {
      const { socketClient } = require('./socketClient');
      socketClient.handleIncomingPayload(payload);
    } catch (e) {
      console.error('[SocketServer] Error forwarding payload to socketClient:', e);
    }

    // 2. Push LAN HTTP payload to all paired receiver devices over local network
    const pairedReceivers = useAppStore.getState().pairedDevices;
    pairedReceivers.forEach(async (device) => {
      try {
        await fetch(`http://${device.ipAddress}:8080/api/sms`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        console.log(`[SocketServer] LAN HTTP SMS pushed to receiver at ${device.ipAddress}`);
      } catch {
        // Silently handle offline receivers
      }
    });
  }

  public handleIncomingMessage(payload: SocketPayload, clientIp: string): SocketPayload | null {
    const { sessionToken, removePairedDevice } = useAppStore.getState();

    switch (payload.type) {
      case 'PAIR_REQUEST':
        this.registerClient(payload.deviceId, payload.deviceName, clientIp);

        return {
          type: 'PAIR_RESPONSE',
          token: sessionToken,
          deviceId: 'sender-sim-1',
          deviceName: 'SIM Android Phone',
          timestamp: Date.now(),
          data: { status: 'accepted' },
        };

      case 'HEARTBEAT_PING':
        if (this.connectedClients.has(payload.deviceId)) {
          const client = this.connectedClients.get(payload.deviceId)!;
          client.lastPing = Date.now();
          useAppStore.getState().updateDeviceStatus(payload.deviceId, 'connected');
        }

        return {
          type: 'HEARTBEAT_PONG',
          token: sessionToken,
          deviceId: 'sender-sim-1',
          deviceName: 'SIM Android Phone',
          timestamp: Date.now(),
        };

      case 'DISCONNECT':
        this.connectedClients.delete(payload.deviceId);
        removePairedDevice(payload.deviceId);
        return null;

      default:
        return null;
    }
  }

  public getConnectedClientsCount(): number {
    return this.connectedClients.size;
  }
}

export const socketServer = new LocalSocketServer();
