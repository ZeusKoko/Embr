import { useEffect, useState } from 'react';
import { CalendarDays, Compass, Flame, Home, Image as ImageIcon, User } from 'lucide-react';
import { EmbrLogo } from './components/EmbrLogo';
import { GalleryView } from './components/GalleryView';
import { HomeView } from './components/HomeView';
import { LevelUpBurstModal } from './components/LevelUpBurstModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OnboardingScreen } from './components/OnboardingScreen';
import { PlanView } from './components/PlanView';
import { ProfileView } from './components/ProfileView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SkillsView } from './components/SkillsView';
import { TaskDetailModal } from './components/TaskDetailModal';
import { WeeklyProjectModal } from './components/WeeklyProjectModal';
import type {
  EmbrUserState,
  LevelTier,
  PracticeBlock,
  PracticeTask,
  SoftwareId,
  WeeklyProject,
} from './types/embr';
import {
  BLOCK_ALL_PROOF_BONUS,
  BLOCK_EARLY_BONUS,
  PHOTO_PROOF_BONUS,
  QUICK_CHECKIN_POINTS,
  TASK_BASE_POINTS,
  calculateDailyStreak,
  calculateTotalPoints,
  getBlockDateWindow,
  getBlockProgress,
  getLevelForPoints,
  toLocalDateKey,
} from './utils/gamification';
import { sendPracticeNotification } from './utils/notifications';
import { clearUserState, createDefaultState, loadUserState, saveUserState } from './utils/storage';

type TabId = 'home' | 'plan' | 'skills' | 'gallery' | 'profile';

const NAV_ITEMS: Array<{ id: TabId; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'plan', label: 'Plan', icon: CalendarDays },
  { id: 'skills', label: 'Skills', icon: Compass },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'profile', label: 'Profile', icon: User },
];

