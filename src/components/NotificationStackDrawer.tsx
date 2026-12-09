import React, { useState } from 'react';
import { motion, AnimatePresence, PanInfo } from 'motion/react';
import {
  X,
  Shield,
  ShieldCheck,
  EyeOff,
  Check,
  Layers,
  Trash2,
  Reply,
  CheckCheck,
} from 'lucide-react';
import { IslandConfig, NotificationStackItem } from '../types/island';
import { isSamsungS26Series } from '../data/presets';

interface NotificationStackDrawerProps {
  items: NotificationStackItem[];
  config: IslandConfig;
  timeString: string;
  dateString: string;
  isDarkWallpaper: boolean;
  isContentShielded: (sensitive: boolean) => boolean;
  onCollapse: () => void;
  onDismissItem: (itemId: string) => void;
  onReplyItem: (itemId: string, replyText: string) => void;
  onClearAllStack: () => void;
  onToggleS26Privacy: () => void;
}

interface SwipeableNotifCardProps {
  item: NotificationStackItem;
  isS26: boolean;
  shielded: boolean;
  viewingAngle: number;
  isOpenLeft: boolean;
  isOpenRight: boolean;
  isReplying: boolean;
  onSetSwipeState: (state: 'closed' | 'left' | 'right') => void;
  onStartReply: () => void;
  onCancelReply: () => void;
  onSendReply: (text: string) => void;
  onDismiss: () => void;
}

const LEFT_REVEAL_WIDTH = 178;
const RIGHT_REVEAL_WIDTH = 76;

