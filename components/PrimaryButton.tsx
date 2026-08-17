import React from 'react';
import { Pressable, Text, ActivityIndicator, View } from 'react-native';

export interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'solid' | 'outline' | 'ghost';
  icon?: React.ReactNode;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  title,
  onPress,
  variant = 'solid',
  icon,
  disabled = false,
  loading = false,
  className = '',
}: PrimaryButtonProps) => {
  const getVariantStyles = (): { container: string; text: string } => {
    switch (variant) {
      case 'outline':
        return {
          container: 'border-2 border-white/80 bg-white/10 active:bg-white/20',
          text: 'text-white font-semibold',
        };
      case 'ghost':
        return {
          container: 'bg-bg-offWhite active:bg-gray-200',
          text: 'text-text-onLight font-medium',
        };
      case 'solid':
      default:
        return {
          container: 'bg-primary-deepPurple active:opacity-85 shadow-md shadow-primary-deepPurple/30',
          text: 'text-white font-semibold',
        };
    }
  };

  const { container, text } = getVariantStyles();

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      className={`flex-row items-center justify-center px-6 py-3.5 rounded-full cursor-pointer transition-all ${container} ${
        disabled ? 'opacity-50' : ''
      } ${className}`}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'ghost' ? '#1A1A2E' : '#FFFFFF'} size="small" />
      ) : (
        <View className="flex-row items-center justify-center gap-2">
          {icon && <View>{icon}</View>}
          <Text className={`text-base ${text}`}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
};
