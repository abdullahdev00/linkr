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

    if (this.missedPings >= 3) {
      console.warn(`[HeartbeatManager] 3 missed pings for ${this.targetDeviceId}. Marking disconnected.`);
      useAppStore.getState().updateDeviceStatus(this.targetDeviceId, 'disconnected');
      return;
    }

    if (this.missedPings === 2) {
      console.warn(`[HeartbeatManager] 2 missed pings for ${this.targetDeviceId}. Marking connecting...`);
      useAppStore.getState().updateDeviceStatus(this.targetDeviceId, 'connecting');
    }

    const payload: SocketPayload = {
      type: 'HEARTBEAT_PING',
      token: useAppStore.getState().sessionToken,
      deviceId: 'client-heartbeat',
      deviceName: 'Heartbeat Check',
      timestamp: Date.now(),
    };

    if (this.targetIp) {
      fetch(`http://${this.targetIp}:8080/api/ping`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).catch(() => {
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
    const updated = devices.map((d) => (d.id === deviceId ? { ...d, lastSeen: `Active (${now})` } : d));
    useAppStore.setState({ pairedDevices: updated });

    console.log(`[HeartbeatManager] Received PONG from ${deviceId}. Status healthy.`);
  }

  public getMissedPings(): number {
    return this.missedPings;
  }
}

export const heartbeatManager = new HeartbeatManager();
