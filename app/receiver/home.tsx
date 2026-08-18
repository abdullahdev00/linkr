import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { GradientHeader } from '../../components/GradientHeader';
import { PillToggle } from '../../components/PillToggle';
import { DeviceCard } from '../../components/DeviceCard';
import { StatusDot } from '../../components/StatusDot';
import { PrimaryButton } from '../../components/PrimaryButton';
import { DeviceDetailsModal } from '../../components/DeviceDetailsModal';
import { useAppStore, PairedDevice } from '../../store/useAppStore';
import { requestNotificationPermissions } from '../../services/notificationManager';
import { ScanLine, SmartphoneNfc, ArrowLeft, MessageSquare, Copy, CheckCircle2, Settings } from 'lucide-react-native';

export default function ReceiverHomeScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('messages');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const {
    messages,
    pairedDevices,
    detectRealIp,
    removePairedDevice,
    selectedDeviceForModal,
    setSelectedDeviceForModal,
  } = useAppStore();

  useEffect(() => {
    detectRealIp();
    // Request notification permissions on receiver mount
    requestNotificationPermissions();
  }, []);

  const handleCopyOtp = async (id: string, code: string) => {
    try {
      await Clipboard.setStringAsync(code);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2500);
    } catch {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2500);
    }
  };

  const senderDevices = pairedDevices.filter(
    (d) => d.role === 'sender' || d.id.startsWith('sender-')
  );

  const isConnectedToSender = senderDevices.some((d) => d.status === 'connected');

  return (
    <View className="flex-1 bg-bg-offWhite">
      <GradientHeader
        title="Receiver Feed"
        subtitle="Live SMS & OTP Notifications"
        rightAction={
          <View className="flex-row items-center gap-2">
            <Pressable
              onPress={() => router.push('/settings')}
              className="p-2.5 bg-white/10 rounded-full active:bg-white/20 cursor-pointer"
            >
              <Settings size={20} color="#FFFFFF" />
            </Pressable>
            <Pressable
              onPress={() => router.push('/')}
              className="p-2.5 bg-white/10 rounded-full active:bg-white/20 cursor-pointer"
            >
              <ArrowLeft size={20} color="#FFFFFF" />
            </Pressable>
          </View>
        }
      >
        <View className="p-4 bg-white/15 rounded-2xl border border-white/20 flex-row items-center justify-between">
          <View className="flex-row items-center gap-3 flex-1">
            <View className="w-10 h-10 bg-accent-teal/20 rounded-xl items-center justify-center">
              <SmartphoneNfc size={20} color="#00CFC1" />
            </View>
            <View className="flex-1 pr-2">
              <Text className="text-white text-base font-bold">
                {isConnectedToSender ? 'Connected to Sender' : 'No Active Sender Connected'}
              </Text>
              <Text className="text-white/70 text-xs" numberOfLines={1}>
                {isConnectedToSender
                  ? 'Receiving real-time SMS over LAN'
                  : 'Scan Sender QR code to connect'}
              </Text>
            </View>
          </View>
          <StatusDot
            status={isConnectedToSender ? 'connected' : 'disconnected'}
            showLabel
            textColor="text-white"
            badgeBg={isConnectedToSender ? 'bg-emerald-500/25' : 'bg-rose-500/25'}
          />
        </View>
      </GradientHeader>

      <View className="px-6 -mt-5 z-10">
        <PillToggle
          options={[
            { key: 'messages', label: 'SMS & OTP Feed' },
            { key: 'senders', label: 'Sender Devices' },
          ]}
          activeKey={activeTab}
          onChange={setActiveTab}
          centerActionIcon={<ScanLine size={24} color="#FFFFFF" />}
          onCenterActionPress={() => router.push('/receiver/qr-scan')}
        />
      </View>

      <ScrollView className="flex-1 px-6 pt-6" showsVerticalScrollIndicator={false}>
        {activeTab === 'messages' ? (
          <>
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-bold text-text-onLight">
                Received Messages ({messages.length})
              </Text>
            </View>

            {messages.length === 0 ? (
              <View className="py-12 items-center justify-center bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
                <MessageSquare size={40} color="#8A8A9E" />
                <Text className="text-base font-semibold text-text-onLight mt-3">
                  No Received Messages Yet
                </Text>
                <Text className="text-xs text-text-muted text-center mt-1 px-4 mb-4">
                  Scan the Sender phone's QR code to receive forwarded SMS & OTP notifications.
                </Text>
                <PrimaryButton
                  title="Scan Sender QR"
                  onPress={() => router.push('/receiver/qr-scan')}
                  icon={<ScanLine size={18} color="#FFFFFF" />}
                />
              </View>
            ) : (
              messages.map((msg, index: number) => (
                <View
                  key={msg.id ? `${msg.id}-${index}` : `msg-${index}`}
                  className="p-4 bg-white rounded-3xl mb-4 shadow-sm border border-gray-100"
                >
                  <View className="flex-row items-center justify-between mb-2">
                    <View className="flex-row items-center gap-2">
                      <View className="w-8 h-8 bg-primary-deepPurple/10 rounded-full items-center justify-center">
                        <MessageSquare size={16} color="#4A3FCF" />
                      </View>
                      <Text className="text-base font-bold text-text-onLight">
                        {msg.sender}
                      </Text>
                    </View>
                    <Text className="text-xs text-text-muted font-medium">
                      {msg.timestamp}
                    </Text>
                  </View>

                  <Text className="text-sm text-gray-700 leading-5 mb-3">
                    {msg.body}
                  </Text>

                  {msg.otpCode && (
                    <View className="p-3 bg-primary-lavender/15 rounded-2xl flex-row items-center justify-between border border-primary-lavender/30">
                      <View>
                        <Text className="text-xs font-semibold text-primary-deepPurple uppercase tracking-wider">
                          Detected OTP Code
                        </Text>
                        <Text className="text-xl font-bold text-primary-deepPurple tracking-widest mt-0.5">
                          {msg.otpCode}
                        </Text>
                      </View>

                      <Pressable
                        onPress={() => handleCopyOtp(msg.id, msg.otpCode!)}
                        className="px-3.5 py-2 bg-primary-deepPurple rounded-full flex-row items-center gap-1.5 active:opacity-80 cursor-pointer shadow-sm"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <CheckCircle2 size={16} color="#FFFFFF" />
                            <Text className="text-xs font-bold text-white">Copied!</Text>
                          </>
                        ) : (
                          <>
                            <Copy size={16} color="#FFFFFF" />
                            <Text className="text-xs font-bold text-white">Copy OTP</Text>
                          </>
                        )}
                      </Pressable>
                    </View>
                  )}
                </View>
              ))
            )}
          </>
        ) : (
          <>
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-bold text-text-onLight">
                Paired Sender Devices ({senderDevices.length})
              </Text>
            </View>

            {senderDevices.length === 0 ? (
              <View className="py-12 items-center justify-center bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
                <ScanLine size={40} color="#8A8A9E" />
                <Text className="text-base font-semibold text-text-onLight mt-3">
                  No Sender Devices Paired
                </Text>
                <Text className="text-xs text-text-muted text-center mt-1 px-4 mb-4">
                  Tap below to scan the Sender phone's QR code and pair over local network.
                </Text>
                <PrimaryButton
                  title="Scan Sender QR"
                  onPress={() => router.push('/receiver/qr-scan')}
                  icon={<ScanLine size={18} color="#FFFFFF" />}
                />
              </View>
            ) : (
              <>
                {senderDevices.map((device: PairedDevice, index: number) => (
                  <DeviceCard
                    key={device.id ? `${device.id}-${index}` : `dev-${index}`}
                    id={device.id}
                    name={device.name}
                    ipAddress={device.ipAddress}
                    status={device.status}
                    lastSeen={device.lastSeen}
                    role="sender"
                    onPress={() => setSelectedDeviceForModal(device)}
                    onDisconnect={() => removePairedDevice(device.id)}
                  />
                ))}

                <PrimaryButton
                  title="Scan New Sender QR"
                  onPress={() => router.push('/receiver/qr-scan')}
                  icon={<ScanLine size={20} color="#FFFFFF" />}
                  className="mt-4 mb-8"
                />
              </>
            )}
          </>
        )}
      </ScrollView>

      {/* Device Details Modal */}
      <DeviceDetailsModal
        device={selectedDeviceForModal}
        visible={!!selectedDeviceForModal}
        onClose={() => setSelectedDeviceForModal(null)}
        onDisconnect={(id) => removePairedDevice(id)}
      />
    </View>
  );
}
