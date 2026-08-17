import React from 'react';
import { View, Text, Modal, Pressable } from 'react-native';
import { PairedDevice } from '../store/useAppStore';
import { StatusDot } from './StatusDot';
import { PrimaryButton } from './PrimaryButton';
import { Smartphone, Wifi, Shield, X, Trash2, Key } from 'lucide-react-native';

export interface DeviceDetailsModalProps {
  device: PairedDevice | null;
  visible: boolean;
  onClose: () => void;
  onDisconnect: (id: string) => void;
}

export const DeviceDetailsModal: React.FC<DeviceDetailsModalProps> = ({
  device,
  visible,
  onClose,
  onDisconnect,
}: DeviceDetailsModalProps) => {
  if (!device) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-center items-center px-6">
        <View className="w-full bg-white rounded-3xl p-6 shadow-2xl border border-gray-100">
          {/* Header */}
          <View className="flex-row items-center justify-between mb-4">
            <View className="flex-row items-center gap-3">
              <View className="w-12 h-12 bg-primary-deepPurple/10 rounded-2xl items-center justify-center">
                <Smartphone size={24} color="#4A3FCF" />
              </View>

              <View>
                <Text className="text-lg font-bold text-text-onLight">
                  {device.name}
                </Text>
                <StatusDot status={device.status} showLabel />
              </View>
            </View>

            <Pressable
              onPress={onClose}
              className="p-2 rounded-full active:bg-gray-100 cursor-pointer"
            >
              <X size={20} color="#8A8A9E" />
            </Pressable>
          </View>

          {/* Details list */}
          <View className="bg-bg-offWhite rounded-2xl p-4 mb-6 space-y-3">
            <View className="flex-row items-center justify-between py-1 border-b border-gray-200/60">
              <View className="flex-row items-center gap-2">
                <Wifi size={16} color="#8A8A9E" />
                <Text className="text-sm font-medium text-text-muted">IP Address</Text>
              </View>
              <Text className="text-sm font-bold text-text-onLight">{device.ipAddress}</Text>
            </View>

            <View className="flex-row items-center justify-between py-1 border-b border-gray-200/60">
              <View className="flex-row items-center gap-2">
                <Shield size={16} color="#8A8A9E" />
                <Text className="text-sm font-medium text-text-muted">Server Port</Text>
              </View>
              <Text className="text-sm font-bold text-text-onLight">{device.port}</Text>
            </View>

            <View className="flex-row items-center justify-between py-1">
              <View className="flex-row items-center gap-2">
                <Key size={16} color="#8A8A9E" />
                <Text className="text-sm font-medium text-text-muted">Token</Text>
              </View>
              <Text className="text-xs font-mono font-semibold text-primary-deepPurple">
                {device.token || 'tk-default'}
              </Text>
            </View>
          </View>

          {/* Actions */}
          <View className="gap-2">
            <PrimaryButton
              title="Disconnect Device"
              onPress={() => {
                onDisconnect(device.id);
                onClose();
              }}
              variant="solid"
              icon={<Trash2 size={18} color="#FFFFFF" />}
              className="bg-accent-danger shadow-none"
            />
            <PrimaryButton
              title="Close Details"
              onPress={onClose}
              variant="ghost"
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};
