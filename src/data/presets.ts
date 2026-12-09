import {
  AllActivityStates,
  DevicePreset,
  IslandConfig,
  MusicTrack,
  NotificationStackItem,
  SpringPreset,
  WallpaperId,
} from '../types/island';

export const DEVICE_PRESETS: DevicePreset[] = [
  {
    id: 'galaxy-s26-ultra',
    name: 'Galaxy S26 Ultra',
    manufacturer: 'Samsung',
    series: 'Galaxy S26 Series',
    androidVersion: 'One UI 8 · Android 16',
    screenSpec: '6.9" Privacy OLED · 120Hz',
    supportsPrivacyDisplay: true,
    alignment: 'center',
    offsetX: 0,
    topMargin: 10,
    widthScale: 102,
    cornerRadius: 22,
  },
  {
    id: 'galaxy-s26-plus',
    name: 'Galaxy S26+',
    manufacturer: 'Samsung',
    series: 'Galaxy S26 Series',
    androidVersion: 'One UI 8 · Android 16',
    screenSpec: '6.7" Privacy OLED · 120Hz',
    supportsPrivacyDisplay: true,
    alignment: 'center',
    offsetX: 0,
    topMargin: 11,
    widthScale: 100,
    cornerRadius: 24,
  },
  {
    id: 'pixel-9-pro',
    name: 'Pixel 9 Pro',
    manufacturer: 'Google',
    androidVersion: 'Android 15',
    screenSpec: '6.3" LTPO OLED · 120Hz',
    supportsPrivacyDisplay: false,
    alignment: 'center',
    offsetX: 0,
    topMargin: 12,
    widthScale: 100,
    cornerRadius: 24,
  },
  {
    id: 'galaxy-s25-ultra',
    name: 'Galaxy S25 Ultra',
    manufacturer: 'Samsung',
    androidVersion: 'One UI 7 · Android 15',
    screenSpec: '6.9" Dynamic AMOLED · 120Hz',
    supportsPrivacyDisplay: false,
    alignment: 'center',
    offsetX: 0,
    topMargin: 10,
    widthScale: 102,
    cornerRadius: 22,
  },
  {
    id: 'oneplus-13',
    name: 'OnePlus 13',
    manufacturer: 'OnePlus',
    androidVersion: 'OxygenOS 15',
    screenSpec: '6.82" ProXDR · 120Hz',
    supportsPrivacyDisplay: false,
    alignment: 'center',
    offsetX: 0,
    topMargin: 13,
    widthScale: 98,
    cornerRadius: 26,
  },
  {
    id: 'motorola-edge',
    name: 'Edge 50 Ultra',
    manufacturer: 'Motorola',
    androidVersion: 'Hello UI · Android 15',
    screenSpec: '6.7" pOLED · Left Cutout',
    supportsPrivacyDisplay: false,
    alignment: 'left',
    offsetX: 0,
    topMargin: 12,
    widthScale: 96,
    cornerRadius: 24,
  },
];

export const INITIAL_NOTIFICATION_STACK: NotificationStackItem[] = [
  {
    id: 'notif-whatsapp',
    appName: 'WhatsApp',
    packageName: 'com.whatsapp',
    sender: 'Arjun Patel',
    initials: 'AP',
    body: 'Landing at Gate B14 now, want to grab coffee by the north exit?',
    timeAgo: 'Now',
    accentHex: '#22C55E',
    sensitive: true,
    quickReplies: ['On my way', 'See you there', 'In 5 min'],
    repliedWith: null,
  },
  {
    id: 'notif-bank',
    appName: 'Chase Mobile',
    packageName: 'com.chase.sig.android',
    sender: 'Security OTP',
    initials: 'CH',
    body: 'Verification code 492-817 for $184.00 card purchase. Do not share.',
    timeAgo: '1m',
    accentHex: '#38BDF8',
    sensitive: true,
    quickReplies: ['Copy OTP', 'Approve'],
    repliedWith: null,
  },
  {
    id: 'notif-gmail',
    appName: 'Gmail',
    packageName: 'com.google.android.gm',
    sender: 'Elena Rostova',
    initials: 'ER',
    body: 'Q4 Hardware Prototype Deck — updated thermal benchmarks attached.',
    timeAgo: '3m',
    accentHex: '#EF4444',
    sensitive: true,
    quickReplies: ['Got it', 'Reviewing now'],
    repliedWith: null,
  },
  {
    id: 'notif-slack',
    appName: 'Slack',
    packageName: 'com.Slack',
    sender: '#android-ui · Priya',
    initials: 'PR',
    body: 'Pushed the spring physics patch for One UI 8 cutout alignment.',
    timeAgo: '6m',
    accentHex: '#F59E0B',
    sensitive: false,
    quickReplies: ['Testing now', 'Looks great'],
    repliedWith: null,
  },
  {
    id: 'notif-instagram',
    appName: 'Instagram',
    packageName: 'com.instagram.android',
    sender: 'Nadia Verma',
    initials: 'NV',
    body: 'Mentioned you in a story: "Morning matcha run in Shibuya"',
    timeAgo: '11m',
    accentHex: '#EC4899',
    sensitive: false,
    quickReplies: ['Love this', 'Save'],
    repliedWith: null,
  },
  {
    id: 'notif-calendar',
    appName: 'Calendar',
    packageName: 'com.google.android.calendar',
    sender: 'Design Sync',
    initials: 'CS',
    body: 'Starts in 10 min · Studio Room 4B & Google Meet link ready.',
    timeAgo: '14m',
    accentHex: '#14B8A6',
    sensitive: false,
    quickReplies: ['Join early', 'Running 5m late'],
    repliedWith: null,
  },
];

