import React, { useEffect, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import {
  Wifi,
  Signal,
  BatteryCharging,
  Battery,
  Lock,
  Unlock,
  Music2,
  Phone,
  Timer,
  Navigation,
  Car,
  Layers,
  Mic,
  Headphones,
  Fingerprint,
  Search,
  ShieldCheck,
  Eye,
  EyeOff,
  Power,
} from 'lucide-react';
import {
  ActivityType,
  AllActivityStates,
  IslandConfig,
  IslandMode,
} from '../types/island';
import { DEVICE_PRESETS, WALLPAPER_OPTIONS, isSamsungS26Series } from '../data/presets';
import { DynamicIslandPill } from './DynamicIslandPill';
import { NotificationStackDrawer } from './NotificationStackDrawer';

interface AndroidPhoneStageProps {
  primaryActivity: ActivityType | null;
  secondaryActivity: ActivityType | null;
  mode: IslandMode;
  config: IslandConfig;
  activities: AllActivityStates;
  isLockScreen: boolean;
  onSelectDevice: (deviceId: string) => void;
  onUpdateViewingAngle: (angle: number) => void;
  onToggleS26Privacy: () => void;
  onToggleIslandPower: () => void;
  onOpenStack: () => void;
  onToggleLockScreen: () => void;
  onSetMode: (mode: IslandMode) => void;
  onLaunchActivity: (activity: ActivityType, expandImmediately?: boolean) => void;
  onToggleExpand: () => void;
  onSwapActivities: () => void;
  onDismissPrimary: () => void;
  onStackReply: (itemId: string, replyText: string) => void;
  onStackDismissItem: (itemId: string) => void;
  onStackClearAll: () => void;
  onMusicAction: (action: 'toggle' | 'next' | 'prev' | 'seek' | 'cycleOutput', value?: number) => void;
  onTimerAction: (action: 'toggle' | 'addMinute' | 'reset') => void;
  onCallAction: (action: 'accept' | 'decline' | 'mute' | 'speaker' | 'end') => void;
  onNavigationAction: (action: 'end') => void;
  onRideAction: (action: 'message' | 'call') => void;
  onRecordingAction: (action: 'togglePause' | 'stop') => void;
  onMessageReply: (replyText: string) => void;
  onEarbudsAncCycle: () => void;
}

const HOME_APPS: {
  id: ActivityType;
  label: string;
  bg: string;
  iconColor: string;
  expandOnTap?: boolean;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'stack', label: 'Alerts', bg: 'bg-[#0F766E]', iconColor: 'text-white', expandOnTap: true, Icon: Layers },
  { id: 'music', label: 'Spotify', bg: 'bg-[#1DB954]', iconColor: 'text-white', Icon: Music2 },
  { id: 'call', label: 'Phone', bg: 'bg-[#059669]', iconColor: 'text-white', Icon: Phone },
  { id: 'timer', label: 'Clock', bg: 'bg-[#D97706]', iconColor: 'text-white', Icon: Timer },
  { id: 'navigation', label: 'Maps', bg: 'bg-[#0284C7]', iconColor: 'text-white', Icon: Navigation },
  { id: 'ride', label: 'Uber', bg: 'bg-[#18181B]', iconColor: 'text-white', Icon: Car },
  { id: 'recording', label: 'Recorder', bg: 'bg-[#DC2626]', iconColor: 'text-white', Icon: Mic },
  { id: 'earbuds', label: 'Buds', bg: 'bg-[#334155]', iconColor: 'text-white', Icon: Headphones },
];

