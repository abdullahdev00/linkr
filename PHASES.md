# SMS Relay App — Project Phases & Execution Roadmap

This document outlines the multi-phase implementation roadmap for the **Linkr SMS Relay** application.

---

## 📊 Phase Progress Summary

| Phase | Description | Deliverables | Status |
|---|---|---|---|
| **Phase 1** | Expo Setup & Design System Foundation | Expo SDK 54, `pnpm`, TypeScript, NativeWind v4, Banking purple tokens, Atomic UI components, Zustand store, Expo Router | **Completed ✅** |
| **Phase 2** | Interactive UI Screens & QR Flow | QR Code generator screen for Sender, Camera QR scanner view for Receiver, Device management modals | **Completed ✅** |
| **Phase 3** | Android Native SMS Receiver Module | Native Kotlin `BroadcastReceiver`, Expo Config Plugin (`withSmsReceiver.js`), foreground service, manifest permissions | **Completed ✅** |
| **Phase 4** | Local Network Transport Engine | Local TCP/WebSocket server (`socketServer.ts`), TCP client (`socketClient.ts`), LAN socket management | **Completed ✅** |
| **Phase 5** | Pairing Flow & Token Validation | Token generation, QR payload structure, handshake verification, local storage persistence | **Completed ✅** |
| **Phase 6** | Heartbeat & Connection Manager | 5s ping/pong heartbeat, automatic disconnection detection, auto-reconnect with dynamic IP fallback | **Completed ✅** |
| **Phase 7** | Live Relaying, Notifications & OTP | Real-time SMS relay, `expo-notifications` alerts, regex-based OTP detection & 1-tap copy | **Completed ✅** |
| **Phase 8** | UI/UX Polish & Error Handling | Animations, error boundaries, empty states, settings screen | **Completed ✅** |
| **Phase 9** | Production EAS Builds | `eas.json` configuration, Android APK build, iOS TestFlight/AdHoc configuration | **Next Up 🎯** |

---

## 🛠️ Detailed Phase Specifications

### Phase 1: Expo Setup & Design System Foundation (`[x] COMPLETED`)
- [x] Initialized Expo SDK 54 with TypeScript strict mode & `pnpm`.
- [x] Configured NativeWind v4 with `cssInterop` for native and third-party components.
- [x] Built core design tokens (`colors.ts`, `typography.ts`, `spacing.ts`) with Deep Purple (`#4A3FCF`), Violet (`#6C5CE7`), and Poppins fonts.
- [x] Created universal atomic UI components (`GradientHeader`, `PillToggle`, `StatusDot`, `PrimaryButton`, `DeviceCard`).
- [x] Created Zustand state store (`useAppStore.ts`) and Expo Router screen skeleton (`index.tsx`, `sender/home.tsx`, `receiver/home.tsx`).
- [x] Passed `npx expo-doctor` (18/18 checks passed) and `pnpm run typecheck` (0 errors).

---

### Phase 2: Interactive UI Screens & QR Flow (`[ ] IN PROGRESS`)
- [ ] Install `react-native-qrcode-svg` and `expo-camera`.
- [ ] Build **QR Display Screen** (`app/sender/qr-display.tsx`) with generated session token, local IP, and "Waiting for receiver..." state.
- [ ] Build **QR Scanner Screen** (`app/receiver/qr-scan.tsx`) with camera permission request, scanning frame, and torch toggle.
- [ ] Create **Device Details Modal** for viewing connected device info, IP, last-seen time, and manual disconnect.

---

### Phase 3: Android Native SMS Receiver Module (`[ ] PENDING`)
- [ ] Create Expo Config Plugin (`plugins/withSmsReceiver.js`) to inject Android permissions:
  - `RECEIVE_SMS`, `READ_SMS`, `FOREGROUND_SERVICE`, `POST_NOTIFICATIONS`, `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`.
- [ ] Implement custom Kotlin native module (`modules/sms-receiver/`) with `BroadcastReceiver` for `SMS_RECEIVED_ACTION`.
- [ ] Implement Foreground Service with ongoing notification ("SMS Relay running") to prevent Android OS from killing the process when screen locks.
- [ ] Expose native SMS events to JavaScript via `NativeEventEmitter`.

---

### Phase 4: Local Network Transport Engine (`[ ] PENDING`)
- [ ] Implement `services/socketServer.ts` on Sender phone (local TCP / WebSocket server).
- [ ] Implement `services/socketClient.ts` on Receiver phone (TCP / WebSocket client).
- [ ] Define JSON payload schema: `{ type: 'sms' | 'ping' | 'ack', sender, body, timestamp, token }`.

---

### Phase 5: QR Pairing & Token Handshake (`[ ] PENDING`)
- [ ] Sender QR payload: `{ ip: "192.168.x.x", port: 8080, token: "<uuid>" }`.
- [ ] Receiver scans QR → extracts payload → opens socket handshake.
- [ ] Sender validates token → acknowledges connection → saves device in local storage.

---

### Phase 6: Heartbeat & Connection Manager (`[ ] PENDING`)
- [ ] Implement 5-second heartbeat ping from receiver → sender.
- [ ] Disconnect trigger if no response in 15 seconds.
- [ ] Auto-reconnect loop every 10 seconds with LAN broadcast IP fallback.

---

### Phase 7: Live SMS Relaying, Notifications & OTP Detection (`[ ] PENDING`)
- [ ] Wire native SMS arrival → socket broadcast → receiver feed update.
- [ ] Integrate `expo-notifications` for instant local banner alerts on new SMS arrival.
- [ ] Implement `services/otpDetector.ts` regex engine to highlight 4-8 digit OTP codes with 1-tap copy button.

---

### Phase 8: UI/UX Polish & Error Handling (`[ ] PENDING`)
- [ ] Add smooth transitions (`react-native-reanimated`).
- [ ] Implement Error Boundaries and empty states.
- [ ] Create Settings screen (port config, notification toggles, clear storage).

---

### Phase 9: Production EAS Builds (`[ ] PENDING`)
- [ ] Configure `eas.json` for development and production profiles.
- [ ] Build Android APK via `eas build -p android`.
- [ ] Build iOS IPA via `eas build -p ios` (requires Apple Developer account).
