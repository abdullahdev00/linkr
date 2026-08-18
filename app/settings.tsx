import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, Switch, TextInput, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { GradientHeader } from '../components/GradientHeader';
import { PrimaryButton } from '../components/PrimaryButton';
import { useAppStore } from '../store/useAppStore';
import { ArrowLeft, Server, Bell, Shield, Trash2, HardDrive, Cpu, CheckCircle2 } from 'lucide-react-native';

export default function SettingsScreen() {
  const router = useRouter();
  const {
    serverPort,
    localIp,
    pairedDevices,
    messages,
    clearAllState,
  } = useAppStore();

  const [portInput, setPortInput] = useState(serverPort.toString());
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isSaved, setIsSaved] = useState(false);

  const handleSavePort = () => {
    const parsedPort = parseInt(portInput, 10);
    if (isNaN(parsedPort) || parsedPort < 1024 || parsedPort > 65535) {
      Alert.alert('Invalid Port', 'Please enter a valid port number between 1024 and 65535.');
      return;
    }
    useAppStore.setState({ serverPort: parsedPort });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleClearData = () => {
    Alert.alert(
      'Reset All Application Data?',
      'This will remove all paired receiver devices, saved SMS relay history, and custom session tokens. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Data',
          style: 'destructive',
          onPress: () => {
            clearAllState();
            Alert.alert('Success', 'Application storage reset cleanly.');
          },
        },
      ]
    );
  };

  return (
    <View className="flex-1 bg-bg-offWhite">
      <GradientHeader
        title="Settings & Preferences"
        subtitle="Network, Notifications & Storage"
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
        {/* Local Network Server Settings */}
        <View className="mb-6">
          <Text className="text-xs font-bold text-text-muted uppercase tracking-wider mb-3 px-1">
            Network Configuration
          </Text>

          <View className="p-4 bg-white rounded-3xl shadow-sm border border-gray-100 gap-4">
            <View className="flex-row items-center gap-3">
              <View className="w-10 h-10 bg-primary-deepPurple/10 rounded-2xl items-center justify-center">
                <Server size={20} color="#4A3FCF" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-text-onLight">Local Transport Port</Text>
                <Text className="text-xs text-text-muted">Default listener port (1024 - 65535)</Text>
              </View>
            </View>

            <View className="flex-row items-center gap-3">
              <TextInput
                value={portInput}
                onChangeText={setPortInput}
                keyboardType="number-pad"
                className="flex-1 px-4 py-2.5 bg-gray-50 rounded-2xl border border-gray-200 text-base font-semibold text-text-onLight"
                placeholder="8080"
              />
              <Pressable
                onPress={handleSavePort}
                className="px-4 py-3 bg-primary-deepPurple rounded-2xl flex-row items-center gap-1.5 active:opacity-90 cursor-pointer shadow-sm"
              >
                {isSaved ? (
                  <>
                    <CheckCircle2 size={16} color="#FFFFFF" />
                    <Text className="text-xs font-bold text-white">Saved</Text>
                  </>
                ) : (
                  <Text className="text-xs font-bold text-white">Save Port</Text>
                )}
              </Pressable>
            </View>

            <View className="p-3 bg-gray-50 rounded-2xl flex-row items-center justify-between border border-gray-100">
              <Text className="text-xs font-medium text-text-muted">Detected Local IP</Text>
              <Text className="text-xs font-bold text-primary-deepPurple">{localIp}</Text>
            </View>
          </View>
        </View>

        {/* Notification Preferences */}
        <View className="mb-6">
          <Text className="text-xs font-bold text-text-muted uppercase tracking-wider mb-3 px-1">
            Notification Alerts
          </Text>

          <View className="p-4 bg-white rounded-3xl shadow-sm border border-gray-100 gap-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-3 flex-1 pr-2">
                <View className="w-10 h-10 bg-primary-lavender/30 rounded-2xl items-center justify-center">
                  <Bell size={20} color="#4A3FCF" />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-bold text-text-onLight">OS Banner Alerts</Text>
                  <Text className="text-xs text-text-muted">Display drop-down notifications when SMS arrives</Text>
                </View>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: '#E5E7EB', true: '#4A3FCF' }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View className="h-px bg-gray-100" />

            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-3 flex-1 pr-2">
                <View className="w-10 h-10 bg-accent-teal/15 rounded-2xl items-center justify-center">
                  <Cpu size={20} color="#00CFC1" />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-bold text-text-onLight">Sound & Vibration</Text>
                  <Text className="text-xs text-text-muted">Play alert sound when OTP code is detected</Text>
                </View>
              </View>
              <Switch
                value={soundEnabled}
                onValueChange={setSoundEnabled}
                trackColor={{ false: '#E5E7EB', true: '#00CFC1' }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </View>

        {/* Application Storage Summary */}
        <View className="mb-6">
          <Text className="text-xs font-bold text-text-muted uppercase tracking-wider mb-3 px-1">
            Storage Summary
          </Text>

          <View className="p-4 bg-white rounded-3xl shadow-sm border border-gray-100 gap-3">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <HardDrive size={18} color="#8A8A9E" />
                <Text className="text-sm font-semibold text-text-onLight">Paired Devices</Text>
              </View>
              <Text className="text-sm font-bold text-primary-deepPurple">
                {pairedDevices.length} Saved
              </Text>
            </View>

            <View className="h-px bg-gray-100" />

            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <Shield size={18} color="#8A8A9E" />
                <Text className="text-sm font-semibold text-text-onLight">Relay Logs</Text>
              </View>
              <Text className="text-sm font-bold text-primary-deepPurple">
                {messages.length} Messages
              </Text>
            </View>
          </View>
        </View>

        {/* Reset Storage Danger Zone */}
        <View className="mb-10">
          <Text className="text-xs font-bold text-rose-600 uppercase tracking-wider mb-3 px-1">
            Danger Zone
          </Text>

          <Pressable
            onPress={handleClearData}
            className="p-4 bg-rose-500/10 border border-rose-500/25 rounded-3xl flex-row items-center justify-between active:bg-rose-500/20 cursor-pointer"
          >
            <View className="flex-row items-center gap-3 flex-1 pr-2">
              <View className="w-10 h-10 bg-rose-500/20 rounded-2xl items-center justify-center">
                <Trash2 size={20} color="#E74C3C" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-rose-900">Reset Application Storage</Text>
                <Text className="text-xs text-rose-700">Clear all paired devices and message logs</Text>
              </View>
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}