export const EXTRA_TEST_NOTIFICATIONS: Omit<NotificationStackItem, 'id' | 'repliedWith'>[] = [
  {
    appName: 'Telegram',
    packageName: 'org.telegram.messenger',
    sender: 'Karan Mehta',
    initials: 'KM',
    body: 'Just sent the APK build for S26 Ultra Privacy Display testing.',
    timeAgo: 'Just now',
    accentHex: '#0EA5E9',
    sensitive: true,
    quickReplies: ['Installing now', 'Thanks!'],
  },
  {
    appName: 'Google Wallet',
    packageName: 'com.google.android.apps.walletnfcrel',
    sender: 'Tap to Pay',
    initials: 'GW',
    body: '$6.75 at Blue Bottle Coffee · Visa ending in 4892.',
    timeAgo: 'Just now',
    accentHex: '#10B981',
    sensitive: true,
    quickReplies: ['Receipt saved'],
  },
  {
    appName: 'YouTube',
    packageName: 'com.google.android.youtube',
    sender: 'MKBHD',
    initials: 'YT',
    body: 'Uploaded: Galaxy S26 Ultra Privacy Display — How Does It Work?',
    timeAgo: 'Just now',
    accentHex: '#EF4444',
    sensitive: false,
    quickReplies: ['Watch later'],
  },
];

export const MUSIC_TRACKS: MusicTrack[] = [
  {
    id: 'solstice',
    title: 'Amber Horizon',
    artist: 'Kiasmos & Rival',
    album: 'Solstice Sessions',
    durationSec: 238,
    coverUrl: '/src/assets/images/album_solstice_1796813021883.jpg',
    accentHex: '#E89B54',
    fallbackGradient: 'linear-gradient(135deg, #27374D 0%, #D98245 100%)',
  },
  {
    id: 'nocturne',
    title: 'Concrete Sunbeam',
    artist: 'Nils Frahm Trio',
    album: 'Brutalist Nocturne',
    durationSec: 284,
    coverUrl: '/src/assets/images/album_nocturne_1796813021961.jpg',
    accentHex: '#D99B4E',
    fallbackGradient: 'linear-gradient(135deg, #26231F 0%, #C6863E 100%)',
  },
  {
    id: 'kinetic',
    title: 'Refracted Morning',
    artist: 'Four Tet',
    album: 'Prism Linen',
    durationSec: 212,
    coverUrl: '/src/assets/images/album_kinetic_1796813022548.jpg',
    accentHex: '#38BDF8',
    fallbackGradient: 'linear-gradient(135deg, #1E3A5F 0%, #4ADE80 100%)',
  },
];

export interface WallpaperOption {
  id: WallpaperId;
  name: string;
  subtitle: string;
  imageUrl?: string;
  cssBackground: string;
  isDark: boolean;
}