const SwipeableNotifCard: React.FC<SwipeableNotifCardProps> = ({
  item,
  isS26,
  shielded,
  viewingAngle,
  isOpenLeft,
  isOpenRight,
  isReplying,
  onSetSwipeState,
  onStartReply,
  onCancelReply,
  onSendReply,
  onDismiss,
}) => {
  const [customReply, setCustomReply] = useState('');

  const targetX = isOpenLeft ? -LEFT_REVEAL_WIDTH : isOpenRight ? RIGHT_REVEAL_WIDTH : 0;

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const offset = info.offset.x;
    const velocity = info.velocity.x;

    if (isOpenLeft) {
      if (offset > 28 || velocity > 220) {
        onSetSwipeState('closed');
      }
      return;
    }

    if (isOpenRight) {
      if (offset < -28 || velocity < -220) {
        onSetSwipeState('closed');
      }
      return;
    }

    if (offset < -42 || velocity < -260) {
      onSetSwipeState('left');
    } else if (offset > 42 || velocity > 260) {
      onSetSwipeState('right');
    } else {
      onSetSwipeState('closed');
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customReply.trim();
    if (!trimmed) return;
    onSendReply(trimmed);
    setCustomReply('');
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: -180, height: 0, marginBottom: 0 }}
      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      className="relative overflow-hidden rounded-[16px]"
    >
      {/* Left-Side Action Revealed on Swipe Right ("Open") */}
      <div className="absolute inset-y-0 left-0 w-[72px] flex items-stretch pr-1">
        <button
          type="button"
          onClick={() => {
            onSetSwipeState('closed');
            onStartReply();
          }}
          className="flex-1 rounded-[14px] bg-white/25 hover:bg-white/35 backdrop-blur-xl border border-white/25 flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-white transition-colors"
        >
          <CheckCheck className="w-3.5 h-3.5 text-teal-200" />
          <span>Open</span>
        </button>
      </div>

      {/* Right-Side Segmented Frosted Actions Revealed on Swipe Left ("Delete | Reply | Clear") */}
      <div className="absolute inset-y-0 right-0 w-[172px] flex items-stretch pl-1">
        <div className="flex-1 grid grid-cols-3 rounded-[14px] overflow-hidden bg-white/22 backdrop-blur-xl border border-white/25 divide-x divide-white/20">
          <button
            type="button"
            onClick={onDismiss}
            className="flex flex-col items-center justify-center gap-1 text-[11px] font-medium text-white hover:bg-rose-500/45 transition-colors px-1"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onSetSwipeState('closed');
              onStartReply();
            }}
            className="flex flex-col items-center justify-center gap-1 text-[11px] font-medium text-white hover:bg-white/25 transition-colors px-1"
          >
            <Reply className="w-3.5 h-3.5" />
            <span>Reply</span>
          </button>
          <button
            type="button"
            onClick={onDismiss}
            className="flex flex-col items-center justify-center gap-1 text-[11px] font-medium text-white hover:bg-white/25 transition-colors px-1"
          >
            <X className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Foreground Draggable Frosted Glass Card */}
      <motion.div
        drag="x"
        dragConstraints={{ left: -LEFT_REVEAL_WIDTH - 14, right: RIGHT_REVEAL_WIDTH + 10 }}
        dragElastic={0.12}
        animate={{ x: targetX }}
        onDragEnd={handleDragEnd}
        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
        className="relative z-10 rounded-[16px] overflow-hidden bg-slate-900/58 backdrop-blur-2xl border border-white/20 shadow-[0_6px_20px_rgba(0,0,0,0.22)] cursor-grab active:cursor-grabbing touch-pan-y select-none"
      >
        {/* Frosted Two-Tone Card Header */}
        <div className="flex items-center justify-between px-3 py-1.5 bg-white/[0.10] border-b border-white/[0.08]">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-4 h-4 rounded-[5px] flex items-center justify-center text-[8.5px] font-bold text-slate-950 shrink-0 shadow-xs"
              style={{ backgroundColor: item.accentHex }}
            >
              {item.initials[0]}
            </span>
            <span className="text-[10.5px] font-semibold tracking-wide text-white/85 uppercase truncate">
              {item.appName}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {item.sensitive && isS26 && (
              <ShieldCheck className="w-3 h-3 text-sky-300" />
            )}
            <span className="text-[10px] text-white/65">{item.timeAgo}</span>
          </div>
        </div>

        {/* Card Body */}
        <div className="px-3 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[12.5px] font-semibold text-white leading-tight truncate">
              {shielded ? 'Protected Notification' : item.sender}
            </p>
            {!isOpenLeft && !isReplying && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSetSwipeState('left');
                }}
                className="text-[10px] text-white/55 hover:text-white transition-colors shrink-0"
              >
                Open
              </button>
            )}
          </div>

          {shielded ? (
            <div className="mt-1.5 px-2.5 py-1.5 rounded-xl bg-sky-500/20 border border-sky-300/30 flex items-center gap-2">
              <EyeOff className="w-3.5 h-3.5 text-sky-200 shrink-0" />
              <p className="text-[11px] text-sky-100 leading-snug">
                Hidden at {viewingAngle}° by Galaxy S26 Privacy Display
              </p>
            </div>
          ) : (
            <p className="text-[12px] text-white/90 leading-snug mt-0.5 line-clamp-2">
              {item.body}
            </p>
          )}

          {item.repliedWith && !shielded && (
            <div className="mt-1.5 flex items-center gap-1 text-[10.5px] text-emerald-300 font-medium">
              <Check className="w-3 h-3" /> Replied: &ldquo;{item.repliedWith}&rdquo;
            </div>
          )}

          {/* Inline Reply Tray */}
          {isReplying && !shielded && (
            <div
              className="mt-2 pt-2 border-t border-white/15 space-y-2"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {item.quickReplies.map((reply) => (
                  <button
                    key={reply}
                    type="button"
                    onClick={() => onSendReply(reply)}
                    className="px-2.5 py-1 rounded-full bg-white/15 hover:bg-teal-500/40 text-[10.5px] font-medium text-white whitespace-nowrap shrink-0 transition-colors"
                  >
                    {reply}
                  </button>
                ))}
              </div>
              <form onSubmit={handleCustomSubmit} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={customReply}
                  onChange={(e) => setCustomReply(e.target.value)}
                  placeholder={`Reply to ${item.sender}...`}
                  className="flex-1 min-w-0 bg-black/45 border border-white/20 rounded-lg px-2.5 py-1 text-[11px] text-white placeholder:text-white/45 focus:outline-none focus:border-teal-300"
                />
                <button
                  type="submit"
                  className="px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-500 text-[10.5px] font-semibold text-white shrink-0"
                >
                  Send
                </button>
                <button
                  type="button"
                  onClick={onCancelReply}
                  aria-label="Cancel reply"
                  className="w-6 h-6 rounded-lg bg-white/12 hover:bg-white/22 flex items-center justify-center shrink-0"
                >
                  <X className="w-3 h-3 text-white/80" />
                </button>
              </form>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export const NotificationStackDrawer: React.FC<NotificationStackDrawerProps> = ({
  items,
  config,
  timeString,
  dateString,
  isDarkWallpaper,
  isContentShielded,
  onCollapse,
  onDismissItem,
  onReplyItem,
  onClearAllStack,
  onToggleS26Privacy,
}) => {
  const [swipedCard, setSwipedCard] = useState<{ id: string; side: 'left' | 'right' } | null>(null);
  const [replyingId, setReplyingId] = useState<string | null>(null);

  const isS26 = isSamsungS26Series(config.deviceId);

  return (
    <motion.div
      initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
      animate={{ opacity: 1, backdropFilter: 'blur(24px)' }}
      exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
      className={`absolute inset-0 z-[25] flex flex-col pt-14 pb-3 px-3.5 text-white ${
        isDarkWallpaper ? 'bg-black/50' : 'bg-slate-900/38'
      }`}
      onClick={onCollapse}
    >
      {/* First: Large Centered Clock & Date (just like the reference screen) */}
      <motion.div
        initial={{ opacity: 0, y: -14, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
        className="text-center pt-2 pb-4 select-none shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="font-display text-[60px] font-light tracking-tight leading-none text-white drop-shadow-sm tabular-nums">
          {timeString}
        </p>
        <p className="text-[14px] font-normal text-white/90 mt-1.5 drop-shadow-xs">
          {dateString}
        </p>

        {/* Quiet Inline Stack Actions Row */}
        <div className="mt-3 flex items-center justify-center gap-2">
          {isS26 && (
            <button
              type="button"
              onClick={onToggleS26Privacy}
              className={`h-6 px-2.5 rounded-full text-[10.5px] font-medium inline-flex items-center gap-1 backdrop-blur-md transition-colors ${
                config.privacyDisplayEnabled
                  ? 'bg-sky-500/30 text-sky-100 border border-sky-300/30 hover:bg-sky-500/40'
                  : 'bg-white/15 text-white/75 border border-white/15 hover:bg-white/25'
              }`}
            >
              {config.privacyDisplayEnabled ? (
                <ShieldCheck className="w-3 h-3" />
              ) : (
                <Shield className="w-3 h-3" />
              )}
              <span>S26 Privacy</span>
            </button>
          )}
          {items.length > 0 && (
            <button
              type="button"
              onClick={onClearAllStack}
              className="h-6 px-2.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/15 text-[10.5px] font-medium text-white/90 backdrop-blur-md transition-colors"
            >
              Clear All
            </button>
          )}
          <button
            type="button"
            onClick={onCollapse}
            className="h-6 px-2.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/15 text-[10.5px] font-medium text-white/90 backdrop-blur-md inline-flex items-center gap-1 transition-colors"
          >
            <X className="w-3 h-3" /> Close
          </button>
        </div>
      </motion.div>

      {/* Then: Vertical Frosted Notification Stack (No Scrollbar) */}
      <div
        className="flex-1 overflow-y-auto no-scrollbar space-y-2.5 pb-4"
        onClick={(e) => e.stopPropagation()}
      >
        {items.length === 0 ? (
          <div className="h-44 flex flex-col items-center justify-center text-center gap-2 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
            <Layers className="w-5 h-5 text-white/60" />
            <p className="text-xs font-medium text-white/85">No notifications in stack</p>
            <button
              type="button"
              onClick={onCollapse}
              className="px-3 py-1 rounded-full bg-white/20 hover:bg-white/30 text-[11px] font-medium text-white"
            >
              Return to Home
            </button>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {items.map((item) => {
              const isOpenLeft = swipedCard?.id === item.id && swipedCard.side === 'left';
              const isOpenRight = swipedCard?.id === item.id && swipedCard.side === 'right';
              const shielded = isContentShielded(item.sensitive);

              return (
                <SwipeableNotifCard
                  key={item.id}
                  item={item}
                  isS26={isS26}
                  shielded={shielded}
                  viewingAngle={config.privacyViewingAngle}
                  isOpenLeft={isOpenLeft}
                  isOpenRight={isOpenRight}
                  isReplying={replyingId === item.id}
                  onSetSwipeState={(side) => {
                    if (side === 'closed') {
                      setSwipedCard((prev) => (prev?.id === item.id ? null : prev));
                    } else {
                      setSwipedCard({ id: item.id, side });
                      setReplyingId(null);
                    }
                  }}
                  onStartReply={() => setReplyingId(item.id)}
                  onCancelReply={() => setReplyingId(null)}
                  onSendReply={(text) => {
                    onReplyItem(item.id, text);
                    setReplyingId(null);
                  }}
                  onDismiss={() => {
                    setSwipedCard(null);
                    if (replyingId === item.id) setReplyingId(null);
                    onDismissItem(item.id);
                  }}
                />
              );
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Bottom Gesture Pill Bar */}
      <div className="pt-2 flex flex-col items-center gap-1.5 shrink-0">
        <span className="text-[10px] text-white/60">
          Swipe any card left for Delete · Reply · Clear
        </span>
        <button
          type="button"
          onClick={onCollapse}
          aria-label="Close notification stack"
          className="w-28 h-1 rounded-full bg-white/70 hover:bg-white transition-colors"
        />
      </div>
    </motion.div>
  );
};
