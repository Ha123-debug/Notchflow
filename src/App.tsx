import { useCallback, useEffect, useRef, useState } from 'react';
import { Sliders, Layers, Settings2, Code2 } from 'lucide-react';
import {
  ActivityType,
  AllActivityStates,
  IslandConfig,
  IslandMode,
  StudioTab,
} from './types/island';
import {
  DEFAULT_CONFIG,
  DEVICE_PRESETS,
  EXTRA_TEST_NOTIFICATIONS,
  INITIAL_ACTIVITY_STATES,
  INITIAL_NOTIFICATION_STACK,
  MUSIC_TRACKS,
} from './data/presets';
import { AndroidPhoneStage } from './components/AndroidPhoneStage';
import { StudioControls } from './components/StudioControls';
import { playTactileSound } from './utils/sound';

const STORAGE_KEY = 'notchflow_android_config_v2';

function loadSavedConfig(): IslandConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw) as Partial<IslandConfig>;
    const hasStackRule =
      Array.isArray(parsed.appRules) && parsed.appRules.some((r) => r.id === 'stack');
    return {
      ...DEFAULT_CONFIG,
      ...parsed,
      appRules:
        Array.isArray(parsed.appRules) && parsed.appRules.length > 0
          ? hasStackRule
            ? parsed.appRules
            : [DEFAULT_CONFIG.appRules[0], ...parsed.appRules]
          : DEFAULT_CONFIG.appRules,
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

const NAV_ITEMS: { id: StudioTab; label: string; mobileLabel: string; Icon: typeof Layers }[] = [
  { id: 'simulator', label: 'Simulator', mobileLabel: 'Simulate', Icon: Layers },
  { id: 'geometry', label: 'Geometry', mobileLabel: 'Geometry', Icon: Sliders },
  { id: 'behavior', label: 'Behavior', mobileLabel: 'Behavior', Icon: Settings2 },
  { id: 'export', label: 'Android Export', mobileLabel: 'Export', Icon: Code2 },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<StudioTab>('simulator');
  const [config, setConfig] = useState<IslandConfig>(loadSavedConfig);
  const [primaryActivity, setPrimaryActivity] = useState<ActivityType | null>('stack');
  const [secondaryActivity, setSecondaryActivity] = useState<ActivityType | null>('music');
  const [mode, setMode] = useState<IslandMode>('compact');
  const [isLockScreen, setIsLockScreen] = useState(false);
  const [activities, setActivities] = useState<AllActivityStates>(INITIAL_ACTIVITY_STATES);

  const autoCollapseRef = useRef<number | null>(null);
  const extraNotifCursorRef = useRef<number>(0);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota errors
    }
  }, [config]);

  // Real-time ticking loop for active Android Live Activities
  useEffect(() => {
    const interval = window.setInterval(() => {
      setActivities((prev) => {
        const next = { ...prev };

        if (prev.music.isPlaying) {
          const track = MUSIC_TRACKS[prev.music.trackIndex] ?? MUSIC_TRACKS[0];
          if (prev.music.elapsedSec + 1 >= track.durationSec) {
            next.music = {
              ...prev.music,
              trackIndex: (prev.music.trackIndex + 1) % MUSIC_TRACKS.length,
              elapsedSec: 0,
            };
          } else {
            next.music = { ...prev.music, elapsedSec: prev.music.elapsedSec + 1 };
          }
        }

        if (prev.timer.isRunning) {
          const nextRemaining =
            prev.timer.remainingSec > 1 ? prev.timer.remainingSec - 1 : prev.timer.totalSec;
          next.timer = { ...prev.timer, remainingSec: nextRemaining };
        }

        if (prev.call.status === 'active') {
          next.call = { ...prev.call, elapsedSec: prev.call.elapsedSec + 1 };
        }

        if (
          !prev.recording.isPaused &&
          (primaryActivity === 'recording' || secondaryActivity === 'recording')
        ) {
          next.recording = { ...prev.recording, elapsedSec: prev.recording.elapsedSec + 1 };
        }

        if (primaryActivity === 'navigation' || secondaryActivity === 'navigation') {
          const nextDist =
            prev.navigation.distanceMeters > 20 ? prev.navigation.distanceMeters - 10 : 320;
          const nextManeuver =
            nextDist === 320
              ? prev.navigation.maneuver === 'right'
                ? 'left'
                : prev.navigation.maneuver === 'left'
                  ? 'straight'
                  : 'right'
              : prev.navigation.maneuver;
          const streets = ['Market St', 'Embarcadero', 'Mission St'];
          const streetIdx = (streets.indexOf(prev.navigation.streetName) + 1) % streets.length;
          next.navigation = {
            ...prev.navigation,
            distanceMeters: nextDist,
            maneuver: nextManeuver,
            streetName: nextDist === 320 ? streets[streetIdx] : prev.navigation.streetName,
          };
        }

        if (primaryActivity === 'ride' || secondaryActivity === 'ride') {
          const nextProg = prev.ride.progress >= 94 ? 32 : prev.ride.progress + 2;
          const nextEta = nextProg > 80 ? 1 : nextProg > 55 ? 2 : 4;
          next.ride = { ...prev.ride, progress: nextProg, etaMinutes: nextEta };
        }

        return next;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [primaryActivity, secondaryActivity]);

  useEffect(() => {
    if (autoCollapseRef.current) {
      window.clearTimeout(autoCollapseRef.current);
      autoCollapseRef.current = null;
    }
    if (mode === 'expanded' && config.autoCollapseSeconds > 0) {
      autoCollapseRef.current = window.setTimeout(() => {
        setMode('compact');
      }, config.autoCollapseSeconds * 1000);
    }
    return () => {
      if (autoCollapseRef.current) {
        window.clearTimeout(autoCollapseRef.current);
      }
    };
  }, [mode, config.autoCollapseSeconds, primaryActivity]);

  const handleUpdateConfig = useCallback((partial: Partial<IslandConfig>) => {
    setConfig((prev) => ({ ...prev, ...partial }));
  }, []);

  const handleSelectDevice = useCallback((deviceId: string) => {
    const preset = DEVICE_PRESETS.find((d) => d.id === deviceId);
    if (!preset) return;
    setConfig((prev) => ({
      ...prev,
      deviceId: preset.id,
      alignment: preset.alignment,
      offsetX: preset.offsetX,
      topMargin: preset.topMargin,
      widthScale: preset.widthScale,
      cornerRadius: preset.cornerRadius,
      // Reset viewing angle when leaving S26 Series
      privacyViewingAngle: preset.supportsPrivacyDisplay ? prev.privacyViewingAngle : 0,
    }));
  }, []);

  const handleToggleAppRule = useCallback((ruleId: string) => {
    setConfig((prev) => ({
      ...prev,
      appRules: prev.appRules.map((rule) =>
        rule.id === ruleId ? { ...rule, enabled: !rule.enabled } : rule
      ),
    }));
  }, []);

  const handleResetConfig = useCallback(() => {
    setConfig(DEFAULT_CONFIG);
  }, []);

  const handleToggleS26Privacy = useCallback(() => {
    playTactileSound('expand', config.soundEffects);
    setConfig((prev) => ({
      ...prev,
      privacyDisplayEnabled: !prev.privacyDisplayEnabled,
    }));
  }, [config.soundEffects]);

  const handleOpenStack = useCallback(() => {
    setConfig((prev) => (prev.islandEnabled ? prev : { ...prev, islandEnabled: true }));
    setActivities((prev) =>
      prev.stack.items.length === 0
        ? { ...prev, stack: { items: INITIAL_NOTIFICATION_STACK, activeIndex: 0 } }
        : prev
    );
    setPrimaryActivity((currPrimary) => {
      if (currPrimary && currPrimary !== 'stack') {
        setSecondaryActivity(currPrimary);
      }
      return 'stack';
    });
    setMode('expanded');
    playTactileSound('expand', config.soundEffects);
  }, [config.soundEffects]);

  const handleToggleIslandPower = useCallback(() => {
    setConfig((prev) => {
      const nextEnabled = !prev.islandEnabled;
      if (nextEnabled) {
        setActivities((actPrev) =>
          actPrev.stack.items.length === 0
            ? { ...actPrev, stack: { items: INITIAL_NOTIFICATION_STACK, activeIndex: 0 } }
            : actPrev
        );
        setPrimaryActivity('stack');
        setMode('expanded');
        playTactileSound('chime', prev.soundEffects);
      } else {
        setMode('idle');
        playTactileSound('collapse', prev.soundEffects);
      }
      return { ...prev, islandEnabled: nextEnabled };
    });
  }, []);

  const handleUpdateViewingAngle = useCallback((angle: number) => {
    setConfig((prev) => ({ ...prev, privacyViewingAngle: angle }));
  }, []);

  const handleLaunchActivity = useCallback(
    (activity: ActivityType, expandImmediately = false) => {
      setConfig((prev) => (prev.islandEnabled ? prev : { ...prev, islandEnabled: true }));
      if (activity === 'message') {
        setActivities((prev) => ({
          ...prev,
          message: { ...INITIAL_ACTIVITY_STATES.message, repliedWith: null },
        }));
      } else if (activity === 'call') {
        setActivities((prev) => ({
          ...prev,
          call: { ...INITIAL_ACTIVITY_STATES.call, status: 'ringing', elapsedSec: 0 },
        }));
      } else if (activity === 'stack') {
        setActivities((prev) =>
          prev.stack.items.length === 0
            ? { ...prev, stack: { items: INITIAL_NOTIFICATION_STACK, activeIndex: 0 } }
            : prev
        );
      }

      if (activity === primaryActivity) {
        setMode((curr) => {
          const next = expandImmediately ? 'expanded' : curr === 'expanded' ? 'compact' : 'expanded';
          playTactileSound(next === 'expanded' ? 'expand' : 'collapse', config.soundEffects);
          return next;
        });
        return;
      }

      if (activity === secondaryActivity) {
        setSecondaryActivity(primaryActivity);
      }

      setPrimaryActivity(activity);
      setMode(expandImmediately ? 'expanded' : 'compact');

      if (activity === 'charging') {
        playTactileSound('charge', config.soundEffects);
      } else if (activity === 'message' || activity === 'earbuds' || activity === 'call' || activity === 'stack') {
        playTactileSound('chime', config.soundEffects);
      } else {
        playTactileSound('expand', config.soundEffects);
      }
    },
    [primaryActivity, secondaryActivity, config.soundEffects]
  );

  const handlePinSecondary = useCallback(
    (activity: ActivityType) => {
      if (activity === primaryActivity) return;
      setSecondaryActivity((prev) => (prev === activity ? null : activity));
      if (mode === 'expanded') {
        setMode('compact');
      }
      playTactileSound('expand', config.soundEffects);
    },
    [primaryActivity, mode, config.soundEffects]
  );

  const handleStackClearAll = useCallback(() => {
    playTactileSound('collapse', config.soundEffects);
    setActivities((prev) => ({
      ...prev,
      stack: { items: [], activeIndex: 0 },
    }));
  }, [config.soundEffects]);

  const handleStackReply = useCallback(
    (itemId: string, replyText: string) => {
      playTactileSound('reply', config.soundEffects);
      setActivities((prev) => ({
        ...prev,
        stack: {
          ...prev.stack,
          items: prev.stack.items.map((item) =>
            item.id === itemId ? { ...item, repliedWith: replyText } : item
          ),
        },
      }));
    },
    [config.soundEffects]
  );

  const handleStackDismissItem = useCallback(
    (itemId: string) => {
      playTactileSound('collapse', config.soundEffects);
      setActivities((prev) => {
        const filtered = prev.stack.items.filter((item) => item.id !== itemId);
        const nextIdx = Math.min(prev.stack.activeIndex, Math.max(0, filtered.length - 1));
        return {
          ...prev,
          stack: { items: filtered, activeIndex: nextIdx },
        };
      });
    },
    [config.soundEffects]
  );

  const handlePushTestNotification = useCallback(() => {
    const template =
      EXTRA_TEST_NOTIFICATIONS[extraNotifCursorRef.current % EXTRA_TEST_NOTIFICATIONS.length];
    extraNotifCursorRef.current += 1;
    const newItem = {
      ...template,
      id: `notif-live-${Date.now()}`,
      repliedWith: null,
    };

    setActivities((prev) => ({
      ...prev,
      stack: {
        items: [newItem, ...prev.stack.items],
        activeIndex: 0,
      },
    }));

    if (primaryActivity !== 'stack') {
      if (secondaryActivity === 'stack') {
        setSecondaryActivity(primaryActivity);
      }
      setPrimaryActivity('stack');
    }
    setMode('expanded');
    playTactileSound('chime', config.soundEffects);
  }, [primaryActivity, secondaryActivity, config.soundEffects]);

  const handleRestoreStack = useCallback(() => {
    setActivities((prev) => ({
      ...prev,
      stack: { items: INITIAL_NOTIFICATION_STACK, activeIndex: 0 },
    }));
    setPrimaryActivity('stack');
    setMode('expanded');
    playTactileSound('chime', config.soundEffects);
  }, [config.soundEffects]);

  const handleSwapActivities = useCallback(() => {
    if (!primaryActivity || !secondaryActivity) return;
    setPrimaryActivity(secondaryActivity);
    setSecondaryActivity(primaryActivity);
    playTactileSound('expand', config.soundEffects);
  }, [primaryActivity, secondaryActivity, config.soundEffects]);

  const handleToggleExpand = useCallback(() => {
    if (!primaryActivity) return;
    setMode((curr) => {
      const next = curr === 'expanded' ? 'compact' : 'expanded';
      playTactileSound(next === 'expanded' ? 'expand' : 'collapse', config.soundEffects);
      return next;
    });
  }, [primaryActivity, config.soundEffects]);

  const handleDismissPrimary = useCallback(() => {
    playTactileSound('collapse', config.soundEffects);
    if (secondaryActivity) {
      setPrimaryActivity(secondaryActivity);
      setSecondaryActivity(null);
      setMode('compact');
    } else {
      setPrimaryActivity(null);
      setMode('idle');
    }
  }, [secondaryActivity, config.soundEffects]);

  const handleClearAll = useCallback(() => {
    playTactileSound('collapse', config.soundEffects);
    setPrimaryActivity(null);
    setSecondaryActivity(null);
    setMode('idle');
  }, [config.soundEffects]);

  const handleSetMode = useCallback(
    (nextMode: IslandMode) => {
      if (nextMode === 'idle') {
        setMode('idle');
        playTactileSound('collapse', config.soundEffects);
        return;
      }
      setConfig((prev) => (prev.islandEnabled ? prev : { ...prev, islandEnabled: true }));
      if (!primaryActivity) {
        setPrimaryActivity('stack');
      }
      setMode(nextMode);
      playTactileSound(nextMode === 'expanded' ? 'expand' : 'collapse', config.soundEffects);
    },
    [primaryActivity, config.soundEffects]
  );

  const handleMusicAction = useCallback(
    (action: 'toggle' | 'next' | 'prev' | 'seek' | 'cycleOutput', value?: number) => {
      setActivities((prev) => {
        const outputs: AllActivityStates['music']['outputDevice'][] = [
          'Pixel Buds Pro 2',
          'Phone Speaker',
          'Car Audio',
        ];
        if (action === 'toggle') {
          return { ...prev, music: { ...prev.music, isPlaying: !prev.music.isPlaying } };
        }
        if (action === 'next') {
          return {
            ...prev,
            music: {
              ...prev.music,
              trackIndex: (prev.music.trackIndex + 1) % MUSIC_TRACKS.length,
              elapsedSec: 0,
              isPlaying: true,
            },
          };
        }
        if (action === 'prev') {
          return {
            ...prev,
            music: {
              ...prev.music,
              trackIndex: (prev.music.trackIndex - 1 + MUSIC_TRACKS.length) % MUSIC_TRACKS.length,
              elapsedSec: 0,
              isPlaying: true,
            },
          };
        }
        if (action === 'seek' && typeof value === 'number') {
          return { ...prev, music: { ...prev.music, elapsedSec: value } };
        }
        if (action === 'cycleOutput') {
          const idx = (outputs.indexOf(prev.music.outputDevice) + 1) % outputs.length;
          return { ...prev, music: { ...prev.music, outputDevice: outputs[idx] } };
        }
        return prev;
      });
    },
    []
  );

  const handleTimerAction = useCallback((action: 'toggle' | 'addMinute' | 'reset') => {
    setActivities((prev) => {
      if (action === 'toggle') {
        return { ...prev, timer: { ...prev.timer, isRunning: !prev.timer.isRunning } };
      }
      if (action === 'addMinute') {
        return {
          ...prev,
          timer: {
            ...prev.timer,
            remainingSec: prev.timer.remainingSec + 60,
            totalSec: prev.timer.totalSec + 60,
          },
        };
      }
      return { ...prev, timer: { ...INITIAL_ACTIVITY_STATES.timer } };
    });
  }, []);

  const handleCallAction = useCallback(
    (action: 'accept' | 'decline' | 'mute' | 'speaker' | 'end') => {
      if (action === 'decline' || action === 'end') {
        handleDismissPrimary();
        return;
      }
      setActivities((prev) => {
        if (action === 'accept') {
          return { ...prev, call: { ...prev.call, status: 'active', elapsedSec: 0 } };
        }
        if (action === 'mute') {
          return { ...prev, call: { ...prev.call, isMuted: !prev.call.isMuted } };
        }
        if (action === 'speaker') {
          return { ...prev, call: { ...prev.call, isSpeaker: !prev.call.isSpeaker } };
        }
        return prev;
      });
    },
    [handleDismissPrimary]
  );

  const handleNavigationAction = useCallback(
    (action: 'end') => {
      if (action === 'end') {
        handleDismissPrimary();
      }
    },
    [handleDismissPrimary]
  );

  const handleRideAction = useCallback(
    (action: 'message' | 'call') => {
      playTactileSound('reply', config.soundEffects);
      setActivities((prev) => ({
        ...prev,
        ride: {
          ...prev.ride,
          lastActionNote:
            action === 'message' ? 'Sent "Heading out now"' : 'Dialing Daniel K...',
        },
      }));
    },
    [config.soundEffects]
  );

  const handleRecordingAction = useCallback(
    (action: 'togglePause' | 'stop') => {
      if (action === 'stop') {
        setActivities((prev) => ({
          ...prev,
          recording: { ...INITIAL_ACTIVITY_STATES.recording, elapsedSec: 0 },
        }));
        handleDismissPrimary();
        return;
      }
      setActivities((prev) => ({
        ...prev,
        recording: { ...prev.recording, isPaused: !prev.recording.isPaused },
      }));
    },
    [handleDismissPrimary]
  );

  const handleMessageReply = useCallback(
    (replyText: string) => {
      playTactileSound('reply', config.soundEffects);
      setActivities((prev) => ({
        ...prev,
        message: { ...prev.message, repliedWith: replyText },
      }));
    },
    [config.soundEffects]
  );

  const handleEarbudsAncCycle = useCallback(() => {
    playTactileSound('expand', config.soundEffects);
    setActivities((prev) => {
      const order: AllActivityStates['earbuds']['ancMode'][] = ['ANC On', 'Transparency', 'Off'];
      const nextIdx = (order.indexOf(prev.earbuds.ancMode) + 1) % order.length;
      return { ...prev, earbuds: { ...prev.earbuds, ancMode: order[nextIdx] } };
    });
  }, [config.soundEffects]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-[#0F172A]">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('simulator')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded"
          >
            NotchFlow
          </button>

          <nav
            aria-label="Primary studio sections"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'text-slate-900 border-teal-700'
                      : 'text-slate-500 border-transparent hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('export')}
              className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Export Kotlin
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 md:pb-12">
        <div className="mb-8 max-w-2xl">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Dynamic Island for Android
          </h1>
          <p className="text-sm sm:text-[15px] text-slate-600 mt-1.5 leading-relaxed">
            Swipe left or right through stacked multi-app notifications inside the Dynamic Island, test hardware Privacy Display exclusively on the Samsung Galaxy S26 Series, and export calibrated Jetpack Compose code.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[410px_1fr] gap-8 lg:gap-10 items-start">
          {/* Left Sticky Android Device Stage */}
          <div className="lg:sticky lg:top-20">
            <AndroidPhoneStage
              primaryActivity={primaryActivity}
              secondaryActivity={secondaryActivity}
              mode={mode}
              config={config}
              activities={activities}
              isLockScreen={isLockScreen}
              onSelectDevice={handleSelectDevice}
              onUpdateViewingAngle={handleUpdateViewingAngle}
              onToggleS26Privacy={handleToggleS26Privacy}
              onToggleIslandPower={handleToggleIslandPower}
              onOpenStack={handleOpenStack}
              onToggleLockScreen={() => setIsLockScreen((prev) => !prev)}
              onSetMode={handleSetMode}
              onLaunchActivity={handleLaunchActivity}
              onToggleExpand={handleToggleExpand}
              onSwapActivities={handleSwapActivities}
              onDismissPrimary={handleDismissPrimary}
              onStackReply={handleStackReply}
              onStackDismissItem={handleStackDismissItem}
              onStackClearAll={handleStackClearAll}
              onMusicAction={handleMusicAction}
              onTimerAction={handleTimerAction}
              onCallAction={handleCallAction}
              onNavigationAction={handleNavigationAction}
              onRideAction={handleRideAction}
              onRecordingAction={handleRecordingAction}
              onMessageReply={handleMessageReply}
              onEarbudsAncCycle={handleEarbudsAncCycle}
            />
          </div>

          {/* Right Configuration & Activity Workbench */}
          <div className="min-w-0">
            <StudioControls
              activeTab={activeTab}
              config={config}
              primaryActivity={primaryActivity}
              secondaryActivity={secondaryActivity}
              stackCount={activities.stack.items.length}
              onLaunchActivity={handleLaunchActivity}
              onPinSecondary={handlePinSecondary}
              onPushTestNotification={handlePushTestNotification}
              onRestoreStack={handleRestoreStack}
              onToggleIslandPower={handleToggleIslandPower}
              onSwapActivities={handleSwapActivities}
              onClearAll={handleClearAll}
              onUpdateConfig={handleUpdateConfig}
              onSelectDevice={handleSelectDevice}
              onToggleAppRule={handleToggleAppRule}
              onResetConfig={handleResetConfig}
            />
          </div>
        </div>
      </main>

      {/* Mobile Fixed Thumb-Zone Bottom Tab Bar */}
      <nav
        aria-label="Mobile studio navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200"
      >
        <div className="grid grid-cols-4 h-15">
          {NAV_ITEMS.map(({ id, mobileLabel, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors ${
                  active ? 'text-teal-700' : 'text-slate-500'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-medium tracking-tight">{mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
