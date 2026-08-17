# SMS Relay App — Full Project Plan

## 1. Project Overview

Ek single Expo (React Native) app jo dono roles handle kare:
- **Sender Mode** — Android phone (jis me SIM lagi hai) SMS receive kare aur local network par forward kare
- **Receiver Mode** — Android ya iPhone, forwarded SMS/OTP receive kare aur show kare

Pairing QR code se hoti hai, dono devices same local WiFi/hotspot par hote hain, koi internet/Firebase/cloud backend nahi chahiye. Real-time device connection status (Connected/Disconnected) dikhta hai.

---

## 2. Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Framework | **Expo (Dev Build / Bare workflow)** | Single codebase, dono OS |
| Language | TypeScript | Type safety |
| Navigation | `expo-router` | File-based routing, clean structure |
| Local transport | `react-native-tcp-socket` (WebSocket-style local server/client) | No internet needed, LAN only |
| SMS access (Android only) | Custom native module (Kotlin) + Expo Config Plugin | `BroadcastReceiver` for `SMS_RECEIVED_ACTION` |
| QR generate | `react-native-qrcode-svg` | Show pairing code |
| QR scan | `expo-camera` (barcode scanner API) | Scan pairing code |
| Local storage | `expo-sqlite` or `@react-native-async-storage/async-storage` | Save paired devices list, message history |
| Notifications | `expo-notifications` | Local (not push) notifications on new SMS |
| State management | `zustand` (lightweight) | Global state: role, connection status, messages |
| Styling | `nativewind` (Tailwind for RN) or plain `StyleSheet` | Fast, consistent styling matching design system below |
| Build | `eas build` | Cloud builds for iOS (no Mac needed) + Android |
| Icons | `lucide-react-native` | Clean line icons matching banking-app aesthetic |
| Fonts | `Poppins` or `Inter` via `expo-font` / `@expo-google-fonts` | Rounded, modern, matches reference UI |

**Apple Developer Account required** ($99/year) — for iOS signing via EAS Build.

---

## 3. UI/UX Design System (based on reference banking app screenshot)

### 3.1 Color Palette

| Token | Hex | Usage |
|---|---|---|
| `primary.deepPurple` | `#4A3FCF` | Gradient top, primary buttons |
| `primary.violet` | `#6C5CE7` | Gradient mid |
| `primary.lavender` | `#9B8FFF` | Gradient soft accents |
| `background.white` | `#FFFFFF` | Bottom half of screens, cards |
| `background.offWhite` | `#F5F5FA` | Card backgrounds, list items |
| `text.onDark` | `#FFFFFF` | Text on purple gradient |
| `text.onLight` | `#1A1A2E` | Text on white background |
| `text.muted` | `#8A8A9E` | Subtitles, secondary text |
| `accent.success` | `#2ECC71` | Connected status dot |
| `accent.danger` | `#E74C3C` | Disconnected status dot |
| `accent.teal` | `#00CFC1` | Highlight icons (like "Upgrade" icon in reference) |

### 3.2 Gradient Style
- **Top-to-bottom linear gradient:** `#4A3FCF` → `#6C5CE7` → fades into `#FFFFFF` around 45-55% of screen height
- Use `expo-linear-gradient`, angle 180° (top to bottom)
- Gradient covers header + balance/status card area only; rest of screen is white/off-white

### 3.3 Typography
- Font: **Poppins** (SemiBold for headings, Regular for body, Medium for buttons)
- Sizes:
  - Greeting/Header: 22px SemiBold
  - Section titles: 16px Medium
  - Body text: 14px Regular
  - Captions/status: 12px Regular, muted color

### 3.4 Components & Spacing

- **Border radius:** large — 20-24px on cards, full-pill (999px) on buttons/toggle bars
- **Padding:** 16-20px screen margins, 16px inside cards
- **Card style:** white/off-white background, soft shadow (`shadowOpacity: 0.06`, `elevation: 3`), rounded 20px
- **Pill toggle bar** (like "Send Money / Pay Bills" in reference) → reused as **"Send Mode / Receive Mode"** toggle on home screen, with center circular icon button (QR scan icon)
- **Circular action buttons:** 56px diameter, purple fill, centered icon, used for primary actions (Scan QR, Add Device)
- **Status dot:** 8px circle, green (connected) / red (disconnected), next to device name in list
- **Buttons:** pill-shaped, outlined (white border on purple bg) for secondary actions, solid purple for primary

### 3.5 Screens List

1. **Splash/Onboarding** — app logo, gradient bg, "Get Started"
2. **Role Selection** — two large cards: "Send Mode" (this phone has SIM) / "Receive Mode" (this phone gets messages)
3. **Home (Sender)** — gradient header with status ("Server Running" / stopped), pill toggle "Devices / Messages", QR generate button (circular, center), list of connected receiver devices with status dots
4. **Home (Receiver)** — gradient header, "Scan to Connect" QR scan button, list of paired sender devices with status dots, incoming messages feed below
5. **QR Display Screen** (Sender side) — full white/purple card with generated QR code, local IP + token shown below, "Waiting for connection..." animated state
6. **QR Scanner Screen** (Receiver side) — camera view, scan frame overlay, torch toggle
7. **Device List Screen** — card list, each row: device name, IP, status dot, last-seen time, tap to view messages/remove
8. **Messages Screen** — chat-bubble style list of received SMS (sender number, body, timestamp), auto-highlight detected OTP codes
9. **Settings** — server port config, notification toggle, clear history, about