export const WALLPAPER_OPTIONS: WallpaperOption[] = [
  {
    id: 'mineral',
    name: 'Mineral Glass',
    subtitle: 'Light frosted ribbons',
    imageUrl: '/src/assets/images/wallpaper_mineral_1796813018969.jpg',
    cssBackground: 'linear-gradient(160deg, #E2EAEB 0%, #B8CBD0 50%, #8CA7B2 100%)',
    isDark: false,
  },
  {
    id: 'obsidian',
    name: 'Basalt Obsidian',
    subtitle: 'OLED sculpted ridges',
    imageUrl: '/src/assets/images/wallpaper_obsidian_1796813019058.jpg',
    cssBackground: 'linear-gradient(160deg, #090C0B 0%, #15221D 55%, #0B0F0E 100%)',
    isDark: true,
  },
  {
    id: 'sandstone',
    name: 'Warm Travertine',
    subtitle: 'Soft daylight tone',
    cssBackground:
      'radial-gradient(circle at 22% 18%, #F4E9DA 0%, #E7D4BC 38%, #CFAF8E 78%, #B28E6E 100%)',
    isDark: false,
  },
  {
    id: 'pure-black',
    name: 'Pure OLED',
    subtitle: 'True zero-pixel dark',
    cssBackground: '#050608',
    isDark: true,
  },
];

export const SPRING_CONFIGS: Record<
  SpringPreset,
  {
    label: string;
    description: string;
    stiffness: number;
    damping: number;
    mass: number;
    composeDampingRatio: string;
    composeStiffness: string;
  }
> = {
  snappy: {
    label: 'Snappy',
    description: 'Crisp Material 3 settle',
    stiffness: 520,
    damping: 36,
    mass: 0.85,
    composeDampingRatio: 'Spring.DampingRatioNoBouncy',
    composeStiffness: '520f',
  },
  fluid: {
    label: 'Fluid',
    description: 'Balanced organic glide',
    stiffness: 380,
    damping: 29,
    mass: 0.9,
    composeDampingRatio: '0.78f',
    composeStiffness: '380f',
  },
  bouncy: {
    label: 'Bouncy',
    description: 'Playful elastic overshoot',
    stiffness: 420,
    damping: 21,
    mass: 0.95,
    composeDampingRatio: 'Spring.DampingRatioMediumBouncy',
    composeStiffness: '420f',
  },
};

export const DEFAULT_CONFIG: IslandConfig = {
  islandEnabled: true,
  deviceId: 'galaxy-s26-ultra',
  alignment: 'center',
  offsetX: 0,
  topMargin: 10,
  widthScale: 102,
  cornerRadius: 22,
  springPreset: 'fluid',
  rimGlow: 'adaptive',
  wallpaper: 'mineral',
  allowSplitBubble: true,
  showOnLockScreen: true,
  tapToExpand: true,
  autoCollapseSeconds: 0,
  soundEffects: true,
  privacyDisplayEnabled: true,
  privacyDisplayMode: 'auto-sensitive',
  privacyViewingAngle: 0,
  appRules: [
    {
      id: 'stack',
      name: 'Notification Stack',
      packageName: 'com.notchflow.stack.aggregator',
      activityType: 'stack',
      enabled: true,
    },
    {
      id: 'spotify',
      name: 'Spotify & Media',
      packageName: 'com.spotify.music',
      activityType: 'music',
      enabled: true,
    },
    {
      id: 'dialer',
      name: 'Phone Calls',
      packageName: 'com.google.android.dialer',
      activityType: 'call',
      enabled: true,
    },
    {
      id: 'clock',
      name: 'Clock & Timers',
      packageName: 'com.google.android.deskclock',
      activityType: 'timer',
      enabled: true,
    },
    {
      id: 'maps',
      name: 'Google Maps',
      packageName: 'com.google.android.apps.maps',
      activityType: 'navigation',
      enabled: true,
    },
    {
      id: 'uber',
      name: 'Uber Rides',
      packageName: 'com.ubercab',
      activityType: 'ride',
      enabled: true,
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp Messages',
      packageName: 'com.whatsapp',
      activityType: 'message',
      enabled: true,
    },
    {
      id: 'recorder',
      name: 'Voice Recorder',
      packageName: 'com.google.android.apps.recorder',
      activityType: 'recording',
      enabled: true,
    },
    {
      id: 'systemui',
      name: 'Charging & Bluetooth',
      packageName: 'com.android.systemui',
      activityType: 'charging',
      enabled: true,
    },
  ],
};