export default function App() {
  const [state, setState] = useState<EmbrUserState>(() => {
    const loaded = loadUserState();
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1' && !loaded.onboarded) {
        return { ...loaded, onboarded: true };
      }
    }
    return loaded;
  });

  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [editingTaskEntry, setEditingTaskEntry] = useState<{
    task: PracticeTask;
    block: PracticeBlock;
  } | null>(null);
  const [editingWeeklyProject, setEditingWeeklyProject] = useState<WeeklyProject | null>(null);
  const [levelUpTier, setLevelUpTier] = useState<LevelTier | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    saveUserState(state);
  }, [state]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Daily browser reminder & gentle streak-at-risk check
  useEffect(() => {
    if (!state.onboarded || !state.notificationsEnabled) return;

    const checkReminder = () => {
      const now = new Date();
      const todayKey = toLocalDateKey(now);
      if (state.lastReminderSentDate === todayKey) return;

      const [remH, remM] = (state.reminderTime || '18:00').split(':').map(Number);
      const nowMinutes = now.getHours() * 60 + now.getMinutes();
      const targetMinutes = (remH || 18) * 60 + (remM || 0);
      if (nowMinutes < targetMinutes) return;

      const streak = calculateDailyStreak(state, now);
      if (streak.completedToday) return;

      const title =
        streak.currentStreak > 0
          ? `Keep your ${streak.currentStreak}-day Embr streak alive`
          : 'Time for your daily creative practice';
      const body =
        streak.currentStreak > 0
          ? 'Even a quick 15-minute session in Photoshop or After Effects keeps your flame glowing.'
          : 'Open Photoshop or After Effects and knock out one step in your current block.';

      void sendPracticeNotification(title, body).then((sent) => {
        if (sent) {
          setState((prev) => ({ ...prev, lastReminderSentDate: todayKey }));
        }
      });
    };

    checkReminder();
    const interval = window.setInterval(checkReminder, 60_000);
    return () => window.clearInterval(interval);
  }, [state]);

  const applyStateWithLevelCheck = (
    updater: (prev: EmbrUserState) => EmbrUserState,
    feedback?: string
  ) => {
    setState((prev) => {
      const prevLevel = getLevelForPoints(calculateTotalPoints(prev)).current.level;
      const next = updater(prev);
      const nextLevelInfo = getLevelForPoints(calculateTotalPoints(next));
      if (nextLevelInfo.current.level > prevLevel) {
        setLevelUpTier(nextLevelInfo.current);
      }
      return next;
    });
    if (feedback) {
      setToastMessage(feedback);
    }
  };

  const handleCompleteOnboarding = (selected: SoftwareId[]) => {
    setState((prev) => ({
      ...prev,
      onboarded: true,
      selectedSoftware: selected,
      startDateIso: prev.startDateIso || toLocalDateKey(),
    }));
  };

  const handleSaveTask = ({
    task,
    block,
    proofImageDataUrl,
    proofFileName,
    note,
  }: {
    task: PracticeTask;
    block: PracticeBlock;
    proofImageDataUrl?: string;
    proofFileName?: string;
    note: string;
  }) => {
    const todayKey = toLocalDateKey();
    const existing = state.completions[task.id];
    const earnedPoints = TASK_BASE_POINTS + (proofImageDataUrl ? PHOTO_PROOF_BONUS : 0);

    applyStateWithLevelCheck((prev) => {
      const nextCompletions = {
        ...prev.completions,
        [task.id]: {
          taskId: task.id,
          completedAt: existing?.completedAt || new Date().toISOString(),
          proofImageDataUrl,
          proofFileName,
          note,
          pointsAwarded: earnedPoints,
        },
      };

      const draftState: EmbrUserState = {
        ...prev,
        completions: nextCompletions,
      };

      const nextBonusLog = [...prev.bonusLog];
      const bp = getBlockProgress(block, draftState);
      const windowDates = getBlockDateWindow(prev.startDateIso, block.order);

      const earlyBonusId = `early-${block.id}`;
      if (
        bp.isComplete &&
        todayKey <= windowDates.endKey &&
        !nextBonusLog.some((b) => b.id === earlyBonusId)
      ) {
        nextBonusLog.push({
          id: earlyBonusId,
          reason: `Completed Block ${block.order} on time`,
          points: BLOCK_EARLY_BONUS,
          awardedAt: new Date().toISOString(),
        });
      }

      const proofBonusId = `proof-${block.id}`;
      if (
        bp.isComplete &&
        bp.allHaveProof &&
        !nextBonusLog.some((b) => b.id === proofBonusId)
      ) {
        nextBonusLog.push({
          id: proofBonusId,
          reason: `Photo proof on every task in Block ${block.order}`,
          points: BLOCK_ALL_PROOF_BONUS,
          awardedAt: new Date().toISOString(),
        });
      }

      return {
        ...draftState,
        bonusLog: nextBonusLog,
      };
    }, existing ? 'Task log updated' : `+${earnedPoints} pts · Task completed`);
  };

  const handleUncompleteTask = (taskId: string) => {
    setState((prev) => {
      const nextCompletions = { ...prev.completions };
      delete nextCompletions[taskId];
      return { ...prev, completions: nextCompletions };
    });
    setToastMessage('Task marked incomplete');
  };

  const handleQuickCheckIn = () => {
    const todayKey = toLocalDateKey();
    if (state.checkInDates.includes(todayKey)) return;

    applyStateWithLevelCheck((prev) => ({
      ...prev,
      checkInDates: [...prev.checkInDates, todayKey],
      bonusLog: [
        ...prev.bonusLog,
        {
          id: `checkin-${todayKey}`,
          reason: 'Daily quick practice check-in',
          points: QUICK_CHECKIN_POINTS,
          awardedAt: new Date().toISOString(),
        },
      ],
    }), `+${QUICK_CHECKIN_POINTS} pts · Daily streak kept alive`);
  };

  const handleSubmitWeeklyProject = ({
    project,
    proofImageDataUrl,
    proofFileName,
    note,
  }: {
    project: WeeklyProject;
    proofImageDataUrl?: string;
    proofFileName?: string;
    note: string;
  }) => {
    const alreadySubmitted = Boolean(state.weeklyCompletions[project.id]);
    applyStateWithLevelCheck(
      (prev) => ({
        ...prev,
        weeklyCompletions: {
          ...prev.weeklyCompletions,
          [project.id]: {
            projectId: project.id,
            completedAt: prev.weeklyCompletions[project.id]?.completedAt || new Date().toISOString(),
            proofImageDataUrl,
            proofFileName,
            note,
            pointsAwarded: project.bonusPoints,
          },
        },
      }),
      alreadySubmitted
        ? 'Weekly project updated'
        : `+${project.bonusPoints} pts · Unlocked ${project.badgeTitle}!`
    );
  };

  const handleRateResource = (resourceId: string, nextRating: -1 | 0 | 1) => {
    setState((prev) => ({
      ...prev,
      resourceRatings: {
        ...prev.resourceRatings,
        [resourceId]: nextRating,
      },
    }));
  };

  const handleSetActiveBlock = (softwareId: SoftwareId, blockId: string) => {
    setState((prev) => ({
      ...prev,
      activeBlockBySoftware: {
        ...prev.activeBlockBySoftware,
        [softwareId]: blockId,
      },
    }));
    setActiveTab('home');
    setToastMessage('Updated Home focus block');
  };

  const handleResetProgress = () => {
    clearUserState();
    const fresh = createDefaultState();
    setState(fresh);
    setActiveTab('home');
  };

  if (!state.onboarded) {
    return (
      <>
        <OnboardingScreen
          initialSelected={state.selectedSoftware}
          onComplete={handleCompleteOnboarding}
        />
        <OfflineIndicator />
      </>
    );
  }

  const totalPoints = calculateTotalPoints(state);
  const streakInfo = calculateDailyStreak(state);

  return (
    <div className="min-h-screen bg-[#0C0C0C] text-[#FFF3E6] md:flex">
      {/* Desktop Side Navigation */}
      <aside className="hidden md:fixed md:inset-y-0 md:left-0 md:flex md:w-60 md:flex-col md:justify-between md:border-r md:border-[#9B3922]/45 md:bg-[#0C0C0C] md:px-4 md:py-6">
        <div>
          <div className="px-2">
            <EmbrLogo size="md" />
          </div>

          <nav aria-label="Primary navigation" className="mt-8 space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-[#481E14] text-[#F2613F] border border-[#9B3922]/75 shadow-[0_0_18px_rgba(242,97,63,0.12)]'
                      : 'border border-transparent text-[#FFF3E6]/75 hover:bg-[#481E14]/45 hover:text-[#FFF3E6]'
                  }`}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span className="whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-[#9B3922]/35 pt-4">
          <div className="flex items-center justify-between px-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-[#FFF3E6]/80">
              <Flame className="h-4 w-4 text-[#F2613F]" />
              <span className="font-mono tabular-nums">{streakInfo.currentStreak}d streak</span>
            </span>
            <span className="font-mono font-bold text-[#F2613F] tabular-nums">
              {totalPoints} pts
            </span>
          </div>
          <div className="px-1">
            <PWAInstallButton variant="compact" />
          </div>
        </div>
      </aside>

      {/* Mobile Top Header (56px compact sticky bar) */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#9B3922]/45 bg-[#0C0C0C]/92 px-4 backdrop-blur-md md:hidden">
        <EmbrLogo size="sm" />
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#FFF3E6] tabular-nums">
            <Flame className="h-4 w-4 text-[#F2613F]" />
            {streakInfo.currentStreak}
          </span>
          <span className="font-mono text-xs font-bold text-[#F2613F] tabular-nums">
            {totalPoints} pts
          </span>
          <PWAInstallButton variant="compact" />
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 pb-24 md:ml-60 md:pb-12">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {activeTab === 'home' && (
            <HomeView
              state={state}
              onOpenTask={(task, block) => setEditingTaskEntry({ task, block })}
              onQuickCheckIn={handleQuickCheckIn}
              onOpenWeeklyProject={(project) => setEditingWeeklyProject(project)}
              onDismissNudge={() =>
                setState((prev) => ({ ...prev, lastNudgeDismissedDate: toLocalDateKey() }))
              }
              onGoToPlan={() => setActiveTab('plan')}
            />
          )}

          {activeTab === 'plan' && (
            <PlanView
              state={state}
              onOpenTask={(task, block) => setEditingTaskEntry({ task, block })}
              onSetActiveBlock={handleSetActiveBlock}
              onGoToProfile={() => setActiveTab('profile')}
            />
          )}

          {activeTab === 'skills' && (
            <SkillsView
              state={state}
              onOpenTask={(task, block) => setEditingTaskEntry({ task, block })}
            />
          )}

          {activeTab === 'gallery' && (
            <GalleryView state={state} onGoToHome={() => setActiveTab('home')} />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              state={state}
              onUpdateSoftware={(selectedSoftware) =>
                setState((prev) => ({ ...prev, selectedSoftware }))
              }
              onUpdateReminder={(reminderTime, notificationsEnabled) =>
                setState((prev) => ({ ...prev, reminderTime, notificationsEnabled }))
              }
              onResetProgress={handleResetProgress}
            />
          )}
        </div>
      </main>

      {/* Mobile Bottom Navigation Bar (64px) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-30 grid h-16 grid-cols-5 items-center border-t border-[#9B3922]/55 bg-[#0C0C0C]/95 backdrop-blur-md md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => setActiveTab(item.id)}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition ${
                isActive ? 'text-[#F2613F]' : 'text-[#FFF3E6]/70 hover:text-[#FFF3E6]'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[11px] font-medium tracking-tight">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals & Feedback */}
      <TaskDetailModal
        task={editingTaskEntry?.task || null}
        block={editingTaskEntry?.block || null}
        completion={editingTaskEntry ? state.completions[editingTaskEntry.task.id] : undefined}
        resourceRatings={state.resourceRatings}
        onRateResource={handleRateResource}
        onSaveTask={handleSaveTask}
        onUncompleteTask={handleUncompleteTask}
        onClose={() => setEditingTaskEntry(null)}
      />

      <WeeklyProjectModal
        project={editingWeeklyProject}
        completion={
          editingWeeklyProject ? state.weeklyCompletions[editingWeeklyProject.id] : undefined
        }
        onSubmit={handleSubmitWeeklyProject}
        onClose={() => setEditingWeeklyProject(null)}
      />

      <LevelUpBurstModal tier={levelUpTier} onClose={() => setLevelUpTier(null)} />

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 right-4 z-40 rounded-xl border border-[#F2613F] bg-[#481E14] px-4 py-2.5 text-xs font-semibold text-[#FFF3E6] shadow-[0_0_24px_rgba(242,97,63,0.3)] md:bottom-6 md:right-6"
        >
          {toastMessage}
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}