---

## 4. App Architecture & Data Flow

```
[Android SIM Phone - Sender Mode]
   SMS arrives → BroadcastReceiver (native module)
        → stored in local SQLite
        → pushed to all connected sockets (react-native-tcp-socket server)
                ↓ (LAN only, same WiFi/hotspot)
[Receiver Phone - Android or iOS]
   TCP/WebSocket client connected
        → receives JSON message { sender, body, timestamp }
        → stores in local SQLite
        → triggers expo-notifications local alert
        → updates Messages screen UI
```

### Pairing Flow (QR)
1. Sender generates: `{ ip: "192.168.x.x", port: 8080, token: "<random-uuid>" }` → encoded as QR
2. Receiver scans QR → extracts data → opens socket connection to `ip:port` with token in handshake
3. Sender validates token → adds device to connected list → sends ACK
4. Both sides store pairing in local DB → auto-reconnect on app reopen if same network

### Connection Status
- Heartbeat ping every 5s from receiver → sender
- No response in 15s → mark device "Disconnected" (red dot) in UI
- Reconnect attempt every 10s automatically while app open (including dynamic LAN IP lookup if router assigns new IP)

---

## 5. Native Requirements (Android SMS Access)

- Permissions in `AndroidManifest.xml` (via config plugin): `RECEIVE_SMS`, `READ_SMS`, `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_SPECIAL_USE`, `POST_NOTIFICATIONS`, `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`
- Runtime permission request on first launch (Sender Mode only + battery optimization exemption prompt)
- Foreground Service with persistent notification ("SMS Relay running") — required so Android doesn't kill the background server when screen locks
- Config plugin structure:
  ```
  /plugins/withSmsReceiver.js   → injects manifest permissions + receiver + foreground service
  /modules/sms-receiver/        → native Kotlin module, exposes events to JS via NativeEventEmitter
  ```

---

## 6. Folder Structure

```
sms-relay-app/
├── app/                        (expo-router screens)
│   ├── onboarding.tsx
│   ├── role-select.tsx
│   ├── sender/
│   │   ├── home.tsx
│   │   ├── qr-display.tsx
│   │   └── messages.tsx
│   ├── receiver/
│   │   ├── home.tsx
│   │   ├── qr-scan.tsx
│   │   └── messages.tsx
│   └── settings.tsx
├── components/
│   ├── GradientHeader.tsx
│   ├── DeviceCard.tsx
│   ├── StatusDot.tsx
│   ├── PillToggle.tsx
│   ├── MessageBubble.tsx
│   └── PrimaryButton.tsx
├── modules/
│   └── sms-receiver/            (native Kotlin module)
├── plugins/
│   └── withSmsReceiver.js       (Expo config plugin)
├── services/
│   ├── socketServer.ts          (sender: TCP/WS server)
│   ├── socketClient.ts          (receiver: TCP/WS client)
│   ├── db.ts                    (SQLite wrapper)
│   └── otpDetector.ts           (regex to highlight OTP in message body)
├── store/
│   └── useAppStore.ts           (zustand store)
├── theme/
│   ├── colors.ts
│   ├── typography.ts
│   └── spacing.ts
├── app.json
├── eas.json
└── package.json
```

---

## 7. Build & Deployment Steps

1. `npx create-expo-app sms-relay-app --template`
2. Install deps: navigation, tcp-socket, qrcode-svg, camera, sqlite, notifications, zustand, nativewind
3. Write config plugin for SMS receiver → `npx expo prebuild` to generate native Android project
4. Test Android locally via `npx expo run:android` (USB/emulator)
5. Setup `eas.json` build profiles (development, preview, production)
6. `eas build --platform android --profile development` → APK for testing
7. `eas build --platform ios --profile development` → requires Apple Developer account, generates `.ipa`
8. Install iOS build via TestFlight or Ad Hoc (register device UDID first)
9. Iterate: test pairing on same WiFi hotspot between both physical devices

---

## 8. Milestones / Roadmap

| Phase | Deliverable |
|---|---|
| 1 | Expo project setup + design system (theme, components) |
| 2 | Role selection + navigation flow (UI only, no backend) |
| 3 | Android native SMS receiver module + config plugin |
| 4 | Local TCP/WebSocket server (sender) + client (receiver) |
| 5 | QR generate/scan pairing flow |
| 6 | Device list with live connection status |
| 7 | Messages screen + local notifications + OTP highlighting |
| 8 | Polish UI (gradients, animations, empty states) |
| 9 | EAS builds (Android APK + iOS TestFlight) + real device testing |

---

## 9. Known Limitations (documented, not hidden)

- Both devices must be on the **same local network** (WiFi/hotspot) — no remote/internet mode in this version
- iPhone app must stay in foreground or recently backgrounded for reliable real-time delivery — iOS restricts long-running background sockets without push infrastructure
- No cloud backup of messages — everything is local-only by design
