import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Phone,
  PhoneOff,
  Mic,
  MicOff,
  Volume2,
  Timer,
  Navigation,
  CornerUpRight,
  CornerUpLeft,
  ArrowUp,
  Car,
  Zap,
  MessageSquare,
  Headphones,
  Square,
  Plus,
  X,
  Check,
  Radio,
  Layers,
  ShieldCheck,
  EyeOff,
} from 'lucide-react';
import {
  ActivityType,
  AllActivityStates,
  IslandConfig,
  IslandMode,
} from '../types/island';
import { MUSIC_TRACKS, SPRING_CONFIGS, isSamsungS26Series } from '../data/presets';

interface DynamicIslandPillProps {
  primaryActivity: ActivityType | null;
  secondaryActivity: ActivityType | null;
  mode: IslandMode;
  config: IslandConfig;
  activities: AllActivityStates;
  onToggleExpand: () => void;
  onOpenStack: () => void;
  onSwapActivities: () => void;
  onDismissPrimary: () => void;
  onMusicAction: (action: 'toggle' | 'next' | 'prev' | 'seek' | 'cycleOutput', value?: number) => void;
  onTimerAction: (action: 'toggle' | 'addMinute' | 'reset') => void;
  onCallAction: (action: 'accept' | 'decline' | 'mute' | 'speaker' | 'end') => void;
  onNavigationAction: (action: 'end') => void;
  onRideAction: (action: 'message' | 'call') => void;
  onRecordingAction: (action: 'togglePause' | 'stop') => void;
  onMessageReply: (replyText: string) => void;
  onEarbudsAncCycle: () => void;
}

