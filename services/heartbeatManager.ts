import { useAppStore } from '../store/useAppStore';
import { SocketPayload } from './socketTypes';

class HeartbeatManager {
  private pingIntervalTimer: any = null;
  private missedPings: number = 0;
  private isRunning: boolean = false;
  private targetDeviceId: string | null = null;
  private targetIp: string | null = null;

  public startHeartbeat(deviceId: string, ipAddress: string) {
    this.stopHeartbeat();

    this.isRunning = true;
    this.targetDeviceId = deviceId;
    this.targetIp = ipAddress;
    this.missedPings = 0;

    console.log(`[HeartbeatManager] Starting 5s heartbeat loop for ${deviceId} (${ipAddress})`);

    this.pingIntervalTimer = setInterval(() => {
      this.sendPing();
    }, 5000);
  }

  public stopHeartbeat() {
    if (this.pingIntervalTimer) {
      clearInterval(this.pingIntervalTimer);
      this.pingIntervalTimer = null;
    }
    this.isRunning = false;
    this.missedPings = 0;
    this.targetDeviceId = null;
    this.targetIp = null;
    console.log('[HeartbeatManager] Heartbeat loop stopped');
  }

  private sendPing() {
    if (!this.isRunning || !this.targetDeviceId) return;

    this.missedPings += 1;

    // Grace period: require 10 missed pings (50 seconds) before disconnecting
    if (this.missedPings >= 10) {
      console.warn(`[HeartbeatManager] 10 missed pings for ${this.targetDeviceId}. Marking disconnected.`);
      useAppStore.getState().updateDeviceStatus(this.targetDeviceId, 'disconnected');
      return;
    }

    if (this.missedPings === 6) {
      console.warn(`[HeartbeatManager] 6 missed pings for ${this.targetDeviceId}. Marking connecting...`);
      useAppStore.getState().updateDeviceStatus(this.targetDeviceId, 'connecting');
    }

    if (this.targetIp) {
      // Check in-memory server status first for dev/same-device mode
      try {
        const { socketServer } = require('./socketServer');
        if (socketServer.isServerRunning()) {
          this.handlePongReceived(this.targetDeviceId!);
          return;
        }
      } catch {
        // Fallback to LAN HTTP fetch
      }

      fetch(`http://${this.targetIp}:8080/api/ping`)
        .then((res) => {
          if (res.ok) {
            this.handlePongReceived(this.targetDeviceId!);
          }
        })
        .catch(() => {
          // Silently handle offline network pings
        });
    }
  }

  public handlePongReceived(deviceId: string) {
    this.missedPings = 0;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    useAppStore.getState().updateDeviceStatus(deviceId, 'connected');

    // Update last seen timestamp in store
    const devices = useAppStore.getState().pairedDevices;
    const updated = devices.map((d) => (d.id === deviceId ? { ...d, status: 'connected' as const, lastSeen: `Active (${now})` } : d));
    useAppStore.setState({ pairedDevices: updated });

    console.log(`[HeartbeatManager] Received PONG from ${deviceId}. Status healthy.`);
  }

  public getMissedPings(): number {
    return this.missedPings;
  }
}

export const heartbeatManager = new HeartbeatManager();
