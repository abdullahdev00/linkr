import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import QRCode from 'react-native-qrcode-svg';
import { GradientHeader } from '../../components/GradientHeader';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useAppStore, PairedDevice } from '../../store/useAppStore';
import { ArrowLeft, RefreshCw, ShieldCheck, Wifi, Radio, Smartphone, CheckCircle2, Sparkles, ArrowRight } from 'lucide-react-native';

import { startForegroundService } from '../../modules/sms-receiver';
import { socketServer } from '../../services/socketServer';
import { initSmsListener } from '../../services/smsListener';

export default function SenderQrDisplayScreen() {
  const router = useRouter();
  const { localIp, serverPort, sessionToken, regenerateToken, pairedDevices } = useAppStore();

  useEffect(() => {
    socketServer.startServer(serverPort);
    startForegroundService();
    const cleanup = initSmsListener();
    return () => cleanup();
  }, []);

  const receiverDevices = pairedDevices.filter(
    (d) => d.role === 'receiver' || d.id.startsWith('dev-receiver-') || d.id.startsWith('receiver-')
  );

  const lastPairedDevice: PairedDevice | undefined = receiverDevices.length > 0
    ? receiverDevices[receiverDevices.length - 1]
    : undefined;

  useEffect(() => {
    if (lastPairedDevice) {
      const timer = setTimeout(() => {
        // Auto return to Control Center after pairing detected
        router.back();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [lastPairedDevice]);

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
        {/* Live Paired Device Success Feedback Card (When Receiver Scans QR) */}
        {lastPairedDevice ? (
          <View className="p-5 bg-emerald-500/10 rounded-3xl mb-6 border border-emerald-500/30 shadow-sm">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center gap-2">
                <Sparkles size={20} color="#2ECC71" />
                <Text className="text-base font-bold text-emerald-900">
                  Receiver Connected!
                </Text>
              </View>
              <View className="px-2.5 py-1 bg-emerald-500/20 rounded-full flex-row items-center gap-1.5">
                <View className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                <Text className="text-[10px] font-bold text-emerald-700 uppercase">Live Active</Text>
              </View>
            </View>

            <View className="p-4 bg-white rounded-2xl border border-emerald-500/20 flex-row items-center gap-3 mb-4">
              <View className="w-11 h-11 bg-emerald-500/15 rounded-2xl items-center justify-center">
                <Smartphone size={22} color="#2ECC71" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-text-onLight">
                  {lastPairedDevice.name || 'iPhone Receiver'}
                </Text>
                <Text className="text-xs font-medium text-text-muted">
                  IP: {lastPairedDevice.ipAddress} • Port: {lastPairedDevice.port || 8080}
                </Text>
              </View>
              <CheckCircle2 size={24} color="#2ECC71" />
            </View>

            <Pressable
              onPress={() => router.back()}
              className="py-3.5 px-4 bg-emerald-600 rounded-2xl flex-row items-center justify-center gap-2 active:opacity-90 shadow-sm cursor-pointer"
            >
              <Text className="text-xs font-bold text-white tracking-wide">
                Return to Control Center
              </Text>
              <ArrowRight size={16} color="#FFFFFF" />
            </Pressable>
          </View>
        ) : null}

        {/* Main QR Card */}
        <View className="p-6 bg-white rounded-3xl items-center shadow-md border border-gray-100 mb-6">
          <View className="p-4 bg-white rounded-2xl border-2 border-primary-deepPurple/20 mb-4 shadow-sm relative">
            <QRCode
              value={qrPayload}
              size={200}
              color="#4A3FCF"
              backgroundColor="#FFFFFF"
            />
          </View>

          {/* Connection Status indicator */}
          <View className="flex-row items-center gap-2 px-4 py-2.5 bg-primary-deepPurple/10 rounded-full mb-4">
            {lastPairedDevice ? (
              <>
                <CheckCircle2 size={16} color="#2ECC71" />
                <Text className="text-xs font-bold text-emerald-700">
                  Receiver paired: {lastPairedDevice.name} ({lastPairedDevice.ipAddress})
                </Text>
              </>
            ) : (
              <>
                <ActivityIndicator size="small" color="#4A3FCF" />
                <Text className="text-xs font-semibold text-primary-deepPurple">
                  Waiting for receiver device to scan...
                </Text>
              </>
            )}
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

        {/* Action Buttons */}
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
