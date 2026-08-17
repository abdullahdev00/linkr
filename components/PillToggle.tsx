import React from 'react';
import { View, Text, Pressable } from 'react-native';

export interface PillToggleOption {
  key: string;
  label: string;
  icon?: React.ReactNode;
}

export interface PillToggleProps {
  options: PillToggleOption[];
  activeKey: string;
  onChange: (key: string) => void;
  centerActionIcon?: React.ReactNode;
  onCenterActionPress?: () => void;
}

export const PillToggle: React.FC<PillToggleProps> = ({
  options,
  activeKey,
  onChange,
  centerActionIcon,
  onCenterActionPress,
}: PillToggleProps) => {
  return (
    <View className="flex-row items-center justify-between p-1 bg-white rounded-full border border-gray-200 shadow-sm">
      {options.map((option: PillToggleOption, index: number) => {
        const isActive = option.key === activeKey;

        return (
          <React.Fragment key={option.key}>
            {index === 1 && centerActionIcon ? (
              <Pressable
                onPress={onCenterActionPress}
                className="w-12 h-12 -my-2 mx-1 bg-primary-deepPurple rounded-full items-center justify-center shadow-md active:opacity-80"
              >
                {centerActionIcon}
              </Pressable>
            ) : null}

            <Pressable
              onPress={() => onChange(option.key)}
              className={`flex-1 flex-row items-center justify-center py-2.5 px-3 rounded-full ${
                isActive ? 'bg-primary-deepPurple' : 'bg-transparent active:bg-gray-100'
              }`}
            >
              {option.icon && <View className="mr-1.5">{option.icon}</View>}
              <Text
                className={`text-sm font-semibold ${
                  isActive ? 'text-white' : 'text-text-muted'
                }`}
              >
                {option.label}
              </Text>
            </Pressable>
          </React.Fragment>
        );
      })}
    </View>
  );
};
