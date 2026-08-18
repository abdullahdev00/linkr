import React, { useState, useRef } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { GradientHeader } from '../../components/GradientHeader';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useAppStore } from '../../store/useAppStore';
import { socketClient } from '../../services/socketClient';
import { ArrowLeft, Flashlight, Camera, CheckCircle2, ShieldAlert } from 'lucide-react-native';

export default function ReceiverQrScanScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [isHandshaking, setIsHandshaking] = useState(false);
  const [torch, setTorch] = useState(false);
  const isScannedRef = useRef(false);

  const handleBarcodeScanned = async ({ data }: { data: string }) => {
    // Synchronous ref lock prevents multi-firing camera callbacks
    if (isScannedRef.current) return;
    isScannedRef.current = true;
    setScanned(true);
    setIsHandshaking(true);

    try {
      const parsed = JSON.parse(data);
      if (parsed.ip && parsed.token) {
        // Execute Socket Pairing Handshake
        const success = await socketClient.connect(parsed.ip, parsed.port || 8080, parsed.token);

        if (success) {
          router.replace('/receiver/home');
        } else {
          alert('Handshake failed. Ensure both devices are on the same WiFi network.');
          isScannedRef.current = false;
          setScanned(false);
          setIsHandshaking(false);
        }
      } else {
        alert('Invalid QR Code. Please scan a valid Sender pairing QR code.');
        isScannedRef.current = false;
        setScanned(false);
        setIsHandshaking(false);
      }
    } catch {
      alert('Invalid QR payload format.');
      isScannedRef.current = false;
      setScanned(false);
      setIsHandshaking(false);
    }
  };

  if (!permission) {
    return <View className="flex-1 bg-bg-offWhite" />;
  }

  if (!permission.granted) {
    return (
      <View className="flex-1 bg-bg-offWhite">
        <GradientHeader
          title="Camera Access Required"
          subtitle="Scan Sender QR Code"
          rightAction={
            <Pressable
              onPress={() => router.back()}
              className="p-2.5 bg-white/10 rounded-full cursor-pointer"
            >
              <ArrowLeft size={20} color="#FFFFFF" />
            </Pressable>
          }
        />

        <View className="flex-1 px-6 pt-12 items-center justify-center">
          <View className="w-20 h-20 bg-primary-deepPurple/10 rounded-full items-center justify-center mb-4">
            <Camera size={40} color="#4A3FCF" />
          </View>
          <Text className="text-xl font-bold text-text-onLight mb-2 text-center">
            Allow Camera Access
          </Text>
          <Text className="text-sm text-text-muted text-center leading-5 mb-8 px-4">
            Camera permission is required to scan the pairing QR code from the Sender phone.
          </Text>

          <PrimaryButton
            title="Grant Camera Permission"
            onPress={requestPermission}
            variant="solid"
            className="w-full"
          />
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black">
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        enableTorch={torch}
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
      >
        {/* Overlay Container */}
        <View className="flex-1 justify-between p-6">
          {/* Top Bar */}
          <View className="flex-row items-center justify-between pt-12">
            <Pressable
              onPress={() => router.back()}
              className="w-10 h-10 bg-black/60 rounded-full items-center justify-center backdrop-blur-md cursor-pointer"
            >
              <ArrowLeft size={20} color="#FFFFFF" />
            </Pressable>

            <Text className="text-white text-base font-bold tracking-wide">
              Scan Sender QR Code
            </Text>

            <Pressable
              onPress={() => setTorch(!torch)}
              className={`w-10 h-10 rounded-full items-center justify-center backdrop-blur-md cursor-pointer ${
                torch ? 'bg-amber-400' : 'bg-black/60'
              }`}
            >
              <Flashlight size={20} color={torch ? '#1A1A2E' : '#FFFFFF'} />
            </Pressable>
          </View>

          {/* Scanner Targeting Frame */}
          <View className="items-center justify-center">
            <View className="w-64 h-64 border-2 border-white/80 rounded-3xl relative overflow-hidden items-center justify-center">
              {/* Corner Accents */}
              <View className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-primary-deepPurple rounded-tl-xl" />
              <View className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-primary-deepPurple rounded-tr-xl" />
              <View className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-primary-deepPurple rounded-bl-xl" />
              <View className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-primary-deepPurple rounded-br-xl" />

              {isHandshaking ? (
                <View className="items-center justify-center bg-black/70 absolute inset-0">
                  <ActivityIndicator size="large" color="#FFFFFF" />
                  <Text className="text-white text-xs font-semibold mt-3">
                    Executing Handshake...
                  </Text>
                </View>
              ) : (
                <Text className="text-white/80 text-xs font-semibold text-center bg-black/40 px-3 py-1.5 rounded-full">
                  Align QR Code inside box
                </Text>
              )}
            </View>
          </View>

          {/* Bottom Info Footer */}
          <View className="p-4 bg-black/60 rounded-2xl backdrop-blur-md border border-white/10 mb-6">
            <Text className="text-white text-xs font-medium text-center">
              Scanning will automatically connect to the Sender device on your WiFi network.
            </Text>
          </View>
        </View>
      </CameraView>
    </View>
  );
}
