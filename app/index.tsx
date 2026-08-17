import React from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { GradientHeader } from '../components/GradientHeader';
import { PrimaryButton } from '../components/PrimaryButton';
import { useAppStore, AppRole } from '../store/useAppStore';
import { Radio, ArrowRight, ShieldCheck, Zap, SmartphoneNfc } from 'lucide-react-native';

export default function RoleSelectScreen() {
  const router = useRouter();
  const setRole = useAppStore((state) => state.setRole);

  const handleSelectRole = (selectedRole: AppRole) => {
    setRole(selectedRole);
    if (selectedRole === 'sender') {
      router.push('/sender/home');
    } else {
      router.push('/receiver/home');
    }
  };

  return (
    <View className="flex-1 bg-bg-offWhite">
      <GradientHeader
        title="Linkr SMS Relay"
        subtitle="Local Network SMS & OTP Forwarding"
      >
        <View className="p-4 bg-white/10 rounded-2xl backdrop-blur-md border border-white/20">
          <Text className="text-white/90 text-sm font-medium leading-5">
            Forward SMS & OTPs seamlessly across devices on your local WiFi without any cloud servers or internet.
          </Text>
        </View>
      </GradientHeader>

      <ScrollView className="flex-1 px-6 pt-6" showsVerticalScrollIndicator={false}>
        <Text className="text-lg font-bold text-text-onLight mb-4">
          Choose Device Role
        </Text>

        {/* Sender Mode Card */}
        <Pressable
          onPress={() => handleSelectRole('sender')}
          className="p-5 bg-white rounded-3xl mb-4 border border-gray-100 shadow-sm active:bg-gray-50 cursor-pointer"
        >
          <View className="flex-row items-center justify-between mb-3">
            <View className="w-12 h-12 bg-primary-deepPurple/10 rounded-2xl items-center justify-center">
              <Radio size={26} color="#4A3FCF" />
            </View>
            <View className="px-3 py-1 bg-primary-deepPurple/10 rounded-full">
              <Text className="text-xs font-semibold text-primary-deepPurple">SIM Device</Text>
            </View>
          </View>

          <Text className="text-xl font-bold text-text-onLight mb-1">
            Sender Mode
          </Text>
          <Text className="text-sm text-text-muted mb-4 leading-5">
            Select this if this Android phone has the SIM card inserted. It receives SMS and relays it over LAN.
          </Text>

          <View className="flex-row items-center justify-between pt-3 border-t border-gray-100">
            <Text className="text-sm font-semibold text-primary-deepPurple">
              Set up as Sender
            </Text>
            <ArrowRight size={18} color="#4A3FCF" />
          </View>
        </Pressable>

        {/* Receiver Mode Card */}
        <Pressable
          onPress={() => handleSelectRole('receiver')}
          className="p-5 bg-white rounded-3xl mb-6 border border-gray-100 shadow-sm active:bg-gray-50 cursor-pointer"
        >
          <View className="flex-row items-center justify-between mb-3">
            <View className="w-12 h-12 bg-accent-teal/10 rounded-2xl items-center justify-center">
              <SmartphoneNfc size={26} color="#00CFC1" />
            </View>
            <View className="px-3 py-1 bg-accent-teal/10 rounded-full">
              <Text className="text-xs font-semibold text-teal-700">Client Device</Text>
            </View>
          </View>

          <Text className="text-xl font-bold text-text-onLight mb-1">
            Receiver Mode
          </Text>
          <Text className="text-sm text-text-muted mb-4 leading-5">
            Select this if this phone (Android or iPhone) will receive the forwarded SMS and OTP notifications.
          </Text>

          <View className="flex-row items-center justify-between pt-3 border-t border-gray-100">
            <Text className="text-sm font-semibold text-accent-teal">
              Connect as Receiver
            </Text>
            <ArrowRight size={18} color="#00CFC1" />
          </View>
        </Pressable>

        {/* Security & Features Footer Info */}
        <View className="p-4 bg-white/60 rounded-2xl mb-8 flex-row items-center gap-3 border border-gray-200/60">
          <ShieldCheck size={24} color="#2ECC71" />
          <Text className="text-xs text-text-muted flex-1 leading-4">
            100% Private: All communications remain inside your local network. No external servers or cloud accounts required.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
