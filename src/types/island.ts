export type ActivityType =
  | 'stack'
  | 'music'
  | 'timer'
  | 'call'
  | 'navigation'
  | 'ride'
  | 'recording'
  | 'charging'
  | 'message'
  | 'earbuds';

export type IslandMode = 'idle' | 'compact' | 'expanded';

export type CutoutAlignment = 'left' | 'center' | 'right';

export type SpringPreset = 'snappy' | 'fluid' | 'bouncy';

export type RimGlow = 'none' | 'adaptive' | 'emerald' | 'amber';

export type WallpaperId = 'mineral' | 'obsidian' | 'sandstone' | 'pure-black';

export type StudioTab = 'simulator' | 'geometry' | 'behavior' | 'export';

export type PrivacyDisplayMode = 'auto-sensitive' | 'always-shield' | 'off';

export interface DevicePreset {
  id: string;
  name: string;
  manufacturer: string;
  series?: string;
  androidVersion: string;
  screenSpec: string;
  supportsPrivacyDisplay: boolean;
  alignment: CutoutAlignment;
  offsetX: number;
  topMargin: number;
  widthScale: number;
  cornerRadius: number;
}

export interface AppRule {
  id: string;
  name: string;
  packageName: string;
  activityType: ActivityType;
  enabled: boolean;
}

export interface IslandConfig {
  islandEnabled: boolean;
  deviceId: string;
  alignment: CutoutAlignment;
  offsetX: number;
  topMargin: number;
  widthScale: number;
  cornerRadius: number;
  springPreset: SpringPreset;
  rimGlow: RimGlow;
  wallpaper: WallpaperId;
  allowSplitBubble: boolean;
  showOnLockScreen: boolean;
  tapToExpand: boolean;
  autoCollapseSeconds: 0 | 3 | 5 | 10;
  soundEffects: boolean;
  privacyDisplayEnabled: boolean;
  privacyDisplayMode: PrivacyDisplayMode;
  privacyViewingAngle: number;
  appRules: AppRule[];
}

export interface NotificationStackItem {
  id: string;
  appName: string;
  packageName: string;
  sender: string;
  initials: string;
  body: string;
  timeAgo: string;
  accentHex: string;
  sensitive: boolean;
  quickReplies: string[];
  repliedWith: string | null;
}

export interface NotificationStackState {
  items: NotificationStackItem[];
  activeIndex: number;
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  coverUrl: string;
  accentHex: string;
  fallbackGradient: string;
}

export interface MusicState {
  trackIndex: number;
  isPlaying: boolean;
  elapsedSec: number;
  outputDevice: 'Pixel Buds Pro 2' | 'Phone Speaker' | 'Car Audio';
}

export interface TimerState {
  label: string;
  totalSec: number;
  remainingSec: number;
  isRunning: boolean;
}

export interface CallState {
  callerName: string;
  callerSubtitle: string;
  status: 'ringing' | 'active';
  elapsedSec: number;
  isMuted: boolean;
  isSpeaker: boolean;
}

export interface NavigationState {
  maneuver: 'right' | 'left' | 'straight';
  streetName: string;
  distanceMeters: number;
  etaMinutes: number;
  destination: string;
}

export interface RideState {
  driverName: string;
  vehicle: string;
  plate: string;
  etaMinutes: number;
  progress: number;
  lastActionNote: string | null;
}

export interface RecordingState {
  title: string;
  elapsedSec: number;
  isPaused: boolean;
}

export interface ChargingState {
  batteryLevel: number;
  wattage: number;
  protocol: string;
  minutesToFull: number;
  isPluggedIn: boolean;
}

export interface MessageState {
  sender: string;
  appName: string;
  preview: string;
  repliedWith: string | null;
}

export interface EarbudsState {
  name: string;
  leftBattery: number;
  rightBattery: number;
  caseBattery: number;
  ancMode: 'ANC On' | 'Transparency' | 'Off';
}

export interface AllActivityStates {
  stack: NotificationStackState;
  music: MusicState;
  timer: TimerState;
  call: CallState;
  navigation: NavigationState;
  ride: RideState;
  recording: RecordingState;
  charging: ChargingState;
  message: MessageState;
  earbuds: EarbudsState;
}
