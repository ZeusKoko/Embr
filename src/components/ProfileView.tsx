import React, { useState } from 'react';
import { Award, Bell, Check, Flame, RotateCcw } from 'lucide-react';
import { SOFTWARE_CATALOG } from '../data/software';
import type { EmbrUserState, SoftwareId } from '../types/embr';
import {
  LEVEL_TIERS,
  calculateTotalPoints,
  getLevelForPoints,
  getUnlockedBadges,
} from '../utils/gamification';
import {
  getNotificationPermission,
  requestReminderPermission,
  sendPracticeNotification,
} from '../utils/notifications';
import { AnimatedCounter } from './AnimatedCounter';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileViewProps {
  state: EmbrUserState;
  onUpdateSoftware: (selected: SoftwareId[]) => void;
  onUpdateReminder: (reminderTime: string, notificationsEnabled: boolean) => void;
  onResetProgress: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  state,
  onUpdateSoftware,
  onUpdateReminder,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [notifFeedback, setNotifFeedback] = useState<string | null>(null);
  const [permissionState, setPermissionState] = useState(() => getNotificationPermission());

  const totalPoints = calculateTotalPoints(state);
  const levelInfo = getLevelForPoints(totalPoints);
  const badges = getUnlockedBadges(state);

  const toggleSoftware = (id: SoftwareId) => {
    const exists = state.selectedSoftware.includes(id);
    if (exists && state.selectedSoftware.length === 1) {
      return;
    }
    const next = exists
      ? state.selectedSoftware.filter((s) => s !== id)
      : [...state.selectedSoftware, id];
    onUpdateSoftware(next);
  };

  const handleToggleNotifications = async () => {
    setNotifFeedback(null);
    if (state.notificationsEnabled) {
      onUpdateReminder(state.reminderTime, false);
      setNotifFeedback('Daily browser notifications paused. In-app streak nudges remain active.');
      return;
    }

    const perm = await requestReminderPermission();
    setPermissionState(perm);

    if (perm === 'granted') {
      onUpdateReminder(state.reminderTime, true);
      await sendPracticeNotification(
        'Embr reminders active',
        `We will remind you around ${state.reminderTime} to keep your ember glowing.`
      );
      setNotifFeedback('Reminders enabled and test notification sent.');
    } else if (perm === 'denied') {
      onUpdateReminder(state.reminderTime, false);
      setNotifFeedback(
        'Browser notifications are blocked. Embr will show a gentle in-app banner when your streak is at risk.'
      );
    } else {
      onUpdateReminder(state.reminderTime, false);
      setNotifFeedback('Notifications are unavailable in this browser. Using in-app streak banner instead.');
    }
  };

  const handleSendTest = async () => {
    const sent = await sendPracticeNotification(
      'Embr Daily Practice Reminder',
      'Open Photoshop or After Effects for 20 minutes and log your progress.'
    );
    if (sent) {
      setNotifFeedback('Test notification triggered via service worker.');
    } else {
      setNotifFeedback('Enable notification permission first, or use the in-app banner fallback.');
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-medium text-[#FFF3E6]/75">
          Ranks, earned badges, reminders, and app preferences
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-[#FFF3E6]">
          Profile &amp; Settings
        </h1>
      </header>

      {/* Level & Points Overview */}
      <section className="rounded-2xl border border-[#9B3922]/70 bg-[#481E14] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#F2613F] bg-[#0C0C0C] shadow-[0_0_24px_rgba(242,97,63,0.25)]">
              <Flame className="h-8 w-8 text-[#F2613F]" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#FFF3E6]/75">
                Level {levelInfo.current.level} Title
              </p>
              <h2 className="font-display text-2xl font-extrabold text-[#FFF3E6] sm:text-3xl">
                {levelInfo.current.title}
              </h2>
              <p className="text-xs text-[#FFF3E6]/80">{levelInfo.current.tagline}</p>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs text-[#FFF3E6]/75">Total Points</p>
            <div className="font-display text-3xl font-extrabold text-[#F2613F] tabular-nums">
              <AnimatedCounter value={totalPoints} className="font-display" />
            </div>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between text-xs text-[#FFF3E6]/80">
            <span>
              {levelInfo.next ? `Next rank: ${levelInfo.next.title}` : 'Highest rank achieved'}
            </span>
            <span className="font-mono tabular-nums">
              {levelInfo.next ? `${levelInfo.pointsToNext} pts remaining` : 'Max'}
            </span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#0C0C0C]">
            <div
              className="h-full rounded-full bg-[#F2613F] transition-all duration-500 ease-out"
              style={{ width: `${levelInfo.progressPercent}%` }}
            />
          </div>
        </div>

        {/* All Rank Tiers */}
        <div className="mt-5 grid grid-cols-2 gap-2 border-t border-[#9B3922]/40 pt-4 sm:grid-cols-3 lg:grid-cols-6">
          {LEVEL_TIERS.map((tier) => {
            const unlocked = totalPoints >= tier.minPoints;
            return (
              <div
                key={tier.level}
                className={`rounded-xl border px-3 py-2.5 text-center ${
                  unlocked
                    ? 'border-[#F2613F]/75 bg-[#0C0C0C]/65 text-[#FFF3E6]'
                    : 'border-[#9B3922]/35 bg-[#0C0C0C]/25 text-[#FFF3E6]/45'
                }`}
              >
                <div className="text-xs font-bold">{tier.title}</div>
                <div className="mt-0.5 font-mono text-[11px] tabular-nums">{tier.minPoints}+ pts</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Badges */}
      <section className="rounded-2xl border border-[#9B3922]/65 bg-[#481E14] p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#FFF3E6]">Earned Badges</h2>
          <span className="font-mono text-xs text-[#F2613F] tabular-nums">{badges.length} unlocked</span>
        </div>

        {badges.length === 0 ? (
          <div className="mt-4 rounded-xl border border-[#9B3922]/40 bg-[#0C0C0C]/40 p-5 text-sm text-[#FFF3E6]/75">
            Complete your first task, keep a 3-day streak, or submit a Project of the Week to earn your first badge.
          </div>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {badges.map((badge) => (
              <div
                key={badge.id}
                className="flex items-start gap-3 rounded-xl border border-[#F2613F]/60 bg-[#0C0C0C]/60 p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#481E14] text-[#F2613F]">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#FFF3E6]">{badge.title}</h3>
                  <p className="mt-0.5 text-xs text-[#FFF3E6]/75">{badge.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Settings Grid: Software Tracks & Reminders */}
      <section className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#9B3922]/65 bg-[#481E14] p-5 sm:p-6">
          <h2 className="font-display text-xl font-bold text-[#FFF3E6]">Practice Software</h2>
          <p className="mt-1 text-xs text-[#FFF3E6]/75">
            Choose which programs appear on your Home screen and Plan. Progress is never lost if you toggle one off.
          </p>

          <div className="mt-4 space-y-2.5">
            {SOFTWARE_CATALOG.map((sw) => {
              const selected = state.selectedSoftware.includes(sw.id);
              return (
                <button
                  key={sw.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleSoftware(sw.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition ${
                    selected
                      ? 'border-[#F2613F] bg-[#0C0C0C]/65'
                      : 'border-[#9B3922]/50 bg-[#0C0C0C]/30 opacity-75 hover:opacity-100'
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold text-[#FFF3E6]">{sw.name}</div>
                    <div className="text-xs text-[#FFF3E6]/70">{sw.tagline}</div>
                  </div>
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
                      selected
                        ? 'border-[#F2613F] bg-[#F2613F] text-[#0C0C0C]'
                        : 'border-[#9B3922] text-transparent'
                    }`}
                  >
                    <Check className="h-4 w-4 stroke-[3]" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-[#9B3922]/65 bg-[#481E14] p-5 sm:p-6">
          <h2 className="font-display text-xl font-bold text-[#FFF3E6]">Daily Practice Reminder</h2>
          <p className="mt-1 text-xs text-[#FFF3E6]/75">
            Pick your daily practice hour. Uses browser notifications when allowed, or an in-app banner if blocked.
          </p>

          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label htmlFor="reminder-time-input" className="text-sm font-semibold text-[#FFF3E6]">
                Reminder Time
              </label>
              <input
                id="reminder-time-input"
                type="time"
                value={state.reminderTime}
                onChange={(e) => onUpdateReminder(e.target.value, state.notificationsEnabled)}
                className="min-h-[44px] rounded-xl border border-[#9B3922] bg-[#0C0C0C] px-3 py-2 font-mono text-sm text-[#FFF3E6] focus:border-[#F2613F] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => void handleToggleNotifications()}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  state.notificationsEnabled && permissionState === 'granted'
                    ? 'border border-[#F2613F] bg-[#0C0C0C]/70 text-[#FFF3E6]'
                    : 'bg-[#F2613F] text-[#0C0C0C]'
                }`}
              >
                <Bell className="h-4 w-4" />
                <span>
                  {state.notificationsEnabled && permissionState === 'granted'
                    ? 'Notifications On (Pause)'
                    : 'Enable Daily Notifications'}
                </span>
              </button>

              {permissionState === 'granted' && (
                <button
                  type="button"
                  onClick={() => void handleSendTest()}
                  className="min-h-[44px] rounded-xl border border-[#9B3922] bg-[#0C0C0C]/45 px-3.5 py-2 text-xs font-semibold text-[#FFF3E6] hover:border-[#F2613F]"
                >
                  Send Test
                </button>
              )}
            </div>

            {notifFeedback && (
              <p className="text-xs leading-relaxed text-[#FFF3E6]/85">{notifFeedback}</p>
            )}
          </div>
        </div>
      </section>

      {/* Install App & Reset Data */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#9B3922]/55 bg-[#481E14]/75 p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <h2 className="font-display text-lg font-bold text-[#FFF3E6]">App &amp; Local Storage</h2>
          <p className="mt-1 text-xs text-[#FFF3E6]/75">
            Install Embr on your phone or laptop for offline access, or reset local progress to start fresh.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <PWAInstallButton variant="panel" />

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#9B3922] px-4 py-2 text-xs font-semibold text-[#FFF3E6]/85 transition hover:border-[#F2613F] hover:text-[#FFF3E6]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset Progress</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="min-h-[44px] rounded-xl bg-[#F2613F] px-4 py-2 text-xs font-bold text-[#0C0C0C]"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[44px] rounded-xl border border-[#9B3922] px-3 py-2 text-xs font-semibold text-[#FFF3E6]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
