export type SocketMessageType =
  | 'PAIR_REQUEST'
  | 'PAIR_RESPONSE'
  | 'SMS_RELAY'
  | 'HEARTBEAT_PING'
  | 'HEARTBEAT_PONG'
  | 'DISCONNECT';

export interface SocketPayload {
  type: SocketMessageType;
  token: string;
  deviceId: string;
  deviceName: string;
  timestamp: number;
  data?: {
    smsId?: string;
    sender?: string;
    body?: string;
    otpCode?: string;
    status?: 'accepted' | 'rejected' | 'success';
    reason?: string;
    [key: string]: any;
  };
}

export type ConnectionStatus = 'connected' | 'disconnected' | 'connecting';