function formatMMSS(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const DynamicIslandPill: React.FC<DynamicIslandPillProps> = ({
  primaryActivity,
  secondaryActivity,
  mode,
  config,
  activities,
  onToggleExpand,
  onOpenStack,
  onSwapActivities,
  onDismissPrimary,
  onMusicAction,
  onTimerAction,
  onCallAction,
  onNavigationAction,
  onRideAction,
  onRecordingAction,
  onMessageReply,
  onEarbudsAncCycle,
}) => {
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});
  const springSpec = SPRING_CONFIGS[config.springPreset];
  const activeTrack = MUSIC_TRACKS[activities.music.trackIndex] ?? MUSIC_TRACKS[0];

  const isS26 = isSamsungS26Series(config.deviceId);
  const isPrivacyHardwareActive =
    isS26 && config.privacyDisplayEnabled && config.privacyDisplayMode !== 'off';
  const isSideAnglePeek = config.privacyViewingAngle >= 25;

  const isContentShielded = (isSensitive: boolean): boolean => {
    if (!isPrivacyHardwareActive) return false;
    if (config.privacyDisplayMode === 'always-shield') {
      return isSideAnglePeek;
    }
    return isSensitive && isSideAnglePeek;
  };

  const isFullScreenStackOpen =
    config.islandEnabled && mode === 'expanded' && primaryActivity === 'stack';
  const isExpanded =
    config.islandEnabled && mode === 'expanded' && primaryActivity !== null && primaryActivity !== 'stack';
  const isCompact =
    config.islandEnabled &&
    ((mode === 'compact' && primaryActivity !== null) || isFullScreenStackOpen);
  const showSplitBubble =
    isCompact &&
    !isFullScreenStackOpen &&
    secondaryActivity !== null &&
    secondaryActivity !== primaryActivity &&
    config.allowSplitBubble;

  const scaleFactor = config.widthScale / 100;
  const idleWidth = 28;
  const idleHeight = 28;

  const getCompactWidth = (): number => {
    if (!primaryActivity) return idleWidth;
    const base =
      primaryActivity === 'charging' || primaryActivity === 'earbuds'
        ? 196
        : primaryActivity === 'stack'
          ? 230
          : primaryActivity === 'message'
            ? 226
            : 214;
    return Math.min(showSplitBubble ? 236 : 278, Math.round(base * scaleFactor));
  };

  const getExpandedHeight = (): number => {
    switch (primaryActivity) {
      case 'stack':
        return 456;
      case 'music':
        return 178;
      case 'message':
        return 174;
      case 'ride':
        return 164;
      case 'call':
        return 148;
      case 'earbuds':
        return 146;
      case 'navigation':
        return 144;
      case 'timer':
        return 134;
      case 'recording':
        return 136;
      case 'charging':
        return 126;
      default:
        return 144;
    }
  };

  const targetWidth = isExpanded
    ? Math.min(338, Math.round(330 * Math.min(1.03, scaleFactor)))
    : isCompact
      ? getCompactWidth()
      : idleWidth;

  const targetHeight = isExpanded ? getExpandedHeight() : isCompact ? 36 : idleHeight;
  const targetRadius = isExpanded ? Math.min(34, config.cornerRadius + 6) : isCompact ? 20 : 14;

  const stackItems = activities.stack.items;
  const activeStackIdx =
    stackItems.length > 0 ? Math.min(activities.stack.activeIndex, stackItems.length - 1) : 0;
  const currentNotif = stackItems[activeStackIdx] ?? null;

  const getRimBoxShadow = (): string => {
    if (config.rimGlow === 'none' || !primaryActivity) {
      return '0 8px 24px -4px rgba(0, 0, 0, 0.45), inset 0 0 0 1px rgba(255, 255, 255, 0.08)';
    }
    let accent = 'rgba(20, 184, 166, 0.45)';
    if (isPrivacyHardwareActive && isSideAnglePeek) {
      accent = 'rgba(56, 189, 248, 0.6)';
    } else if (config.rimGlow === 'amber') {
      accent = 'rgba(245, 158, 11, 0.48)';
    } else if (config.rimGlow === 'emerald') {
      accent = 'rgba(16, 185, 129, 0.48)';
    } else if (config.rimGlow === 'adaptive') {
      switch (primaryActivity) {
        case 'stack':
          accent = currentNotif ? `${currentNotif.accentHex}75` : 'rgba(20, 184, 166, 0.5)';
          break;
        case 'music':
          accent = `${activeTrack.accentHex}75`;
          break;
        case 'timer':
          accent = 'rgba(245, 158, 11, 0.52)';
          break;
        case 'call':
        case 'charging':
          accent = 'rgba(16, 185, 129, 0.52)';
          break;
        case 'recording':
          accent = 'rgba(239, 68, 68, 0.52)';
          break;
        case 'navigation':
        case 'ride':
          accent = 'rgba(56, 189, 248, 0.52)';
          break;
        case 'message':
          accent = 'rgba(34, 197, 94, 0.5)';
          break;
        case 'earbuds':
          accent = 'rgba(148, 163, 184, 0.45)';
          break;
      }
    }
    return `0 10px 28px -4px rgba(0, 0, 0, 0.55), 0 0 0 1px ${accent}`;
  };

  const alignmentClass =
    config.alignment === 'left'
      ? 'justify-start pl-4'
      : config.alignment === 'right'
        ? 'justify-end pr-4'
        : 'justify-center';

  const handlePillClick = () => {
    if (!config.islandEnabled || mode === 'idle' || !primaryActivity) {
      onOpenStack();
      return;
    }
    if (isFullScreenStackOpen) {
      onToggleExpand();
      return;
    }
    if (config.tapToExpand) {
      if (!isExpanded) {
        onOpenStack();
      } else {
        onToggleExpand();
      }
    }
  };

  const handlePillDoubleClick = () => {
    if (!config.islandEnabled || mode === 'idle' || !primaryActivity) {
      onOpenStack();
      return;
    }
    if (isFullScreenStackOpen) {
      onToggleExpand();
      return;
    }
    if (!config.tapToExpand) {
      if (!isExpanded) {
        onOpenStack();
      } else {
        onToggleExpand();
      }
    }
  };

  const renderSecondaryBubbleIcon = (type: ActivityType) => {
    switch (type) {
      case 'stack':
        return (
          <div className="relative flex items-center justify-center">
            <Layers className="w-3.5 h-3.5 text-teal-300" />
            {stackItems.length > 0 && (
              <span className="absolute -top-1.5 -right-2 text-[9px] font-mono font-bold text-white bg-teal-600 rounded-full w-3.5 h-3.5 flex items-center justify-center tabular-nums">
                {stackItems.length}
              </span>
            )}
          </div>
        );
      case 'music':
        return (
          <div className="flex items-end gap-[2px] h-3">
            <span className={`w-[2px] rounded-full bg-amber-400 ${activities.music.isPlaying ? 'animate-eq-1 h-3' : 'h-1.5'}`} />
            <span className={`w-[2px] rounded-full bg-amber-300 ${activities.music.isPlaying ? 'animate-eq-2 h-3' : 'h-2'}`} />
            <span className={`w-[2px] rounded-full bg-amber-400 ${activities.music.isPlaying ? 'animate-eq-3 h-3' : 'h-1'}`} />
          </div>
        );
      case 'timer':
        return <Timer className="w-4 h-4 text-amber-400" />;
      case 'call':
        return <Phone className="w-3.5 h-3.5 text-emerald-400" />;
      case 'navigation':
        return <CornerUpRight className="w-4 h-4 text-sky-400" />;
      case 'ride':
        return <Car className="w-4 h-4 text-sky-300" />;
      case 'recording':
        return <Mic className="w-3.5 h-3.5 text-rose-400" />;
      case 'charging':
        return <Zap className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" />;
      case 'message':
        return <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />;
      case 'earbuds':
        return <Headphones className="w-3.5 h-3.5 text-slate-200" />;
    }
  };

  const renderCompactContent = () => {
    if (!primaryActivity) return null;

    switch (primaryActivity) {
      case 'stack': {
        const shielded = currentNotif ? isContentShielded(currentNotif.sensitive) : false;
        return (
          <div className="flex items-center justify-between w-full h-full px-3 gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              {shielded ? (
                <ShieldCheck className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              ) : (
                <span
                  className="w-4 h-4 rounded-full text-[9px] font-bold text-black flex items-center justify-center shrink-0"
                  style={{ backgroundColor: currentNotif?.accentHex ?? '#14B8A6' }}
                >
                  {currentNotif?.initials[0] ?? 'N'}
                </span>
              )}
              <span className="text-[11px] font-medium text-white truncate max-w-[68px]">
                {shielded ? 'Private' : (currentNotif?.appName ?? 'Stack')}
              </span>
            </div>
            {config.alignment === 'center' && <div className="w-5 shrink-0" />}
            <div className="flex items-center gap-1 text-[11px] font-mono text-teal-300 tabular-nums shrink-0">
              {isFullScreenStackOpen ? (
                <X className="w-3.5 h-3.5 text-white/85" />
              ) : (
                <>
                  <Layers className="w-3 h-3" />
                  <span>{stackItems.length}</span>
                </>
              )}
            </div>
          </div>
        );
      }

      case 'music':
        return (
          <div className="flex items-center justify-between w-full h-full px-2.5 gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div
                className="w-5 h-5 rounded-md overflow-hidden shrink-0"
                style={{ background: activeTrack.fallbackGradient }}
              >
                {!failedCovers[activeTrack.id] && (
                  <img
                    src={activeTrack.coverUrl}
                    alt={activeTrack.title}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedCovers((prev) => ({ ...prev, [activeTrack.id]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              {config.alignment !== 'center' && (
                <span className="text-[11px] font-medium text-white/90 truncate max-w-[74px]">
                  {activeTrack.title}
                </span>
              )}
            </div>
            {config.alignment === 'center' && <div className="w-6 shrink-0" />}
            <div className="flex items-end gap-[2.5px] h-3.5 pr-0.5 shrink-0">
              <span
                className={`w-[2.5px] rounded-full ${activities.music.isPlaying ? 'animate-eq-1 h-3.5' : 'h-1.5 opacity-60'}`}
                style={{ backgroundColor: activeTrack.accentHex }}
              />
              <span
                className={`w-[2.5px] rounded-full ${activities.music.isPlaying ? 'animate-eq-2 h-3.5' : 'h-2 opacity-60'}`}
                style={{ backgroundColor: activeTrack.accentHex }}
              />
              <span
                className={`w-[2.5px] rounded-full ${activities.music.isPlaying ? 'animate-eq-3 h-3.5' : 'h-1.5 opacity-60'}`}
                style={{ backgroundColor: activeTrack.accentHex }}
              />
              <span
                className={`w-[2.5px] rounded-full ${activities.music.isPlaying ? 'animate-eq-4 h-3.5' : 'h-1 opacity-60'}`}
                style={{ backgroundColor: activeTrack.accentHex }}
              />
            </div>
          </div>
        );

      case 'timer':
        return (
          <div className="flex items-center justify-between w-full h-full px-3">
            <div className="flex items-center gap-1.5">
              <Timer className="w-4 h-4 text-amber-400 shrink-0" />
              {config.alignment !== 'center' && (
                <span className="text-[11px] text-white/75 truncate max-w-[66px]">Timer</span>
              )}
            </div>
            {config.alignment === 'center' && <div className="w-6 shrink-0" />}
            <span className="font-mono text-[12px] font-semibold text-amber-400 tabular-nums">
              {formatMMSS(activities.timer.remainingSec)}
            </span>
          </div>
        );

      case 'call':
        return (
          <div className="flex items-center justify-between w-full h-full px-3">
            <div className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="font-mono text-[11px] font-semibold text-emerald-400 tabular-nums">
                {activities.call.status === 'ringing'
                  ? 'Ringing'
                  : formatMMSS(activities.call.elapsedSec)}
              </span>
            </div>
            {config.alignment === 'center' && <div className="w-5 shrink-0" />}
            <div className="flex items-end gap-[2px] h-3 pr-0.5">
              <span className="w-[2px] h-3 rounded-full bg-emerald-400 animate-eq-2" />
              <span className="w-[2px] h-3 rounded-full bg-emerald-300 animate-eq-1" />
              <span className="w-[2px] h-3 rounded-full bg-emerald-400 animate-eq-3" />
            </div>
          </div>
        );

      case 'navigation':
        return (
          <div className="flex items-center justify-between w-full h-full px-3">
            <div className="flex items-center gap-1">
              <CornerUpRight className="w-4 h-4 text-sky-400 shrink-0" />
              <span className="font-mono text-[11px] font-semibold text-white tabular-nums">
                {activities.navigation.distanceMeters}m
              </span>
            </div>
            {config.alignment === 'center' && <div className="w-6 shrink-0" />}
            <span className="text-[11px] font-medium text-sky-300 tabular-nums">
              {activities.navigation.etaMinutes}m
            </span>
          </div>
        );

      case 'ride':
        return (
          <div className="flex items-center justify-between w-full h-full px-3">
            <div className="flex items-center gap-1.5">
              <Car className="w-4 h-4 text-sky-300 shrink-0" />
              {config.alignment !== 'center' && (
                <span className="text-[11px] text-white/80">Uber</span>
              )}
            </div>
            {config.alignment === 'center' && <div className="w-6 shrink-0" />}
            <span className="font-mono text-[11px] font-semibold text-sky-300 tabular-nums">
              {activities.ride.etaMinutes} min
            </span>
          </div>
        );

      case 'recording':
        return (
          <div className="flex items-center justify-between w-full h-full px-3">
            <div className="flex items-center gap-1.5">
              <Mic className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <span className="font-mono text-[11px] font-semibold text-rose-400 tabular-nums">
                {formatMMSS(activities.recording.elapsedSec)}
              </span>
            </div>
            {config.alignment === 'center' && <div className="w-5 shrink-0" />}
            <div className="flex items-end gap-[2px] h-3">
              <span className={`w-[2px] rounded-full bg-rose-400 ${activities.recording.isPaused ? 'h-1' : 'h-3 animate-eq-1'}`} />
              <span className={`w-[2px] rounded-full bg-rose-300 ${activities.recording.isPaused ? 'h-1.5' : 'h-3 animate-eq-3'}`} />
              <span className={`w-[2px] rounded-full bg-rose-400 ${activities.recording.isPaused ? 'h-1' : 'h-3 animate-eq-2'}`} />
            </div>
          </div>
        );

      case 'charging':
        return (
          <div className="flex items-center justify-between w-full h-full px-3">
            <div className="flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400 shrink-0" />
              <span className="text-[11px] font-medium text-white/90">
                {activities.charging.wattage}W
              </span>
            </div>
            {config.alignment === 'center' && <div className="w-6 shrink-0" />}
            <span className="font-mono text-[12px] font-semibold text-emerald-400 tabular-nums">
              {activities.charging.batteryLevel}%
            </span>
          </div>
        );

      case 'message': {
        const shielded = isContentShielded(true);
        return (
          <div className="flex items-center justify-between w-full h-full px-3 gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              {shielded ? (
                <ShieldCheck className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              ) : (
                <MessageSquare className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              )}
              <span className="text-[11px] font-medium text-white truncate max-w-[66px]">
                {shielded ? 'Private' : activities.message.sender.split(' ')[0]}
              </span>
            </div>
            {config.alignment === 'center' && <div className="w-4 shrink-0" />}
            <span className="text-[11px] text-emerald-300/90 font-medium shrink-0">
              {shielded ? 'Shielded' : activities.message.repliedWith ? 'Sent' : 'Reply'}
            </span>
          </div>
        );
      }

      case 'earbuds':
        return (
          <div className="flex items-center justify-between w-full h-full px-3">
            <Headphones className="w-4 h-4 text-slate-200 shrink-0" />
            {config.alignment === 'center' && <div className="w-6 shrink-0" />}
            <span className="font-mono text-[11px] font-semibold text-emerald-400 tabular-nums">
              {activities.earbuds.leftBattery}%
            </span>
          </div>
        );
    }
  };

  const renderExpandedContent = () => {
    if (!primaryActivity) return null;

    switch (primaryActivity) {
      case 'stack':
        return null;

      case 'music': {
        const progressPct = Math.min(
          100,
          Math.max(0, (activities.music.elapsedSec / activeTrack.durationSec) * 100)
        );
        return (
          <div
            className="w-full h-full p-4 flex flex-col justify-between text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-12 h-12 rounded-xl overflow-hidden shrink-0 ring-1 ring-white/10"
                  style={{ background: activeTrack.fallbackGradient }}
                >
                  {!failedCovers[activeTrack.id] && (
                    <img
                      src={activeTrack.coverUrl}
                      alt={activeTrack.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedCovers((prev) => ({ ...prev, [activeTrack.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-white truncate leading-tight">
                    {activeTrack.title}
                  </p>
                  <p className="text-[12px] text-white/60 truncate mt-0.5">
                    {activeTrack.artist}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <div className="flex items-end gap-[2.5px] h-4 mr-1">
                  <span
                    className={`w-[2.5px] rounded-full ${activities.music.isPlaying ? 'animate-eq-1 h-4' : 'h-1.5 opacity-50'}`}
                    style={{ backgroundColor: activeTrack.accentHex }}
                  />
                  <span
                    className={`w-[2.5px] rounded-full ${activities.music.isPlaying ? 'animate-eq-2 h-4' : 'h-2.5 opacity-50'}`}
                    style={{ backgroundColor: activeTrack.accentHex }}
                  />
                  <span
                    className={`w-[2.5px] rounded-full ${activities.music.isPlaying ? 'animate-eq-3 h-4' : 'h-1.5 opacity-50'}`}
                    style={{ backgroundColor: activeTrack.accentHex }}
                  />
                </div>
                <button
                  type="button"
                  onClick={onOpenStack}
                  title="Open Notification Stack"
                  className="h-7 px-2 rounded-full bg-white/10 hover:bg-white/20 text-[10px] font-medium text-white/85 inline-flex items-center gap-1 transition-colors"
                >
                  <Layers className="w-3 h-3 text-teal-300" />
                  <span className="font-mono tabular-nums">{stackItems.length}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleExpand}
                  aria-label="Collapse music player"
                  className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                >
                  <X className="w-3.5 h-3.5 text-white/80" />
                </button>
              </div>
            </div>

            <div className="mt-2">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[10px] text-white/55 tabular-nums w-8">
                  {formatMMSS(activities.music.elapsedSec)}
                </span>
                <div
                  role="slider"
                  aria-label="Track progress"
                  aria-valuemin={0}
                  aria-valuemax={activeTrack.durationSec}
                  aria-valuenow={activities.music.elapsedSec}
                  tabIndex={0}
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                    onMusicAction('seek', Math.round(pct * activeTrack.durationSec));
                  }}
                  className="flex-1 h-1.5 bg-white/15 rounded-full overflow-hidden cursor-pointer"
                >
                  <div
                    className="h-full rounded-full transition-[width] duration-150"
                    style={{ width: `${progressPct}%`, backgroundColor: activeTrack.accentHex }}
                  />
                </div>
                <span className="font-mono text-[10px] text-white/55 tabular-nums w-8 text-right">
                  -{formatMMSS(activeTrack.durationSec - activities.music.elapsedSec)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between mt-2">
              <button
                type="button"
                onClick={() => onMusicAction('cycleOutput')}
                className="flex items-center gap-1.5 text-[11px] font-medium text-white/75 hover:text-white transition-colors px-2 py-1 rounded-lg bg-white/8 hover:bg-white/15 max-w-[126px]"
              >
                <Radio className="w-3 h-3 text-teal-400 shrink-0" />
                <span className="truncate">{activities.music.outputDevice}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onMusicAction('prev')}
                  aria-label="Previous track"
                  className="w-9 h-9 rounded-full hover:bg-white/12 flex items-center justify-center transition-colors"
                >
                  <SkipBack className="w-4 h-4 fill-white text-white" />
                </button>
                <button
                  type="button"
                  onClick={() => onMusicAction('toggle')}
                  aria-label={activities.music.isPlaying ? 'Pause' : 'Play'}
                  className="w-10 h-10 rounded-full bg-white text-black hover:bg-white/90 flex items-center justify-center transition-transform active:scale-95"
                >
                  {activities.music.isPlaying ? (
                    <Pause className="w-4 h-4 fill-black" />
                  ) : (
                    <Play className="w-4 h-4 fill-black ml-0.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onMusicAction('next')}
                  aria-label="Next track"
                  className="w-9 h-9 rounded-full hover:bg-white/12 flex items-center justify-center transition-colors"
                >
                  <SkipForward className="w-4 h-4 fill-white text-white" />
                </button>
              </div>
            </div>
          </div>
        );
      }

      case 'timer':
        return (
          <div
            className="w-full h-full p-4 flex flex-col justify-between text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-amber-500/20 flex items-center justify-center">
                  <Timer className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <p className="text-[11px] text-white/60 leading-none">Timer</p>
                  <p className="text-[13px] font-medium text-white mt-1">{activities.timer.label}</p>
                </div>
              </div>
              <span className="font-mono text-[26px] font-semibold text-amber-400 tabular-nums leading-none">
                {formatMMSS(activities.timer.remainingSec)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 mt-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onTimerAction('toggle')}
                  className="px-3.5 h-9 rounded-full bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-medium flex items-center gap-1.5 transition-colors"
                >
                  {activities.timer.isRunning ? (
                    <>
                      <Pause className="w-3.5 h-3.5" /> Pause
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" /> Resume
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onTimerAction('addMinute')}
                  className="px-3 h-9 rounded-full bg-white/10 hover:bg-white/18 text-white/90 text-xs font-medium flex items-center gap-1 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> 1m
                </button>
              </div>
              <button
                type="button"
                onClick={onDismissPrimary}
                aria-label="Stop timer"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-rose-500/30 text-white/80 hover:text-rose-200 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        );

      case 'call': {
        const shielded = isContentShielded(true);
        return (
          <div
            className="w-full h-full p-4 flex flex-col justify-between text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-sm font-semibold text-emerald-300">
                  {shielded ? <ShieldCheck className="w-5 h-5 text-sky-300" /> : 'MC'}
                </div>
                <div>
                  <p className="text-[14px] font-semibold text-white leading-tight">
                    {shielded ? 'Incoming Call (Hidden)' : activities.call.callerName}
                  </p>
                  <p className="text-[12px] text-emerald-400 mt-0.5 font-mono tabular-nums">
                    {shielded
                      ? 'S26 Privacy Display active'
                      : activities.call.status === 'ringing'
                        ? activities.call.callerSubtitle
                        : `Connected · ${formatMMSS(activities.call.elapsedSec)}`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleExpand}
                aria-label="Collapse call"
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <X className="w-3.5 h-3.5 text-white/80" />
              </button>
            </div>

            {activities.call.status === 'ringing' ? (
              <div className="grid grid-cols-2 gap-2.5 mt-3">
                <button
                  type="button"
                  onClick={() => onCallAction('decline')}
                  className="h-10 rounded-full bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <PhoneOff className="w-3.5 h-3.5" /> Decline
                </button>
                <button
                  type="button"
                  onClick={() => onCallAction('accept')}
                  className="h-10 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" /> Accept
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 mt-3">
                <button
                  type="button"
                  onClick={() => onCallAction('mute')}
                  className={`flex-1 h-10 rounded-full text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                    activities.call.isMuted
                      ? 'bg-white text-black'
                      : 'bg-white/12 text-white hover:bg-white/20'
                  }`}
                >
                  {activities.call.isMuted ? (
                    <MicOff className="w-3.5 h-3.5" />
                  ) : (
                    <Mic className="w-3.5 h-3.5" />
                  )}
                  {activities.call.isMuted ? 'Muted' : 'Mute'}
                </button>
                <button
                  type="button"
                  onClick={() => onCallAction('speaker')}
                  className={`flex-1 h-10 rounded-full text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                    activities.call.isSpeaker
                      ? 'bg-white text-black'
                      : 'bg-white/12 text-white hover:bg-white/20'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Speaker
                </button>
                <button
                  type="button"
                  onClick={() => onCallAction('end')}
                  aria-label="End call"
                  className="w-12 h-10 rounded-full bg-rose-500 hover:bg-rose-600 text-white flex items-center justify-center transition-colors"
                >
                  <PhoneOff className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        );
      }

      case 'navigation': {
        const TurnIcon =
          activities.navigation.maneuver === 'left'
            ? CornerUpLeft
            : activities.navigation.maneuver === 'straight'
              ? ArrowUp
              : CornerUpRight;
        return (
          <div
            className="w-full h-full p-4 flex flex-col justify-between text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-sky-500/20 border border-sky-400/25 flex items-center justify-center">
                  <TurnIcon className="w-6 h-6 text-sky-400" />
                </div>
                <div>
                  <p className="font-mono text-[18px] font-semibold text-white tabular-nums leading-none">
                    {activities.navigation.distanceMeters} m
                  </p>
                  <p className="text-[13px] text-white/80 mt-1">
                    Turn right onto {activities.navigation.streetName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleExpand}
                aria-label="Collapse navigation"
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <X className="w-3.5 h-3.5 text-white/80" />
              </button>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <div className="flex items-center gap-2 text-[12px] text-white/70">
                <Navigation className="w-3.5 h-3.5 text-sky-400" />
                <span>{activities.navigation.destination}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-sky-300 tabular-nums">
                  {activities.navigation.etaMinutes} min
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigationAction('end')}
                className="px-3 py-1 rounded-full bg-rose-500/20 hover:bg-rose-500/35 text-rose-300 text-[11px] font-medium transition-colors"
              >
                End Route
              </button>
            </div>
          </div>
        );
      }

      case 'ride':
        return (
          <div
            className="w-full h-full p-4 flex flex-col justify-between text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[14px] font-semibold text-white leading-tight">
                  {activities.ride.driverName} arriving in {activities.ride.etaMinutes} min
                </p>
                <p className="text-[11px] text-white/60 mt-0.5">
                  {activities.ride.vehicle} · <span className="font-mono text-white/85">{activities.ride.plate}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleExpand}
                aria-label="Collapse ride status"
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <X className="w-3.5 h-3.5 text-white/80" />
              </button>
            </div>

            <div className="my-2">
              <div className="relative h-1.5 bg-white/15 rounded-full">
                <div
                  className="h-full bg-sky-400 rounded-full transition-[width] duration-300"
                  style={{ width: `${activities.ride.progress}%` }}
                />
                <div
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-sky-400 text-slate-950 flex items-center justify-center shadow"
                  style={{ left: `${activities.ride.progress}%` }}
                >
                  <Car className="w-3 h-3" />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              {activities.ride.lastActionNote ? (
                <span className="text-[11px] text-emerald-300 flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> {activities.ride.lastActionNote}
                </span>
              ) : (
                <span className="text-[11px] text-white/55">Pickup at North Entrance</span>
              )}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onRideAction('message')}
                  className="px-2.5 py-1.5 rounded-full bg-white/12 hover:bg-white/20 text-[11px] font-medium text-white transition-colors"
                >
                  Message
                </button>
                <button
                  type="button"
                  onClick={() => onRideAction('call')}
                  className="px-2.5 py-1.5 rounded-full bg-sky-500/25 hover:bg-sky-500/35 text-[11px] font-medium text-sky-200 transition-colors"
                >
                  Call
                </button>
              </div>
            </div>
          </div>
        );

      case 'recording':
        return (
          <div
            className="w-full h-full p-4 flex flex-col justify-between text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-rose-500/20 flex items-center justify-center">
                  <Mic className="w-4 h-4 text-rose-400" />
                </div>
                <div>
                  <p className="text-[13px] font-semibold text-white">{activities.recording.title}</p>
                  <p className="text-[11px] text-rose-400 font-mono tabular-nums">
                    {activities.recording.isPaused ? 'Paused' : 'Recording'} ·{' '}
                    {formatMMSS(activities.recording.elapsedSec)}
                  </p>
                </div>
              </div>
              <div className="flex items-end gap-[3px] h-5">
                {[1, 2, 3, 4, 2, 1].map((idx, i) => (
                  <span
                    key={i}
                    className={`w-[2.5px] rounded-full bg-rose-400 ${
                      activities.recording.isPaused ? 'h-1.5 opacity-45' : `h-5 animate-eq-${idx}`
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => onRecordingAction('togglePause')}
                className="px-3.5 h-8 rounded-full bg-white/12 hover:bg-white/20 text-xs font-medium text-white transition-colors"
              >
                {activities.recording.isPaused ? 'Resume' : 'Pause'}
              </button>
              <button
                type="button"
                onClick={() => onRecordingAction('stop')}
                className="px-3.5 h-8 rounded-full bg-rose-500 hover:bg-rose-600 text-xs font-semibold text-white flex items-center gap-1.5 transition-colors"
              >
                <Square className="w-3 h-3 fill-white" /> Stop &amp; Save
              </button>
            </div>
          </div>
        );

      case 'charging': {
        const radius = 19;
        const circumference = 2 * Math.PI * radius;
        const strokeDashoffset =
          circumference * (1 - activities.charging.batteryLevel / 100);
        return (
          <div
            className="w-full h-full p-4 flex items-center justify-between text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3.5">
              <div className="relative w-12 h-12 flex items-center justify-center">
                <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
                  <circle
                    cx="24"
                    cy="24"
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="4"
                  />
                  <circle
                    cx="24"
                    cy="24"
                    r={radius}
                    fill="none"
                    stroke="#34D399"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>
                <Zap className="w-4 h-4 text-emerald-400 fill-emerald-400 absolute" />
              </div>
              <div>
                <p className="text-[14px] font-semibold text-white">
                  {activities.charging.protocol}
                </p>
                <p className="text-[12px] text-white/60 mt-0.5 tabular-nums">
                  {activities.charging.wattage}W · {activities.charging.minutesToFull}m to full
                </p>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1.5">
              <span className="font-mono text-[22px] font-bold text-emerald-400 tabular-nums leading-none">
                {activities.charging.batteryLevel}%
              </span>
              <button
                type="button"
                onClick={onDismissPrimary}
                className="text-[11px] text-white/55 hover:text-white transition-colors"
              >
                Dismiss
              </button>
            </div>
          </div>
        );
      }

      case 'message': {
        const shielded = isContentShielded(true);
        return (
          <div
            className="w-full h-full p-4 flex flex-col justify-between text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-xs font-semibold text-emerald-300 shrink-0">
                  {shielded ? <ShieldCheck className="w-4 h-4 text-sky-300" /> : 'AP'}
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-white leading-tight truncate">
                    {shielded ? activities.message.appName : activities.message.sender}
                  </p>
                  <p className="text-[11px] text-emerald-400">
                    {shielded
                      ? 'S26 Privacy Display protected'
                      : `${activities.message.appName} · Now`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onDismissPrimary}
                aria-label="Dismiss message"
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0"
              >
                <X className="w-3.5 h-3.5 text-white/80" />
              </button>
            </div>

            {shielded ? (
              <div className="my-1 px-3 py-2 rounded-xl bg-sky-500/12 border border-sky-400/25 flex items-center gap-2">
                <EyeOff className="w-4 h-4 text-sky-300 shrink-0" />
                <p className="text-[11.5px] text-sky-200 leading-snug">
                  Message hidden at {config.privacyViewingAngle}° side angle on Galaxy S26 Series.
                </p>
              </div>
            ) : (
              <p className="text-[12.5px] text-white/85 leading-snug line-clamp-2 my-1">
                {activities.message.preview}
              </p>
            )}

            {shielded ? (
              <p className="text-[11px] text-white/50">Return viewing angle to 0° to reply</p>
            ) : activities.message.repliedWith ? (
              <div className="flex items-center gap-1.5 text-xs text-emerald-300 font-medium py-1">
                <Check className="w-3.5 h-3.5" /> Replied: &ldquo;{activities.message.repliedWith}&rdquo;
              </div>
            ) : (
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {['On my way', 'Sounds good', 'In 5 min'].map((reply) => (
                  <button
                    key={reply}
                    type="button"
                    onClick={() => onMessageReply(reply)}
                    className="px-2.5 py-1.5 rounded-full bg-white/12 hover:bg-emerald-500/30 text-[11px] font-medium text-white whitespace-nowrap shrink-0 transition-colors"
                  >
                    {reply}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      }

      case 'earbuds':
        return (
          <div
            className="w-full h-full p-4 flex flex-col justify-between text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/12 flex items-center justify-center">
                  <Headphones className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-[13.5px] font-semibold text-white">{activities.earbuds.name}</p>
                  <p className="text-[11px] text-white/60 font-mono tabular-nums mt-0.5">
                    L {activities.earbuds.leftBattery}% · R {activities.earbuds.rightBattery}% · Case {activities.earbuds.caseBattery}%
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onDismissPrimary}
                aria-label="Dismiss earbuds popup"
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <X className="w-3.5 h-3.5 text-white/80" />
              </button>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <span className="text-[11px] text-white/65">Noise Control</span>
              <button
                type="button"
                onClick={onEarbudsAncCycle}
                className="px-3 py-1.5 rounded-full bg-teal-500/25 hover:bg-teal-500/35 text-teal-200 text-[11px] font-semibold transition-colors"
              >
                {activities.earbuds.ancMode}
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <div
      className={`absolute left-0 right-0 z-30 flex items-start pointer-events-none ${alignmentClass}`}
      style={{ top: `${config.topMargin}px` }}
    >
      <div
        className="flex items-center gap-2 pointer-events-auto"
        style={{ transform: `translateX(${config.offsetX}px)` }}
      >
        {/* Main Dynamic Island Capsule */}
        <motion.div
          layout
          onClick={handlePillClick}
          onDoubleClick={handlePillDoubleClick}
          role="button"
          tabIndex={0}
          aria-label={
            isExpanded
              ? 'Collapse Dynamic Island'
              : 'Tap Dynamic Island to open Notification Stack'
          }
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handlePillClick();
            }
          }}
          title={
            isExpanded
              ? undefined
              : 'Tap Dynamic Island to open Notification Stack'
          }
          animate={{
            width: targetWidth,
            height: targetHeight,
            borderRadius: targetRadius,
          }}
          transition={{
            type: 'spring',
            stiffness: springSpec.stiffness,
            damping: springSpec.damping,
            mass: springSpec.mass,
          }}
          style={{
            boxShadow: getRimBoxShadow(),
          }}
          className="relative bg-black overflow-hidden select-none cursor-pointer"
        >
          {/* Physical Android Front Camera Lens */}
          {!isExpanded && (
            <div
              className={`pointer-events-none absolute top-1/2 -translate-y-1/2 w-[13px] h-[13px] rounded-full bg-[#0A0E17] ring-1 ring-white/10 flex items-center justify-center z-10 ${
                !isCompact
                  ? 'left-1/2 -translate-x-1/2'
                  : config.alignment === 'center'
                    ? 'left-1/2 -translate-x-1/2'
                    : config.alignment === 'left'
                      ? 'left-2.5 opacity-0'
                      : 'right-2.5 opacity-0'
              }`}
            >
              <div className="w-[5px] h-[5px] rounded-full bg-[#1C2C4E]/80" />
            </div>
          )}

          <AnimatePresence mode="wait" initial={false}>
            {isExpanded ? (
              <motion.div
                key={`exp-${primaryActivity}`}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="w-full h-full"
              >
                {renderExpandedContent()}
              </motion.div>
            ) : isCompact ? (
              <motion.div
                key={`cmp-${primaryActivity}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
                className="w-full h-full"
              >
                {renderCompactContent()}
              </motion.div>
            ) : (
              <motion.div
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full h-full"
              />
            )}
          </AnimatePresence>
        </motion.div>

        {/* Secondary Split Bubble */}
        <AnimatePresence>
          {showSplitBubble && secondaryActivity && (
            <motion.button
              type="button"
              key={`split-${secondaryActivity}`}
              onClick={onSwapActivities}
              title={`Switch to ${secondaryActivity}`}
              aria-label={`Switch primary island to ${secondaryActivity}`}
              initial={{ opacity: 0, scale: 0.4, x: -16 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.4, x: -14 }}
              transition={{
                type: 'spring',
                stiffness: springSpec.stiffness,
                damping: springSpec.damping,
                mass: springSpec.mass,
              }}
              style={{
                boxShadow: getRimBoxShadow(),
              }}
              className="w-9 h-9 rounded-full bg-black flex items-center justify-center shrink-0 hover:scale-105 active:scale-95 transition-transform"
            >
              {renderSecondaryBubbleIcon(secondaryActivity)}
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
