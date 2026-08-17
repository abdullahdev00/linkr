import React from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import QRCode from 'react-native-qrcode-svg';
import { GradientHeader } from '../../components/GradientHeader';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useAppStore } from '../../store/useAppStore';
import { ArrowLeft, RefreshCw, ShieldCheck, Wifi, Radio, Copy } from 'lucide-react-native';

export default function SenderQrDisplayScreen() {
  const router = useRouter();
  const { localIp, serverPort, sessionToken, regenerateToken } = useAppStore();

  const qrPayload = JSON.stringify({
    ip: localIp,
    port: serverPort,
    token: sessionToken,
    name: 'Primary SIM Android',
  });

  return (
    <View className="flex-1 bg-bg-offWhite">
      <GradientHeader
        title="Pairing QR Code"
        subtitle="Scan with Receiver device to connect"
        rightAction={
          <Pressable
            onPress={() => router.back()}
            className="p-2.5 bg-white/10 rounded-full active:bg-white/20 cursor-pointer"
          >
            <ArrowLeft size={20} color="#FFFFFF" />
          </Pressable>
        }
      />

      <ScrollView className="flex-1 px-6 pt-6" showsVerticalScrollIndicator={false}>
        {/* Main QR Card */}
        <View className="p-6 bg-white rounded-3xl items-center shadow-md border border-gray-100 mb-6">
          <View className="p-4 bg-white rounded-2xl border-2 border-primary-deepPurple/20 mb-4 shadow-sm">
            <QRCode
              value={qrPayload}
              size={200}
              color="#4A3FCF"
              backgroundColor="#FFFFFF"
            />
          </View>

          {/* Connection Status indicator */}
          <View className="flex-row items-center gap-2 px-4 py-2 bg-primary-deepPurple/10 rounded-full mb-4">
            <View className="w-2.5 h-2.5 bg-accent-success rounded-full animate-pulse" />
            <Text className="text-xs font-semibold text-primary-deepPurple">
              Waiting for receiver device to scan...
            </Text>
          </View>

          <Text className="text-xs text-text-muted text-center leading-4 px-4 mb-4">
            Ensure both devices are connected to the same WiFi network or Hotspot.
          </Text>

          {/* Connection Info Pills */}
          <View className="w-full bg-bg-offWhite p-4 rounded-2xl space-y-2 border border-gray-200/60">
            <View className="flex-row items-center justify-between py-1 border-b border-gray-200/60">
              <View className="flex-row items-center gap-2">
                <Wifi size={16} color="#8A8A9E" />
                <Text className="text-xs font-medium text-text-muted">Local IP</Text>
              </View>
              <Text className="text-xs font-bold text-text-onLight">{localIp}</Text>
            </View>

            <View className="flex-row items-center justify-between py-1 border-b border-gray-200/60">
              <View className="flex-row items-center gap-2">
                <Radio size={16} color="#8A8A9E" />
                <Text className="text-xs font-medium text-text-muted">Port</Text>
              </View>
              <Text className="text-xs font-bold text-text-onLight">{serverPort}</Text>
            </View>

            <View className="flex-row items-center justify-between py-1">
              <View className="flex-row items-center gap-2">
                <ShieldCheck size={16} color="#8A8A9E" />
                <Text className="text-xs font-medium text-text-muted">Session Token</Text>
              </View>
              <Text className="text-xs font-mono font-bold text-primary-deepPurple">
                {sessionToken.substring(0, 12)}...
              </Text>
            </View>
          </View>
        </View>

        {/* Buttons */}
        <View className="gap-3 mb-8">
          <PrimaryButton
            title="Regenerate Token"
            onPress={regenerateToken}
            variant="ghost"
            icon={<RefreshCw size={18} color="#4A3FCF" />}
          />
          <PrimaryButton
            title="Back to Control Center"
            onPress={() => router.back()}
            variant="solid"
          />
        </View>
      </ScrollView>
    </View>
  );
}
