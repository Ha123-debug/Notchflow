import React, { useState } from 'react';
import {
  Music2,
  Timer,
  Phone,
  Navigation,
  Car,
  Mic,
  Zap,
  MessageSquare,
  Headphones,
  ArrowLeftRight,
  RotateCcw,
  Copy,
  Check,
  Download,
  Sliders,
  Trash2,
  Layers,
  ShieldCheck,
  ShieldAlert,
  BellPlus,
} from 'lucide-react';
import {
  ActivityType,
  CutoutAlignment,
  IslandConfig,
  PrivacyDisplayMode,
  RimGlow,
  SpringPreset,
  StudioTab,
  WallpaperId,
} from '../types/island';
import {
  ANDROID_MANIFEST_SNIPPET,
  DEVICE_PRESETS,
  GITHUB_APK_WORKFLOW_YML,
  SPRING_CONFIGS,
  WALLPAPER_OPTIONS,
  generateAndroidKotlinCode,
  isSamsungS26Series,
} from '../data/presets';

interface StudioControlsProps {
  activeTab: StudioTab;
  config: IslandConfig;
  primaryActivity: ActivityType | null;
  secondaryActivity: ActivityType | null;
  stackCount: number;
  onLaunchActivity: (activity: ActivityType, expandImmediately?: boolean) => void;
  onPinSecondary: (activity: ActivityType) => void;
  onPushTestNotification: () => void;
  onRestoreStack: () => void;
  onToggleIslandPower: () => void;
  onSwapActivities: () => void;
  onClearAll: () => void;
  onUpdateConfig: (partial: Partial<IslandConfig>) => void;
  onSelectDevice: (deviceId: string) => void;
  onToggleAppRule: (ruleId: string) => void;
  onResetConfig: () => void;
}

const ONGOING_ACTIVITIES: {
  id: ActivityType;
  title: string;
  subtitle: string;
  expandOnLaunch?: boolean;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'stack',
    title: 'Notification Stack',
    subtitle: 'Swipe left or right across multiple apps',
    expandOnLaunch: true,
    Icon: Layers,
  },
  { id: 'music', title: 'Media Playback', subtitle: 'Spotify · Album art & scrubber', Icon: Music2 },
  { id: 'timer', title: 'Countdown Timer', subtitle: 'Clock · Live ticking display', Icon: Timer },
  { id: 'call', title: 'Incoming Call', subtitle: 'Phone · Answer, mute & speaker', Icon: Phone },
  { id: 'navigation', title: 'Turn-by-Turn', subtitle: 'Google Maps · Next maneuver', Icon: Navigation },
  { id: 'ride', title: 'Ride Arrival', subtitle: 'Uber · Live ETA & plate', Icon: Car },
  { id: 'recording', title: 'Voice Recorder', subtitle: 'Audio meter · Elapsed timer', Icon: Mic },
];

const SYSTEM_EVENTS: {
  id: ActivityType;
  label: string;
  detail: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'charging', label: '45W Fast Charge', detail: 'PPS plug-in ring', Icon: Zap },
  { id: 'message', label: 'WhatsApp Banner', detail: 'Inline quick reply', Icon: MessageSquare },
  { id: 'earbuds', label: 'Pixel Buds Connect', detail: 'Battery & ANC mode', Icon: Headphones },
];

