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
  startForegroundService,
  stopForegroundService,
  broadcastSmsToNativeServer,
} from '../../modules/sms-receiver';
import { initSmsListener } from '../../services/smsListener';
import { socketServer } from '../../services/socketServer';
import { QrCode, Radio, ArrowLeft, RefreshCw, Cpu, Send, MessageSquare, Copy, CheckCircle2, Smartphone, Settings } from 'lucide-react-native';

export default function SenderHomeScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('devices');
  const [isServiceActive, setIsServiceActive] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const {
    localIp,
    serverPort,
    serverStatus,
    detectRealIp,
    pairedDevices,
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

    // Automatically start Native Background Service & HTTP Server on Port 8080
    startForegroundService();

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

    const now = Date.now();
    const smsObj = {
      id: `msg-${now}-${Math.random().toString(36).substring(2, 7)}`,
      sender: randomSender,
      body: `Your OTP code for Rs. ${Math.floor(Math.random() * 9000 + 1000)} transfer is ${randomOtp}. Valid for 5 mins.`,
      timestamp: new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      otpCode: randomOtp,
    };

    addMessage(smsObj);
    socketServer.broadcastSms(smsObj);
    broadcastSmsToNativeServer(smsObj.id, smsObj.sender, smsObj.body, now, smsObj.otpCode);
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
                Persistent notification keeps server running when screen locks
              </Text>
            </View>
          </View>
          <Switch
            value={isServiceActive}
            onValueChange={handleToggleService}
            trackColor={{ false: '#E5E7EB', true: '#4A3FCF' }}
            thumbColor="#FFFFFF"
          />
        </View>

        {activeTab === 'devices' ? (
          <>
            {(() => {
              const receiverDevices = pairedDevices.filter(
                (d) => d.role === 'receiver' || d.id.startsWith('dev-receiver-') || d.id.startsWith('receiver-')
              );
              return (
                <>
                  <View className="flex-row items-center justify-between mb-4">
                    <Text className="text-lg font-bold text-text-onLight">
                      Connected Receivers ({receiverDevices.length})
                    </Text>
                    <Pressable
                      onPress={detectRealIp}
                      className="flex-row items-center gap-1 active:opacity-70 cursor-pointer"
                    >
                      <RefreshCw size={14} color="#4A3FCF" />
                      <Text className="text-xs font-semibold text-primary-deepPurple">Refresh IP</Text>
                    </Pressable>
                  </View>

                  {receiverDevices.length === 0 ? (
                    <View className="py-10 items-center justify-center bg-white rounded-3xl p-6 border border-gray-100 shadow-sm mb-4">
                      <Smartphone size={36} color="#8A8A9E" />
                      <Text className="text-base font-semibold text-text-onLight mt-3">
                        No Receiver Devices Paired
                      </Text>
                      <Text className="text-xs text-text-muted text-center mt-1 px-4 mb-4">
                        Tap below to generate a QR Code for the receiver phone to scan.
                      </Text>
                      <View className="w-full">
                        <PrimaryButton
                          title="Generate Pairing QR"
                          onPress={() => router.push('/sender/qr-display')}
                          icon={<QrCode size={18} color="#FFFFFF" />}
                        />
                      </View>
                    </View>
                  ) : (
                    <>
                      {receiverDevices.map((device: PairedDevice, index: number) => (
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

                      <View className="mt-4 mb-8">
                        <PrimaryButton
                          title="Generate New Pairing QR"
                          onPress={() => router.push('/sender/qr-display')}
                          icon={<QrCode size={20} color="#FFFFFF" />}
                        />
                      </View>
                    </>
                  )}
                </>
              );
            })()}
          </>
        ) : (
          <View className="mb-8">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-bold text-text-onLight">
                Relayed SMS History ({messages.length})
              </Text>
              <Pressable
                onPress={handleSimulateSms}
                className="py-1.5 px-3 bg-primary-deepPurple/10 rounded-full flex-row items-center gap-1 active:bg-primary-deepPurple/20 cursor-pointer"
              >
                <Send size={12} color="#4A3FCF" />
                <Text className="text-xs font-bold text-primary-deepPurple">Test SMS</Text>
              </Pressable>
            </View>

            {messages.length === 0 ? (
              <View className="py-10 items-center justify-center bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
                <MessageSquare size={36} color="#8A8A9E" />
                <Text className="text-base font-semibold text-text-onLight mt-3">
                  No SMS Relayed Yet
                </Text>
                <Text className="text-xs text-text-muted text-center mt-1 px-4">
                  Incoming bank SMS payloads will appear here and broadcast to connected receivers automatically.
                </Text>
              </View>
            ) : (
              messages.map((msg, index) => (
                <View
                  key={msg.id ? `${msg.id}-${index}` : `msg-${index}`}
                  className="p-4 bg-white rounded-3xl mb-3 border border-gray-100 shadow-sm"
                >
                  <View className="flex-row items-center justify-between mb-1.5">
                    <Text className="text-sm font-bold text-text-onLight">{msg.sender}</Text>
                    <Text className="text-xs font-medium text-text-muted">{msg.timestamp}</Text>
                  </View>

                  <Text className="text-xs text-text-onLight/80 leading-5 mb-2">{msg.body}</Text>

                  {msg.otpCode && (
                    <View className="p-3 bg-emerald-500/10 rounded-2xl flex-row items-center justify-between border border-emerald-500/20 mt-1">
                      <View>
                        <Text className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                          Detected Bank OTP
                        </Text>
                        <Text className="text-lg font-bold text-emerald-600 font-mono tracking-widest">
                          {msg.otpCode}
                        </Text>
                      </View>
                      <Pressable
                        onPress={() => handleCopyOtp(msg.id, msg.otpCode!)}
                        className="p-2 bg-white rounded-xl shadow-xs flex-row items-center gap-1 active:bg-gray-50 cursor-pointer"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <CheckCircle2 size={16} color="#2ECC71" />
                            <Text className="text-xs font-bold text-emerald-600">Copied!</Text>
                          </>
                        ) : (
                          <>
                            <Copy size={16} color="#4A3FCF" />
                            <Text className="text-xs font-bold text-primary-deepPurple">Copy</Text>
                          </>
                        )}
                      </Pressable>
                    </View>
                  )}
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>

      {/* Paired Device Details Modal */}
      {selectedDeviceForModal && (
        <DeviceDetailsModal
          visible={!!selectedDeviceForModal}
          device={selectedDeviceForModal}
          onClose={() => setSelectedDeviceForModal(null)}
          onDisconnect={(id) => removePairedDevice(id)}
        />
      )}
    </View>
  );
}