export const AndroidPhoneStage: React.FC<AndroidPhoneStageProps> = ({
  primaryActivity,
  secondaryActivity,
  mode,
  config,
  activities,
  isLockScreen,
  onSelectDevice,
  onUpdateViewingAngle,
  onToggleS26Privacy,
  onToggleIslandPower,
  onOpenStack,
  onToggleLockScreen,
  onSetMode,
  onLaunchActivity,
  onToggleExpand,
  onSwapActivities,
  onDismissPrimary,
  onStackReply,
  onStackDismissItem,
  onStackClearAll,
  onMusicAction,
  onTimerAction,
  onCallAction,
  onNavigationAction,
  onRideAction,
  onRecordingAction,
  onMessageReply,
  onEarbudsAncCycle,
}) => {
  const [clock, setClock] = useState(() => new Date());
  const [wallpaperFailed, setWallpaperFailed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const id = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const device = DEVICE_PRESETS.find((d) => d.id === config.deviceId) ?? DEVICE_PRESETS[0];
  const wallpaper =
    WALLPAPER_OPTIONS.find((w) => w.id === config.wallpaper) ?? WALLPAPER_OPTIONS[0];

  const isS26 = isSamsungS26Series(config.deviceId);
  const privacyOpticalActive =
    isS26 &&
    config.privacyDisplayEnabled &&
    config.privacyDisplayMode !== 'off' &&
    config.privacyViewingAngle >= 25;

  // Optical darkening intensity for Samsung S26 Privacy Display (0 to 0.72)
  const louverOpacity = privacyOpticalActive
    ? Math.min(0.72, ((config.privacyViewingAngle - 20) / 45) * 0.72)
    : 0;

  const timeString = clock.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).replace(/\s?(AM|PM)$/i, '');
  const fullDateString = clock.toLocaleDateString([], {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
  const dateString = clock.toLocaleDateString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const isFullScreenStackOpen =
    config.islandEnabled && primaryActivity === 'stack' && mode === 'expanded';

  const isContentShielded = (isSensitive: boolean): boolean => {
    if (!isS26 || !config.privacyDisplayEnabled || config.privacyDisplayMode === 'off') {
      return false;
    }
    const isSideAnglePeek = config.privacyViewingAngle >= 25;
    if (config.privacyDisplayMode === 'always-shield') {
      return isSideAnglePeek;
    }
    return isSensitive && isSideAnglePeek;
  };

  const showIslandOnCurrentScreen = !isLockScreen || config.showOnLockScreen;
  const statusTextColor =
    isFullScreenStackOpen || wallpaper.isDark ? 'text-white/95' : 'text-slate-900/85';

  return (
    <div className="flex flex-col items-center">
      {/* Device Switcher & Lock Toggle Bar */}
      <div className="w-full max-w-[388px] flex items-center justify-between gap-3 mb-3 px-1">
        <div className="flex items-center gap-2 min-w-0">
          <label htmlFor="stage-device-select" className="sr-only">
            Select Android device
          </label>
          <select
            id="stage-device-select"
            value={config.deviceId}
            onChange={(e) => onSelectDevice(e.target.value)}
            className="text-xs font-semibold text-slate-900 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer"
          >
            {DEVICE_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.name}
                {preset.supportsPrivacyDisplay ? ' (Privacy Display)' : ''}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={onToggleLockScreen}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-teal-700 transition-colors whitespace-nowrap shrink-0"
        >
          {isLockScreen ? (
            <>
              <Unlock className="w-3.5 h-3.5" /> Unlock
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5" /> Lock Screen
            </>
          )}
        </button>
      </div>

      {/* Flagship Android Titanium Hardware Frame */}
      <div
        className={`relative w-full max-w-[376px] aspect-[9/19.2] p-[10px] bg-gradient-to-b from-[#2A2D34] via-[#17191E] to-[#23262D] shadow-[0_24px_60px_-15px_rgba(15,23,42,0.34),inset_0_1px_1px_rgba(255,255,255,0.22)] transition-transform duration-300 ${
          device.id.includes('ultra') ? 'rounded-[36px]' : 'rounded-[46px]'
        }`}
        style={{
          transform:
            isS26 && config.privacyViewingAngle > 0
              ? `perspective(1100px) rotateY(${Math.min(26, config.privacyViewingAngle * 0.42)}deg)`
              : undefined,
        }}
      >
        {/* Hardware Side Buttons */}
        <div className="hidden sm:block absolute -right-[3px] top-28 w-[3px] h-16 rounded-r bg-[#353942]" />
        <div className="hidden sm:block absolute -right-[3px] top-48 w-[3px] h-10 rounded-r bg-[#353942]" />

        {/* Inner OLED Screen */}
        <div
          className={`relative w-full h-full overflow-hidden flex flex-col justify-between ${
            device.id.includes('ultra') ? 'rounded-[27px]' : 'rounded-[36px]'
          }`}
          style={{ background: wallpaper.cssBackground }}
        >
          {/* Wallpaper Image with Fallback */}
          {wallpaper.imageUrl && !wallpaperFailed[wallpaper.id] && (
            <img
              src={wallpaper.imageUrl}
              alt={`${wallpaper.name} wallpaper`}
              referrerPolicy="no-referrer"
              onError={() =>
                setWallpaperFailed((prev) => ({ ...prev, [wallpaper.id]: true }))
              }
              className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
            />
          )}

          {/* Subtle legibility scrim */}
          <div
            className={`absolute inset-0 pointer-events-none ${
              wallpaper.isDark
                ? 'bg-gradient-to-b from-black/35 via-transparent to-black/45'
                : 'bg-gradient-to-b from-white/25 via-transparent to-slate-900/15'
            }`}
          />

          {/* Samsung S26 Series Hardware Privacy Display Optical Louver Layer */}
          {privacyOpticalActive && (
            <div
              className="pointer-events-none absolute inset-0 z-[28] transition-opacity duration-200"
              style={{
                opacity: louverOpacity,
                backgroundImage:
                  'repeating-linear-gradient(90deg, rgba(2,6,14,0.92) 0px, rgba(2,6,14,0.92) 2px, rgba(6,12,24,0.58) 2px, rgba(6,12,24,0.58) 4px)',
              }}
            />
          )}

          {/* Android Status Bar */}
          <div
            className={`relative z-30 flex items-center justify-between px-6 pt-[15px] text-[11px] font-semibold tracking-tight ${statusTextColor}`}
          >
            <span className="font-mono tabular-nums">
              {config.alignment === 'left' && mode !== 'idle' ? '' : timeString}
            </span>
            <div className="flex items-center gap-1.5">
              {config.alignment === 'right' && mode !== 'idle' ? null : (
                <>
                  {isS26 && config.privacyDisplayEnabled && config.privacyDisplayMode !== 'off' && (
                    <ShieldCheck className="w-3.5 h-3.5 text-sky-500" />
                  )}
                  <Signal className="w-3.5 h-3.5" />
                  <Wifi className="w-3.5 h-3.5" />
                  <span className="inline-flex items-center gap-0.5 font-mono text-[10.5px] tabular-nums">
                    {activities.charging.isPluggedIn && primaryActivity === 'charging' ? (
                      <BatteryCharging className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <Battery className="w-4 h-4" />
                    )}
                    {activities.charging.batteryLevel}%
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Live Dynamic Island Overlay */}
          {showIslandOnCurrentScreen ? (
            <DynamicIslandPill
              primaryActivity={primaryActivity}
              secondaryActivity={secondaryActivity}
              mode={mode}
              config={config}
              activities={activities}
              onToggleExpand={onToggleExpand}
              onOpenStack={onOpenStack}
              onSwapActivities={onSwapActivities}
              onDismissPrimary={onDismissPrimary}
              onMusicAction={onMusicAction}
              onTimerAction={onTimerAction}
              onCallAction={onCallAction}
              onNavigationAction={onNavigationAction}
              onRideAction={onRideAction}
              onRecordingAction={onRecordingAction}
              onMessageReply={onMessageReply}
              onEarbudsAncCycle={onEarbudsAncCycle}
            />
          ) : (
            <div
              className={`absolute z-30 w-7 h-7 rounded-full bg-black flex items-center justify-center ${
                config.alignment === 'left'
                  ? 'left-4'
                  : config.alignment === 'right'
                    ? 'right-4'
                    : 'left-1/2 -translate-x-1/2'
              }`}
              style={{ top: `${config.topMargin}px` }}
            >
              <div className="w-3 h-3 rounded-full bg-[#0F172A] ring-1 ring-white/10" />
            </div>
          )}

          {/* Full-Screen Background-Blurred Clock + Notification Stack Overlay */}
          <AnimatePresence>
            {isFullScreenStackOpen && (
              <NotificationStackDrawer
                items={activities.stack.items}
                config={config}
                timeString={timeString}
                dateString={fullDateString}
                isDarkWallpaper={wallpaper.isDark}
                isContentShielded={isContentShielded}
                onCollapse={onToggleExpand}
                onDismissItem={onStackDismissItem}
                onReplyItem={onStackReply}
                onClearAllStack={onStackClearAll}
                onToggleS26Privacy={onToggleS26Privacy}
              />
            )}
          </AnimatePresence>

          {/* Screen Body: Lock Screen vs Home Screen */}
          {isLockScreen ? (
            <div className="relative z-10 flex-1 flex flex-col items-center justify-between pt-20 pb-8 px-6 text-center">
              <div className={wallpaper.isDark ? 'text-white' : 'text-slate-900'}>
                <p className="text-xs font-medium opacity-80">{dateString}</p>
                <p className="font-display text-[68px] font-bold tracking-tight leading-none mt-1 tabular-nums">
                  {timeString}
                </p>
                {!config.showOnLockScreen && (
                  <p className="text-[11px] mt-4 opacity-70">
                    Dynamic Island hidden on lock screen
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={onToggleLockScreen}
                aria-label="Unlock Android screen"
                className={`w-14 h-14 rounded-full flex items-center justify-center backdrop-blur-md border transition-transform active:scale-95 ${
                  wallpaper.isDark
                    ? 'bg-white/12 border-white/20 text-white hover:bg-white/20'
                    : 'bg-slate-900/10 border-slate-900/15 text-slate-900 hover:bg-slate-900/15'
                }`}
              >
                <Fingerprint className="w-7 h-7" />
              </button>
            </div>
          ) : (
            <div className="relative z-10 flex-1 flex flex-col justify-between pt-16 pb-4 px-5">
              {/* Material You At-a-Glance Widget */}
              <div
                className={`mt-6 px-1 ${
                  wallpaper.isDark ? 'text-white' : 'text-slate-900'
                }`}
              >
                <p className="text-[13px] font-medium opacity-80">{dateString}</p>
                <p className="font-display text-[36px] font-bold tracking-tight leading-tight tabular-nums">
                  {timeString}
                </p>
                <p className="text-[11.5px] opacity-70 mt-0.5">
                  {isS26 && config.privacyDisplayEnabled && config.privacyDisplayMode !== 'off'
                    ? 'S26 Privacy Display Armed · 19° Clear'
                    : 'San Francisco · 19° Clear'}
                </p>
              </div>

              {/* Interactive App Launcher Grid */}
              <div className="space-y-4">
                <div className="grid grid-cols-4 gap-y-3.5 gap-x-2">
                  {HOME_APPS.map(({ id, label, bg, iconColor, expandOnTap, Icon }) => {
                    const isActive = primaryActivity === id || secondaryActivity === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onLaunchActivity(id, Boolean(expandOnTap))}
                        className="group flex flex-col items-center gap-1.5 focus-visible:outline-none"
                      >
                        <div
                          className={`relative w-12 h-12 rounded-[16px] ${bg} ${iconColor} flex items-center justify-center shadow-md transition-transform group-hover:scale-105 group-active:scale-95 ${
                            isActive ? 'ring-2 ring-white ring-offset-2 ring-offset-black/25' : ''
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                          {id === 'stack' && activities.stack.items.length > 0 && (
                            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white font-mono text-[10px] font-bold flex items-center justify-center tabular-nums shadow">
                              {activities.stack.items.length}
                            </span>
                          )}
                        </div>
                        <span
                          className={`text-[10.5px] font-medium truncate max-w-full ${
                            wallpaper.isDark ? 'text-white/90' : 'text-slate-900/85'
                          }`}
                        >
                          {label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Android Search Dock */}
                <div
                  className={`h-11 rounded-full px-4 flex items-center justify-between backdrop-blur-md border ${
                    wallpaper.isDark
                      ? 'bg-white/12 border-white/15 text-white/80'
                      : 'bg-white/75 border-white/70 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5 text-xs font-medium">
                    <Search className="w-4 h-4 opacity-70" />
                    <span>Tap Alerts or swipe the island</span>
                  </div>
                  <Mic className="w-3.5 h-3.5 opacity-60" />
                </div>

                {/* Android Gesture Bar */}
                <div className="flex justify-center pt-1">
                  <div
                    className={`w-28 h-1 rounded-full ${
                      wallpaper.isDark ? 'bg-white/60' : 'bg-slate-900/40'
                    }`}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Hardware Preview Mode Bar */}
      <div className="w-full max-w-[376px] mt-4 space-y-2.5">
        {/* Dynamic Island Power Switch (Turning ON opens the swipeable Notification Stack) */}
        <div className="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-900">Dynamic Island</p>
            <p className="text-[11px] text-slate-500 truncate">
              {config.islandEnabled ? 'Active · Swipe left/right in Stack' : 'Off · Turn on to open Stack'}
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleIslandPower}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              config.islandEnabled
                ? 'bg-teal-700 text-white hover:bg-teal-800'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            {config.islandEnabled ? 'On' : 'Turn On'}
          </button>
        </div>

        <div className="flex items-center p-1 bg-slate-200/75 rounded-xl">
          {(['idle', 'compact', 'expanded'] as IslandMode[]).map((item) => {
            const active = config.islandEnabled ? mode === item : item === 'idle';
            return (
              <button
                key={item}
                type="button"
                onClick={() => onSetMode(item)}
                className={`flex-1 py-2 px-3 text-xs font-medium rounded-lg capitalize transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>

        {/* Exclusive Samsung S26 Series Viewing Angle Quick Tester */}
        {isS26 && (
          <div className="bg-white border border-slate-200 rounded-xl p-3">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                {privacyOpticalActive ? (
                  <EyeOff className="w-3.5 h-3.5 text-sky-600" />
                ) : (
                  <Eye className="w-3.5 h-3.5 text-teal-700" />
                )}
                S26 Privacy Viewing Angle
              </span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {config.privacyViewingAngle}°
                <span className="text-slate-400 font-sans font-normal ml-1">
                  {config.privacyViewingAngle >= 25 ? '· Side Peek' : '· Straight'}
                </span>
              </span>
            </div>
            <input
              aria-label="Samsung S26 viewing angle simulation"
              type="range"
              min={0}
              max={60}
              value={config.privacyViewingAngle}
              onChange={(e) => onUpdateViewingAngle(Number(e.target.value))}
              className="w-full calibration-slider"
            />
          </div>
        )}
      </div>

      <p className="text-xs text-slate-500 mt-2 text-center">
        {primaryActivity === 'stack' && mode === 'expanded'
          ? 'Swipe any notification card left for Delete · Reply · Clear, or right for Open'
          : config.tapToExpand
            ? 'Tap on the Dynamic Island to open the Notification Stack'
            : 'Double-tap on the Dynamic Island to open the Notification Stack'}
      </p>
    </div>
  );
};