interface ToggleRowProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: () => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({ label, description, checked, onChange }) => (
  <div className="flex items-center justify-between gap-4 py-3.5 min-h-[56px]">
    <div className="min-w-0">
      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{label}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{description}</p>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 ${
        checked ? 'bg-teal-700' : 'bg-slate-300 dark:bg-slate-700'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  </div>
);

export const StudioControls: React.FC<StudioControlsProps> = ({
  activeTab,
  config,
  primaryActivity,
  secondaryActivity,
  stackCount,
  onLaunchActivity,
  onPinSecondary,
  onPushTestNotification,
  onRestoreStack,
  onToggleIslandPower,
  onSwapActivities,
  onClearAll,
  onUpdateConfig,
  onSelectDevice,
  onToggleAppRule,
  onResetConfig,
}) => {
  const [codeTab, setCodeTab] = useState<'kotlin' | 'manifest' | 'github-apk'>('github-apk');
  const [copied, setCopied] = useState(false);

  const isS26 = isSamsungS26Series(config.deviceId);
  const currentDevice =
    DEVICE_PRESETS.find((d) => d.id === config.deviceId) ?? DEVICE_PRESETS[0];

  const kotlinCode = generateAndroidKotlinCode(config);
  const displayedCode =
    codeTab === 'kotlin'
      ? kotlinCode
      : codeTab === 'manifest'
        ? ANDROID_MANIFEST_SNIPPET
        : GITHUB_APK_WORKFLOW_YML;

  const activeFileName =
    codeTab === 'kotlin'
      ? 'DynamicIslandOverlayService.kt'
      : codeTab === 'manifest'
        ? 'AndroidManifest.xml'
        : 'build-apk.yml';

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(displayedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadActiveFile = () => {
    const blob = new Blob([displayedCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = activeFileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const isRuleEnabled = (type: ActivityType): boolean => {
    if (type === 'earbuds' || type === 'charging') {
      const rule = config.appRules.find((r) => r.id === 'systemui');
      return rule ? rule.enabled : true;
    }
    const rule = config.appRules.find((r) => r.activityType === type);
    return rule ? rule.enabled : true;
  };

  const renderS26PrivacyPanel = () => (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-start gap-3">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              isS26 ? 'bg-sky-50 text-sky-700' : 'bg-slate-100 text-slate-500'
            }`}
          >
            {isS26 ? <ShieldCheck className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white tracking-tight">
              Privacy Display · Samsung Galaxy S26 Series
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isS26
                ? `${currentDevice.name} hardware OLED privacy louver detected · Shields side glances`
                : `Current device: ${currentDevice.name} · Hardware Privacy Display is exclusive to the Galaxy S26 Series`}
            </p>
          </div>
        </div>
        {!isS26 && (
          <button
            type="button"
            onClick={() => onSelectDevice('galaxy-s26-ultra')}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-teal-700 text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
          >
            Switch to Galaxy S26 Ultra
          </button>
        )}
      </div>

      {isS26 ? (
        <div className="divide-y divide-slate-100 dark:divide-slate-800 mt-1">
          <ToggleRow
            label="Hardware Privacy Display"
            description="Narrows OLED viewing angles automatically when private notifications appear in the Dynamic Island."
            checked={config.privacyDisplayEnabled}
            onChange={() =>
              onUpdateConfig({ privacyDisplayEnabled: !config.privacyDisplayEnabled })
            }
          />

          <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Shielding Policy
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Auto Sensitive shields WhatsApp, OTPs, Banking, Gmail, and incoming calls.
              </p>
            </div>
            <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg shrink-0">
              {(
                [
                  { id: 'auto-sensitive', label: 'Auto Sensitive' },
                  { id: 'always-shield', label: 'Always Shield' },
                  { id: 'off', label: 'Off' },
                ] as { id: PrivacyDisplayMode; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={!config.privacyDisplayEnabled}
                  onClick={() => onUpdateConfig({ privacyDisplayMode: item.id })}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    config.privacyDisplayMode === item.id && config.privacyDisplayEnabled
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 disabled:opacity-45'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Test Side-Angle Peeking
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Simulate an onlooker viewing your S26 Ultra screen from the side.
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {[
                { angle: 0, label: '0° Straight' },
                { angle: 35, label: '35° Side' },
                { angle: 55, label: '55° Blocked' },
              ].map((preset) => (
                <button
                  key={preset.angle}
                  type="button"
                  disabled={!config.privacyDisplayEnabled}
                  onClick={() => onUpdateConfig({ privacyViewingAngle: preset.angle })}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    config.privacyViewingAngle === preset.angle
                      ? 'border-sky-600 bg-sky-50 text-sky-800'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300 disabled:opacity-45'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <p className="text-xs text-slate-500 dark:text-slate-400 pt-4 leading-relaxed">
          Samsung&apos;s Flex Magic Pixel Privacy Display hardware is only built into the{' '}
          <strong className="text-slate-700 dark:text-slate-200">
            Galaxy S26 Ultra and Galaxy S26+
          </strong>{' '}
          displays. Switch to a Galaxy S26 Series profile above to preview directional louver dimming and automatic sensitive-notification shielding inside the Dynamic Island.
        </p>
      )}
    </section>
  );

  if (activeTab === 'simulator') {
    return (
      <div className="space-y-6">
        {/* Dynamic Island Master Switch — Turning ON directly opens the Swipeable Notification Stack */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-6 py-2">
          <ToggleRow
            label="Dynamic Island Overlay"
            description={
              config.islandEnabled
                ? 'Active — tap or swipe left/right on the Dynamic Island to browse stacked app notifications.'
                : 'Off — toggle on to open the swipeable multi-app Notification Stack.'
            }
            checked={config.islandEnabled}
            onChange={onToggleIslandPower}
          />
        </section>

        {/* Samsung S26 Exclusive Privacy Display Panel */}
        {renderS26PrivacyPanel()}

        {/* Active Island Slots & Multi-App Stack Controls */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white tracking-tight">
                Live Activities &amp; Notification Stack
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Primary:{' '}
                <span className="font-medium text-slate-800 dark:text-slate-200 capitalize">
                  {primaryActivity === 'stack'
                    ? `Stack (${stackCount})`
                    : (primaryActivity ?? 'Idle')}
                </span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                Split Bubble:{' '}
                <span className="font-medium text-slate-800 dark:text-slate-200 capitalize">
                  {secondaryActivity && config.allowSplitBubble ? secondaryActivity : 'None'}
                </span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onPushTestNotification}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
              >
                <BellPlus className="w-3.5 h-3.5" /> Add Notification
              </button>
              {stackCount === 0 && (
                <button
                  type="button"
                  onClick={onRestoreStack}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Restore Stack
                </button>
              )}
              {primaryActivity && secondaryActivity && config.allowSplitBubble && (
                <button
                  type="button"
                  onClick={onSwapActivities}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" /> Swap Slots
                </button>
              )}
              {primaryActivity && (
                <button
                  type="button"
                  onClick={onClearAll}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-rose-700 hover:bg-rose-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear
                </button>
              )}
            </div>
          </div>

          {/* Ongoing Activity Rows */}
          <div className="divide-y divide-slate-100 dark:divide-slate-800 mt-1">
            {ONGOING_ACTIVITIES.map(({ id, title, subtitle, expandOnLaunch, Icon }) => {
              const isPrimary = primaryActivity === id;
              const isSecondary = secondaryActivity === id && config.allowSplitBubble;
              const enabled = isRuleEnabled(id);

              return (
                <div
                  key={id}
                  className="flex items-center justify-between gap-3 py-3.5 min-h-[60px]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isPrimary
                          ? 'bg-teal-700 text-white'
                          : isSecondary
                            ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                          {title}
                          {id === 'stack' ? ` (${stackCount})` : ''}
                        </p>
                        {!enabled && (
                          <span className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">
                            Muted in Behavior
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {config.allowSplitBubble && primaryActivity && primaryActivity !== id && (
                      <button
                        type="button"
                        disabled={!enabled}
                        onClick={() => onPinSecondary(id)}
                        className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                          isSecondary
                            ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                            : !enabled
                              ? 'text-slate-400 cursor-not-allowed'
                              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {isSecondary ? 'Pinned' : 'Split'}
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={!enabled}
                      onClick={() => onLaunchActivity(id, Boolean(expandOnLaunch))}
                      className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                        isPrimary
                          ? 'bg-teal-700 text-white hover:bg-teal-800'
                          : !enabled
                            ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {isPrimary ? 'Active' : id === 'stack' ? 'Open Stack' : 'Launch'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* System Events Trigger Row */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white tracking-tight">
              System Interruptions
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Trigger instant Android hardware &amp; messaging banners directly inside the island.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {SYSTEM_EVENTS.map(({ id, label, detail, Icon }) => {
              const isPrimary = primaryActivity === id;
              const enabled = isRuleEnabled(id);
              return (
                <button
                  key={id}
                  type="button"
                  disabled={!enabled}
                  onClick={() => onLaunchActivity(id, true)}
                  className={`text-left p-4 rounded-xl border transition-all min-h-[82px] ${
                    isPrimary
                      ? 'border-teal-700 bg-teal-50/60 dark:bg-teal-950/30'
                      : !enabled
                        ? 'border-slate-200 dark:border-slate-800 opacity-50 cursor-not-allowed'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 mb-2 ${
                      isPrimary ? 'text-teal-700 dark:text-teal-400' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  />
                  <p className="text-sm font-medium text-slate-900 dark:text-white leading-tight">
                    {label}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{detail}</p>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  if (activeTab === 'geometry') {
    return (
      <div className="space-y-8">
        {/* Android Device Cutout Profiles */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white tracking-tight">
                Device Cutout Profile
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Calibrate overlay coordinates to match your Android camera punch-hole. Galaxy S26 Series unlocks Privacy Display.
              </p>
            </div>
            <button
              type="button"
              onClick={onResetConfig}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {DEVICE_PRESETS.map((preset) => {
              const selected = config.deviceId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectDevice(preset.id)}
                  className={`text-left p-3.5 rounded-xl border transition-colors ${
                    selected
                      ? 'border-teal-700 bg-teal-50/60 dark:bg-teal-950/30'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      {preset.name}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 capitalize">
                      {preset.supportsPrivacyDisplay ? 'Privacy OLED' : preset.alignment}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {preset.manufacturer} · {preset.screenSpec}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Coordinate & Dimension Sliders */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white tracking-tight">
              Position &amp; Geometry
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Values map directly to Android WindowManager layout coordinates in dp.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
              Camera Cutout Alignment
            </span>
            <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(['left', 'center', 'right'] as CutoutAlignment[]).map((align) => (
                <button
                  key={align}
                  type="button"
                  onClick={() => onUpdateConfig({ alignment: align })}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap shrink-0 ${
                    config.alignment === align
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {align}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <label htmlFor="slider-offset-x" className="font-medium text-slate-700 dark:text-slate-300">
                  Horizontal Offset
                </label>
                <span className="font-mono font-medium text-slate-900 dark:text-white tabular-nums">
                  {config.offsetX > 0 ? `+${config.offsetX}` : config.offsetX} dp
                </span>
              </div>
              <input
                id="slider-offset-x"
                type="range"
                min={-36}
                max={36}
                value={config.offsetX}
                onChange={(e) => onUpdateConfig({ offsetX: Number(e.target.value) })}
                className="w-full calibration-slider"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <label htmlFor="slider-top-margin" className="font-medium text-slate-700 dark:text-slate-300">
                  Top Margin
                </label>
                <span className="font-mono font-medium text-slate-900 dark:text-white tabular-nums">
                  {config.topMargin} dp
                </span>
              </div>
              <input
                id="slider-top-margin"
                type="range"
                min={6}
                max={28}
                value={config.topMargin}
                onChange={(e) => onUpdateConfig({ topMargin: Number(e.target.value) })}
                className="w-full calibration-slider"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <label htmlFor="slider-width-scale" className="font-medium text-slate-700 dark:text-slate-300">
                  Capsule Width Scale
                </label>
                <span className="font-mono font-medium text-slate-900 dark:text-white tabular-nums">
                  {config.widthScale}%
                </span>
              </div>
              <input
                id="slider-width-scale"
                type="range"
                min={85}
                max={115}
                value={config.widthScale}
                onChange={(e) => onUpdateConfig({ widthScale: Number(e.target.value) })}
                className="w-full calibration-slider"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <label htmlFor="slider-corner-radius" className="font-medium text-slate-700 dark:text-slate-300">
                  Expanded Corner Radius
                </label>
                <span className="font-mono font-medium text-slate-900 dark:text-white tabular-nums">
                  {config.cornerRadius} dp
                </span>
              </div>
              <input
                id="slider-corner-radius"
                type="range"
                min={16}
                max={30}
                value={config.cornerRadius}
                onChange={(e) => onUpdateConfig({ cornerRadius: Number(e.target.value) })}
                className="w-full calibration-slider"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div>
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                Spring Motion Feel
              </p>
              <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                {(['snappy', 'fluid', 'bouncy'] as SpringPreset[]).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onUpdateConfig({ springPreset: preset })}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      config.springPreset === preset
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {SPRING_CONFIGS[preset].label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                Edge Rim Accent
              </p>
              <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                {(['none', 'adaptive', 'emerald', 'amber'] as RimGlow[]).map((glow) => (
                  <button
                    key={glow}
                    type="button"
                    onClick={() => onUpdateConfig({ rimGlow: glow })}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap shrink-0 ${
                      config.rimGlow === glow
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {glow}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-2.5">
              Android Wallpaper Contrast Test
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {WALLPAPER_OPTIONS.map((wp) => {
                const selected = config.wallpaper === wp.id;
                return (
                  <button
                    key={wp.id}
                    type="button"
                    onClick={() => onUpdateConfig({ wallpaper: wp.id as WallpaperId })}
                    className={`group text-left p-2 rounded-xl border transition-colors ${
                      selected
                        ? 'border-teal-700 bg-teal-50/50 dark:bg-teal-950/30'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div
                      className="w-full h-11 rounded-lg overflow-hidden mb-2"
                      style={{ background: wp.cssBackground }}
                    >
                      {wp.imageUrl && (
                        <img
                          src={wp.imageUrl}
                          alt={wp.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <p className="text-xs font-medium text-slate-900 dark:text-white truncate">
                      {wp.name}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (activeTab === 'behavior') {
    return (
      <div className="space-y-6">
        {renderS26PrivacyPanel()}

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <div className="mb-2">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white tracking-tight">
              Gestures &amp; Overlay Behavior
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Control how Android touches, multitasking bubbles, and lock screen visibility behave.
            </p>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            <ToggleRow
              label="Single-Tap to Expand"
              description="Expand the island on single tap. Turn off to require double-tap."
              checked={config.tapToExpand}
              onChange={() => onUpdateConfig({ tapToExpand: !config.tapToExpand })}
            />
            <ToggleRow
              label="Dual-Activity Split Bubble"
              description="Show a detached circular bubble when two live activities run simultaneously."
              checked={config.allowSplitBubble}
              onChange={() => onUpdateConfig({ allowSplitBubble: !config.allowSplitBubble })}
            />
            <ToggleRow
              label="Display on Lock Screen"
              description="Keep active controls visible above the Android lock screen clock."
              checked={config.showOnLockScreen}
              onChange={() => onUpdateConfig({ showOnLockScreen: !config.showOnLockScreen })}
            />
            <ToggleRow
              label="Tactile Audio Feedback"
              description="Play subtle synthesized acoustic cues on swipe, expand, charge, and reply."
              checked={config.soundEffects}
              onChange={() => onUpdateConfig({ soundEffects: !config.soundEffects })}
            />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Auto-Collapse Expanded Card
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Automatically fold expanded view back to compact pill after inactivity.
                </p>
              </div>
              <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg shrink-0">
                {([0, 3, 5, 10] as const).map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => onUpdateConfig({ autoCollapseSeconds: sec })}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                      config.autoCollapseSeconds === sec
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {sec === 0 ? 'Manual' : `${sec}s`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-3 mb-2">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white tracking-tight">
                Notification Listener Apps
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Choose which Android packages can project into the Dynamic Island overlay.
              </p>
            </div>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
              {config.appRules.filter((r) => r.enabled).length}/{config.appRules.length} active
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {config.appRules.map((rule) => (
              <ToggleRow
                key={rule.id}
                label={rule.name}
                description={rule.packageName}
                checked={rule.enabled}
                onChange={() => onToggleAppRule(rule.id)}
              />
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white tracking-tight">
              Android Jetpack Compose Export
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Generated with HorizontalPager stack swiping
              {isS26 ? ', S26 Privacy Display guard,' : ''} and calibrated dp offsets.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-teal-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy Code'}
            </button>
            <button
              type="button"
              onClick={handleDownloadActiveFile}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-teal-700 text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" /> Download {codeTab === 'github-apk' ? '.yml' : codeTab === 'manifest' ? '.xml' : '.kt'}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg w-fit mb-4">
          <button
            type="button"
            onClick={() => setCodeTab('github-apk')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              codeTab === 'github-apk'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            GitHub APK Workflow (.yml)
          </button>
          <button
            type="button"
            onClick={() => setCodeTab('kotlin')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              codeTab === 'kotlin'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            DynamicIslandOverlayService.kt
          </button>
          <button
            type="button"
            onClick={() => setCodeTab('manifest')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              codeTab === 'manifest'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            AndroidManifest.xml
          </button>
        </div>

        <div className="rounded-xl bg-[#0B0F17] text-slate-100 p-4 overflow-x-auto max-h-[420px] overflow-y-auto border border-slate-800">
          <pre className="font-mono text-[12px] leading-relaxed">
            <code>{displayedCode}</code>
          </pre>
        </div>

        <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <p className="text-xs font-semibold text-slate-900 dark:text-white">
              01. Push to GitHub
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Use the GitHub button in the toolbar—<span className="font-mono text-[11px]">.github/workflows/build-apk.yml</span> is already included in this project.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-900 dark:text-white">
              02. Auto-Build APK
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Open the <strong>Actions</strong> tab in your GitHub repository; GitHub compiles the Android APK automatically with Capacitor + Gradle.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-900 dark:text-white">
              03. Download APK
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Download the <span className="font-mono text-[11px]">NotchFlow-Android-APK</span> artifact from the finished workflow run and install it on Android.
            </p>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 px-1">
        <Sliders className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
        <span>
          Profile: <strong className="text-slate-800 dark:text-slate-200">{currentDevice.name}</strong>
        </span>
        <span aria-hidden="true">·</span>
        <span className="font-mono tabular-nums">X {config.offsetX}dp</span>
        <span aria-hidden="true">·</span>
        <span className="font-mono tabular-nums">Y {config.topMargin}dp</span>
        <span aria-hidden="true">·</span>
        <span className="font-mono tabular-nums">{config.widthScale}% width</span>
        {isS26 && (
          <>
            <span aria-hidden="true">·</span>
            <span className="text-sky-700 font-medium">Privacy Display Ready</span>
          </>
        )}
      </div>
    </div>
  );
};
