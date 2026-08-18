import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Pressable, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { GradientHeader } from '../../components/GradientHeader';
import { PillToggle } from '../../components/PillToggle';
import { DeviceCard } from '../../components/DeviceCard';
import { StatusDot } from '../../components/StatusDot';
import { PrimaryButton } from '../../components/PrimaryButton';
import { DeviceDetailsModal } from '../../components/DeviceDetailsModal';
import { useAppStore, PairedDevice } from '../../store/useAppStore';
import {
  isNativeSmsAvailable,
  startForegroundService,
  stopForegroundService,
} from '../../modules/sms-receiver';
import { initSmsListener } from '../../services/smsListener';
import { socketServer } from '../../services/socketServer';
import { QrCode, Radio, ArrowLeft, RefreshCw, BellRing, AlertTriangle, Cpu, Send, MessageSquare, Copy, CheckCircle2, Smartphone, Plus, Settings } from 'lucide-react-native';

export default function SenderHomeScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('devices');
  const [isServiceActive, setIsServiceActive] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const nativeAvailable = isNativeSmsAvailable();

  const {
    localIp,
    serverPort,
    serverStatus,
    detectRealIp,
    pairedDevices,
    addPairedDevice,
    messages,
    addMessage,
    removePairedDevice,
    selectedDeviceForModal,
    setSelectedDeviceForModal,
  } = useAppStore();

  useEffect(() => {
    // Detect device real IP on network
    detectRealIp();

    // Start local network socket server
    socketServer.startServer(serverPort);

    // Start native SMS listener on mount
    const cleanup = initSmsListener();
    return () => cleanup();
  }, []);

  const handleToggleServer = () => {
    if (serverStatus === 'running') {
      socketServer.stopServer();
    } else {
      socketServer.startServer(serverPort);
    }
  };

  const handleToggleService = (value: boolean) => {
    setIsServiceActive(value);
    if (value) {
      startForegroundService();
    } else {
      stopForegroundService();
    }
  };

  const handleSimulateSms = () => {
    const mockOtps = ['849201', '491029', '730192', '194820'];
    const randomOtp = mockOtps[Math.floor(Math.random() * mockOtps.length)];
    const mockSenders = ['HBL-Alert', 'Easypaisa', 'JazzCash', 'MeezanBank'];
    const randomSender = mockSenders[Math.floor(Math.random() * mockSenders.length)];

    const smsObj = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      sender: randomSender,
      body: `Your OTP code for Rs. ${Math.floor(Math.random() * 9000 + 1000)} transfer is ${randomOtp}. Valid for 5 mins.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      otpCode: randomOtp,
    };

    addMessage(smsObj);
    socketServer.broadcastSms(smsObj);
  };

  const handleSimulatePairing = () => {
    const newDevice: PairedDevice = {
      id: `rec-${Date.now().toString(36)}`,
      name: 'Paired Receiver Device',
      ipAddress: localIp !== 'Detecting IP...' ? localIp : '192.168.100.120',
      port: 8080,
      status: 'connected',
      lastSeen: 'Just now',
      token: useAppStore.getState().sessionToken,
    };
    addPairedDevice(newDevice);
    socketServer.registerClient(newDevice.id, newDevice.name, newDevice.ipAddress);
  };

  const handleCopyOtp = (id: string, code: string) => {
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <View className="flex-1 bg-bg-offWhite">
      <GradientHeader
        title="Sender Control Center"
        subtitle={`Server IP: ${localIp}:${serverPort}`}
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
            <Pressable
              onPress={handleToggleServer}
              className={`w-10 h-10 rounded-xl items-center justify-center cursor-pointer ${
                serverStatus === 'running' ? 'bg-emerald-500/20' : 'bg-rose-500/20'
              }`}
            >
              <Radio size={20} color={serverStatus === 'running' ? '#2ECC71' : '#E74C3C'} />
            </Pressable>
            <View className="flex-1 pr-2">
              <Text className="text-white text-base font-bold">
                {serverStatus === 'running' ? 'Relay Server Active' : 'Relay Server Stopped'}
              </Text>
              <Text className="text-white/70 text-xs" numberOfLines={1}>
                {serverStatus === 'running'
                  ? 'Listening for incoming SMS over LAN'
                  : 'Tap server icon to start'}
              </Text>
            </View>
          </View>
          <StatusDot
            status={serverStatus === 'running' ? 'connected' : 'disconnected'}
            showLabel
            textColor="text-white"
            badgeBg={serverStatus === 'running' ? 'bg-emerald-500/25' : 'bg-rose-500/25'}
          />
        </View>
      </GradientHeader>

      <View className="px-6 -mt-5 z-10">
        <PillToggle
          options={[
            { key: 'devices', label: 'Paired Devices' },
            { key: 'logs', label: 'Relay History' },
          ]}
          activeKey={activeTab}
          onChange={setActiveTab}
          centerActionIcon={<QrCode size={24} color="#FFFFFF" />}
          onCenterActionPress={() => router.push('/sender/qr-display')}
        />
      </View>

      <ScrollView className="flex-1 px-6 pt-6" showsVerticalScrollIndicator={false}>
        {/* Warning Banner if running in Expo Go (Native SMS Module Unlinked) */}
        {!nativeAvailable && (
          <View className="p-4 bg-amber-500/10 rounded-3xl mb-4 border border-amber-500/30 shadow-sm">
            <View className="flex-row items-center gap-2 mb-1.5">
              <AlertTriangle size={18} color="#D97706" />
              <Text className="text-sm font-bold text-amber-900">
                Running in Expo Go (Simulated Mode)
              </Text>
            </View>
            <Text className="text-xs text-amber-800/90 leading-4 mb-3">
              Native Android SMS Receiver requires a Dev Build. Tap below to simulate incoming bank OTPs over LAN.
            </Text>

            <Pressable
              onPress={handleSimulateSms}
              className="py-3 px-4 bg-amber-500 rounded-2xl flex-row items-center justify-center gap-2 active:opacity-90 shadow-sm cursor-pointer"
            >
              <Send size={16} color="#FFFFFF" />
              <Text className="text-xs font-bold text-white tracking-wide">
                Simulate Incoming SMS & Broadcast
              </Text>
            </Pressable>
          </View>
        )}

        {/* Android Background Service Control Card */}
        <View className="p-4 bg-white rounded-3xl mb-5 shadow-sm border border-gray-100 flex-row items-center justify-between">
          <View className="flex-row items-center gap-3 flex-1 pr-2">
            <View className="w-10 h-10 bg-primary-deepPurple/10 rounded-2xl items-center justify-center">
              <Cpu size={20} color="#4A3FCF" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-bold text-text-onLight">
                Background Service
              </Text>
              <Text className="text-xs text-text-muted">
                {nativeAvailable
                  ? 'Persistent notification keeps server running when screen locks'
                  : 'Native Service unavailable in Expo Go'}
              </Text>
            </View>
          </View>
          <Switch
            value={isServiceActive && nativeAvailable}
            onValueChange={handleToggleService}
            disabled={!nativeAvailable}
            trackColor={{ false: '#E5E7EB', true: '#4A3FCF' }}
            thumbColor="#FFFFFF"
          />
        </View>

        {activeTab === 'devices' ? (
          <>
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-bold text-text-onLight">
                Connected Receivers ({pairedDevices.length})
              </Text>
              <Pressable
                onPress={detectRealIp}
                className="flex-row items-center gap-1 active:opacity-70 cursor-pointer"
              >
                <RefreshCw size={14} color="#4A3FCF" />
                <Text className="text-xs font-semibold text-primary-deepPurple">Refresh IP</Text>
              </Pressable>
            </View>

            {pairedDevices.length === 0 ? (
              <View className="py-10 items-center justify-center bg-white rounded-3xl p-6 border border-gray-100 shadow-sm mb-4">
                <Smartphone size={36} color="#8A8A9E" />
                <Text className="text-base font-semibold text-text-onLight mt-3">
                  No Receiver Devices Paired
                </Text>
                <Text className="text-xs text-text-muted text-center mt-1 px-4 mb-4">
                  Tap below to generate a QR Code for the receiver phone to scan.
                </Text>
                <View className="w-full gap-2.5">
                  <PrimaryButton
                    title="Generate Pairing QR"
                    onPress={() => router.push('/sender/qr-display')}
                    icon={<QrCode size={18} color="#FFFFFF" />}
                  />
                  <Pressable
                    onPress={handleSimulatePairing}
                    className="py-3 px-4 bg-gray-100 rounded-2xl flex-row items-center justify-center gap-2 active:bg-gray-200 cursor-pointer"
                  >
                    <Plus size={16} color="#4A3FCF" />
                    <Text className="text-xs font-bold text-primary-deepPurple">
                      Quick Pair Demo Receiver
                    </Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <>
                {pairedDevices.map((device: PairedDevice, index: number) => (
                  <DeviceCard
                    key={device.id ? `${device.id}-${index}` : `dev-${index}`}
                    id={device.id}
                    name={device.name}
                    ipAddress={device.ipAddress}
                    status={device.status}
                    lastSeen={device.lastSeen}
                    role="receiver"
                    onPress={() => setSelectedDeviceForModal(device)}
                    onDisconnect={() => removePairedDevice(device.id)}
                  />
                ))}

                <View className="gap-2.5 mt-4 mb-8">
                  <PrimaryButton
                    title="Generate New Pairing QR"
                    onPress={() => router.push('/sender/qr-display')}
                    icon={<QrCode size={20} color="#FFFFFF" />}
                  />
                  <Pressable
                    onPress={handleSimulatePairing}
                    className="py-3 px-4 bg-gray-100 rounded-2xl flex-row items-center justify-center gap-2 active:bg-gray-200 cursor-pointer"
                  >
                    <Plus size={16} color="#4A3FCF" />
                    <Text className="text-xs font-bold text-primary-deepPurple">
                      Quick Pair Demo Receiver
                    </Text>
                  </Pressable>
                </View>
              </>
            )}
          </>
        ) : (
          <View className="pb-8">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-bold text-text-onLight">
                Relay History ({messages.length})
              </Text>
            </View>

            {messages.length === 0 ? (
              <View className="py-12 items-center justify-center bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
                <BellRing size={40} color="#8A8A9E" />
                <Text className="text-base font-semibold text-text-onLight mt-3">
                  No Relayed Messages Yet
                </Text>
                <Text className="text-xs text-text-muted text-center mt-1 px-4">
                  Incoming SMS on this SIM device will automatically relay to paired receiver devices over LAN.
                </Text>
              </View>
            ) : (
              <View className="gap-3">
                {messages.map((msg, index: number) => (
                  <View
                    key={msg.id ? `${msg.id}-${index}` : `msg-${index}`}
                    className="p-4 bg-white rounded-3xl shadow-sm border border-gray-100"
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
                ))}
              </View>
            )}
          </View>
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