export const INITIAL_ACTIVITY_STATES: AllActivityStates = {
  stack: {
    items: INITIAL_NOTIFICATION_STACK,
    activeIndex: 0,
  },
  music: {
    trackIndex: 0,
    isPlaying: true,
    elapsedSec: 68,
    outputDevice: 'Pixel Buds Pro 2',
  },
  timer: {
    label: 'Pour-Over Coffee',
    totalSec: 240,
    remainingSec: 164,
    isRunning: true,
  },
  call: {
    callerName: 'Maya Chen',
    callerSubtitle: 'Mobile · HD Voice',
    status: 'ringing',
    elapsedSec: 0,
    isMuted: false,
    isSpeaker: false,
  },
  navigation: {
    maneuver: 'right',
    streetName: 'Market St',
    distanceMeters: 240,
    etaMinutes: 8,
    destination: 'Ferry Building',
  },
  ride: {
    driverName: 'Daniel K.',
    vehicle: 'Silver Hyundai Ioniq 5',
    plate: '8KTR419',
    etaMinutes: 3,
    progress: 64,
    lastActionNote: null,
  },
  recording: {
    title: 'Design Critique Note',
    elapsedSec: 42,
    isPaused: false,
  },
  charging: {
    batteryLevel: 84,
    wattage: 45,
    protocol: 'PPS Super Fast',
    minutesToFull: 16,
    isPluggedIn: true,
  },
  message: {
    sender: 'Arjun Patel',
    appName: 'WhatsApp',
    preview: 'Landing at Gate B14 now, grab coffee by the exit?',
    repliedWith: null,
  },
  earbuds: {
    name: 'Pixel Buds Pro 2',
    leftBattery: 94,
    rightBattery: 91,
    caseBattery: 78,
    ancMode: 'ANC On',
  },
};

export function isSamsungS26Series(deviceId: string): boolean {
  const device = DEVICE_PRESETS.find((d) => d.id === deviceId);
  return Boolean(device?.supportsPrivacyDisplay);
}

export function generateAndroidKotlinCode(config: IslandConfig): string {
  const spring = SPRING_CONFIGS[config.springPreset];
  const device = DEVICE_PRESETS.find((d) => d.id === config.deviceId) ?? DEVICE_PRESETS[0];
  const enabledPackages = config.appRules
    .filter((r) => r.enabled)
    .map((r) => `        "${r.packageName}"`)
    .join(',\n');

  const gravityExpr =
    config.alignment === 'left'
      ? 'Gravity.TOP or Gravity.START'
      : config.alignment === 'right'
        ? 'Gravity.TOP or Gravity.END'
        : 'Gravity.TOP or Gravity.CENTER_HORIZONTAL';

  const compactWidthDp = Math.round(216 * (config.widthScale / 100));
  const expandedWidthDp = Math.round(332 * (config.widthScale / 100));

  const s26PrivacyBlock = device.supportsPrivacyDisplay
    ? `
/**
 * Samsung Galaxy S26 Series Exclusive — Hardware Privacy Display Controller
 * Activates OLED directional optical louvers when sensitive notifications open in the Dynamic Island.
 */
object S26PrivacyDisplayGuard {
    const val ENABLED = ${config.privacyDisplayEnabled}
    const val MODE = "${config.privacyDisplayMode}"
    private val S26_SERIES_MODELS = setOf("SM-S948", "SM-S946", "SM-S941")

    fun isS26PrivacyHardwareSupported(): Boolean {
        val model = Build.MODEL.uppercase()
        return Build.MANUFACTURER.equals("samsung", ignoreCase = true) &&
            S26_SERIES_MODELS.any { model.startsWith(it) }
    }

    fun shouldShieldNotification(packageName: String): Boolean {
        if (!ENABLED || !isS26PrivacyHardwareSupported()) return false
        if (MODE == "always-shield") return true
        return packageName in setOf(
            "com.whatsapp",
            "com.chase.sig.android",
            "com.google.android.gm",
            "org.telegram.messenger"
        )
    }
}
`
    : '';

  return `package com.notchflow.android.overlay

import android.app.Service
import android.content.Intent
import android.graphics.PixelFormat
import android.os.Build
import android.os.IBinder
import android.view.Gravity
import android.view.WindowManager
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.ComposeView
import androidx.compose.ui.unit.dp

/**
 * Generated by NotchFlow Studio for ${device.name} (${device.androidVersion})
 * Cutout alignment: ${config.alignment.toUpperCase()} | Offset X: ${config.offsetX}dp | Top Margin: ${config.topMargin}dp
 */
object NotchFlowCalibration {
    const val DEVICE_PROFILE = "${device.id}"
    const val OFFSET_X_DP = ${config.offsetX}
    const val TOP_MARGIN_DP = ${config.topMargin}
    const val COMPACT_WIDTH_DP = ${compactWidthDp}
    const val EXPANDED_WIDTH_DP = ${expandedWidthDp}
    const val CORNER_RADIUS_DP = ${config.cornerRadius}
    const val ALLOW_SPLIT_BUBBLE = ${config.allowSplitBubble}
    const val SHOW_ON_LOCK_SCREEN = ${config.showOnLockScreen}
    const val AUTO_COLLAPSE_MS = ${config.autoCollapseSeconds * 1000}L

    val ALLOWED_PACKAGES = setOf(
${enabledPackages || '        // No packages enabled'}
    )
}
${s26PrivacyBlock}
class DynamicIslandOverlayService : Service() {
    private lateinit var windowManager: WindowManager
    private var overlayView: ComposeView? = null

    override fun onCreate() {
        super.onCreate()
        windowManager = getSystemService(WINDOW_SERVICE) as WindowManager

        val overlayFlag = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }

        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            overlayFlag,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or
                WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = ${gravityExpr}
            x = NotchFlowCalibration.OFFSET_X_DP
            y = NotchFlowCalibration.TOP_MARGIN_DP
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
            }
        }

        overlayView = ComposeView(this).apply {
            setContent {
                DynamicIslandStackCapsule(notificationCount = 6)
            }
        }
        windowManager.addView(overlayView, params)
    }

    override fun onDestroy() {
        overlayView?.let { windowManager.removeView(it) }
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null
}

@Composable
fun DynamicIslandStackCapsule(notificationCount: Int) {
    var expanded by remember { mutableStateOf(false) }
    val pagerState = rememberPagerState(pageCount = { notificationCount })

    val width by animateDpAsState(
        targetValue = if (expanded) NotchFlowCalibration.EXPANDED_WIDTH_DP.dp
                      else NotchFlowCalibration.COMPACT_WIDTH_DP.dp,
        animationSpec = spring(
            dampingRatio = ${spring.composeDampingRatio},
            stiffness = ${spring.composeStiffness}
        ),
        label = "islandWidth"
    )

    val height by animateDpAsState(
        targetValue = if (expanded) 186.dp else 36.dp,
        animationSpec = spring(
            dampingRatio = ${spring.composeDampingRatio},
            stiffness = ${spring.composeStiffness}
        ),
        label = "islandHeight"
    )

    Box(
        modifier = Modifier
            .width(width)
            .height(height)
            .clip(RoundedCornerShape(NotchFlowCalibration.CORNER_RADIUS_DP.dp))
            .background(Color.Black)
            .clickable { expanded = !expanded },
        contentAlignment = Alignment.Center
    ) {
        if (expanded) {
            HorizontalPager(state = pagerState) { page ->
                // Swipe left/right across stacked Android notifications
            }
        }
    }
}`;
}

