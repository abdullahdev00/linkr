import React from 'react';
import { View, Text } from 'react-native';

export interface StatusDotProps {
  status: 'connected' | 'disconnected' | 'connecting';
  size?: number;
  showLabel?: boolean;
  textColor?: string;
  badgeBg?: string;
}

export const StatusDot: React.FC<StatusDotProps> = ({
  status,
  size = 8,
  showLabel = false,
  textColor,
  badgeBg,
}: StatusDotProps) => {
  const getColors = (): { dot: string; text: string; label: string } => {
    switch (status) {
      case 'connected':
        return { dot: 'bg-emerald-400', text: 'text-emerald-300', label: 'Active' };
      case 'disconnected':
        return { dot: 'bg-rose-400', text: 'text-rose-300', label: 'Offline' };
      case 'connecting':
      default:
        return { dot: 'bg-amber-400', text: 'text-amber-300', label: 'Connecting...' };
    }
  };

  const { dot, text, label } = getColors();

  return (
    <View className={`flex-row items-center gap-1.5 px-2.5 py-1 rounded-full ${badgeBg || 'bg-white/10'}`}>
      <View
        style={{ width: size, height: size, borderRadius: size / 2 }}
        className={`${dot}`}
      />
      {showLabel && (
        <Text className={`text-xs font-semibold tracking-wide ${textColor || text}`}>
          {label}
        </Text>
      )}
    </View>
  );
};
