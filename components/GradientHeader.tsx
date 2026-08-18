import React from 'react';
import { View, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { cssInterop } from 'nativewind';

try {
  cssInterop(LinearGradient, { className: 'style' });
  cssInterop(SafeAreaView, { className: 'style' });
} catch {
  // Already registered
}

export interface GradientHeaderProps {
  title: string;
  subtitle?: string;
  rightAction?: React.ReactNode;
  children?: React.ReactNode;
}

export const GradientHeader: React.FC<GradientHeaderProps> = ({
  title,
  subtitle,
  rightAction,
  children,
}: GradientHeaderProps) => {
  return (
    <LinearGradient
      colors={['#4A3FCF', '#6C5CE7', '#7C6DF0']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      className="pb-8 rounded-b-[32px] shadow-lg"
    >
      <SafeAreaView edges={['top', 'left', 'right']} className="px-6 pt-4">
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="text-2xl font-bold text-white tracking-wide">
              {title}
            </Text>
            {subtitle && (
              <Text className="mt-1 text-sm font-medium text-white/80">
                {subtitle}
              </Text>
            )}
          </View>
          {rightAction && <View className="ml-4">{rightAction}</View>}
        </View>

        {children && <View className="mt-6">{children}</View>}
      </SafeAreaView>
    </LinearGradient>
  );
};
