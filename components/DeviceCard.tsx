import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { StatusDot } from './StatusDot';
import { Smartphone, Wifi, Trash2 } from 'lucide-react-native';

export interface DeviceCardProps {
  id: string;
  name: string;
  ipAddress: string;
  status: 'connected' | 'disconnected' | 'connecting';
  lastSeen?: string;
  role: 'sender' | 'receiver';
  onPress?: () => void;
  onDisconnect?: () => void;
}

export const DeviceCard: React.FC<DeviceCardProps> = ({
  name,
  ipAddress,
  status,
  lastSeen,
  onPress,
  onDisconnect,
}: DeviceCardProps) => {
  return (
    <Pressable
      onPress={onPress}
      className="p-4 bg-white rounded-2xl mb-3 shadow-sm border border-gray-100 active:bg-gray-50 flex-row items-center justify-between cursor-pointer"
    >
      <View className="flex-row items-center flex-1 pr-3">
        <View className="w-12 h-12 bg-primary-lavender/15 rounded-2xl items-center justify-center mr-3">
          <Smartphone size={22} color="#4A3FCF" />
        </View>

        <View className="flex-1">
          <View className="flex-row items-center justify-between">
            <Text className="text-base font-semibold text-text-onLight mb-0.5">
              {name}
            </Text>
          </View>

          <View className="flex-row items-center gap-2 mt-0.5">
            <View className="flex-row items-center gap-1">
              <Wifi size={13} color="#8A8A9E" />
              <Text className="text-xs text-text-muted font-medium">
                {ipAddress}
              </Text>
            </View>
            {lastSeen && (
              <Text className="text-xs text-text-muted">
                • {lastSeen}
              </Text>
            )}
          </View>
        </View>
      </View>

      <View className="flex-row items-center gap-3">
        <StatusDot status={status} showLabel />
        {onDisconnect && (
          <Pressable
            onPress={onDisconnect}
            className="p-2 rounded-full active:bg-red-50 cursor-pointer"
          >
            <Trash2 size={18} color="#E74C3C" />
          </Pressable>
        )}
      </View>
    </Pressable>
  );
};