export const ANDROID_MANIFEST_SNIPPET = `<!-- AndroidManifest.xml required permissions & services -->
<uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE_SPECIAL_USE" />
<uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
<!-- Samsung Galaxy S26 Series Privacy Display hardware louver permission -->
<uses-permission android:name="com.samsung.android.permission.PRIVACY_DISPLAY_CONTROL" />

<service
    android:name=".overlay.DynamicIslandOverlayService"
    android:exported="false"
    android:foregroundServiceType="specialUse" />

<service
    android:name=".notifications.IslandNotificationListener"
    android:label="@string/notchflow_listener"
    android:permission="android.permission.BIND_NOTIFICATION_LISTENER_SERVICE"
    android:exported="true">
    <intent-filter>
        <action android:name="android.service.notification.NotificationListenerService" />
    </intent-filter>
</service>`;

export const GITHUB_APK_WORKFLOW_YML = `name: Build NotchFlow Android APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build-apk:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Set up JDK 21
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '21'

      - name: Install dependencies and build web app
        run: |
          npm install
          npm run build

      - name: Package Android project with Capacitor
        run: |
          npm install --no-save @capacitor/core @capacitor/cli @capacitor/android
          if [ ! -f capacitor.config.json ] && [ ! -f capacitor.config.ts ]; then
            npx cap init "NotchFlow" "com.notchflow.android" --web-dir dist
          fi
          if [ ! -d android ]; then
            npx cap add android
          fi
          npx cap sync android

      - name: Build Android Debug APK
        working-directory: android
        run: |
          chmod +x gradlew
          ./gradlew assembleDebug

      - name: Upload NotchFlow Android APK artifact
        uses: actions/upload-artifact@v4
        with:
          name: NotchFlow-Android-APK
          path: android/app/build/outputs/apk/debug/app-debug.apk
          retention-days: 30`;

