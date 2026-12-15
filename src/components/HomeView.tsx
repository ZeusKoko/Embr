import React, { useState } from 'react';
import { Award, BellRing, Check, ChevronRight, Clock, Image as ImageIcon, Sparkles } from 'lucide-react';
import { getSoftwareMeta } from '../data/software';
import type { EmbrUserState, PracticeBlock, PracticeTask, SoftwareId, WeeklyProject } from '../types/embr';
import {
  QUICK_CHECKIN_POINTS,
  calculateDailyStreak,
  calculateTotalPoints,
  getActiveWeeklyProject,
  getBlockDateWindow,
  getBlockProgress,
  getCurrentBlockForSoftware,
  getCurrentSundayDeadline,
  getLevelForPoints,
  getSoftwareProgress,
  getWeekStripDays,
  toLocalDateKey,
} from '../utils/gamification';
import { AnimatedCounter } from './AnimatedCounter';
import { FlameGlyph } from './EmbrLogo';

interface HomeViewProps {
  state: EmbrUserState;
  onOpenTask: (task: PracticeTask, block: PracticeBlock) => void;
  onQuickCheckIn: () => void;
  onOpenWeeklyProject: (project: WeeklyProject) => void;
  onDismissNudge: () => void;
  onGoToPlan: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  state,
  onOpenTask,
  onQuickCheckIn,
  onOpenWeeklyProject,
  onDismissNudge,
  onGoToPlan,
}) => {
  const [focusedSoftware, setFocusedSoftware] = useState<SoftwareId>(
    state.selectedSoftware[0] || 'photoshop'
  );

  const activeSoftware: SoftwareId = state.selectedSoftware.includes(focusedSoftware)
    ? focusedSoftware
    : state.selectedSoftware[0] || 'photoshop';

  const currentBlock = getCurrentBlockForSoftware(activeSoftware, state);
  const blockProgress = currentBlock ? getBlockProgress(currentBlock, state) : null;
  const blockDates = currentBlock
    ? getBlockDateWindow(state.startDateIso, currentBlock.order)
    : null;

  const totalPoints = calculateTotalPoints(state);
  const levelInfo = getLevelForPoints(totalPoints);
  const streakInfo = calculateDailyStreak(state);
  const weekDays = getWeekStripDays(state);
  const weeklyProject = getActiveWeeklyProject(state);
  const weeklyCompletion = state.weeklyCompletions[weeklyProject.id];
  const sundayDeadline = getCurrentSundayDeadline();
  const todayKey = toLocalDateKey();

  const showInAppNudge =
    !state.notificationsEnabled &&
    streakInfo.atRiskToday &&
    state.lastNudgeDismissedDate !== todayKey;

  return (
    <div className="space-y-6">
      {/* Top Hero Row: Streak + Points/Level */}
      <section className="grid gap-4 md:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-[#9B3922]/65 bg-[#481E14] p-5 md:col-span-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#9B3922] bg-[#0C0C0C] shadow-[0_0_20px_rgba(242,97,63,0.2)]">
                <FlameGlyph active={streakInfo.currentStreak > 0 || streakInfo.completedToday} className="h-8 w-8" />
              </div>
              <div>
                <div className="flex items-baseline gap-2">
                  <span
                    data-testid="streak-count"
                    className="font-display text-3xl font-extrabold text-[#F2613F] tabular-nums"
                  >
                    {streakInfo.currentStreak}
                  </span>
                  <span className="text-sm font-semibold text-[#FFF3E6]">
                    {streakInfo.currentStreak === 1 ? 'day streak' : 'day streak'}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#FFF3E6]/75">
                  {streakInfo.completedToday
                    ? 'Today is logged. Flame kept alive.'
                    : 'Complete a task or log a quick check-in today.'}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#9B3922]/40 pt-4">
            <span className="text-xs text-[#FFF3E6]/75">
              Practiced without finishing a full task?
            </span>
            <button
              type="button"
              disabled={streakInfo.completedToday}
              onClick={onQuickCheckIn}
              className={`min-h-[40px] shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition whitespace-nowrap ${
                streakInfo.completedToday
                  ? 'border border-[#9B3922]/50 bg-[#0C0C0C]/40 text-[#FFF3E6]/65 cursor-default'
                  : 'bg-[#F2613F] text-[#0C0C0C] shadow-[0_0_16px_rgba(242,97,63,0.28)] hover:brightness-110 active:scale-[0.98]'
              }`}
            >
              {streakInfo.completedToday ? 'Checked In Today' : `Quick Check-In (+${QUICK_CHECKIN_POINTS} pts)`}
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#9B3922]/65 bg-[#481E14] p-5 md:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#FFF3E6]/75">
                Level {levelInfo.current.level} · {levelInfo.current.tagline}
              </p>
              <h1 className="mt-1 font-display text-2xl font-extrabold text-[#FFF3E6] sm:text-3xl">
                {levelInfo.current.title}
              </h1>
            </div>

            <div className="text-right">
              <div className="text-xs text-[#FFF3E6]/75">Total Points</div>
              <div data-testid="points-total" className="font-display text-3xl font-extrabold text-[#F2613F] tabular-nums">
                <AnimatedCounter value={totalPoints} className="font-display" />
              </div>
            </div>
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between text-xs text-[#FFF3E6]/80">
              <span>
                {levelInfo.next
                  ? `Progress to ${levelInfo.next.title}`
                  : 'Top rank reached'}
              </span>
              <span className="font-mono tabular-nums">
                {levelInfo.next ? `${levelInfo.pointsToNext} pts left` : 'Max Level'}
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#0C0C0C]">
              <div
                className="h-full rounded-full bg-[#F2613F] shadow-[0_0_12px_rgba(242,97,63,0.6)] transition-all duration-500 ease-out"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Gentle In-App Streak Nudge when notifications aren't enabled */}
      {showInAppNudge && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F2613F]/75 bg-[#481E14] px-4 py-3.5 shadow-[0_0_24px_rgba(242,97,63,0.18)]"
        >
          <div className="flex items-center gap-3">
            <BellRing className="h-5 w-5 shrink-0 text-[#F2613F]" />
            <p className="text-sm text-[#FFF3E6]">
              Your <strong className="font-mono">{streakInfo.currentStreak}-day</strong> streak is waiting on today&apos;s session. Even 10 minutes of practice keeps it glowing.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onQuickCheckIn}
              className="min-h-[40px] rounded-xl bg-[#F2613F] px-3.5 py-1.5 text-xs font-bold text-[#0C0C0C]"
            >
              Log Check-In
            </button>
            <button
              type="button"
              onClick={onDismissNudge}
              className="min-h-[40px] rounded-xl px-3 py-1.5 text-xs font-medium text-[#FFF3E6]/75 hover:text-[#FFF3E6]"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Dominant Focal Anchor: Current Three-Day Block */}
      <section className="rounded-2xl border border-[#9B3922]/75 bg-[#481E14] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#FFF3E6]/80">
              <span className="whitespace-nowrap">Current Three-Day Block</span>
              {currentBlock && blockDates && (
                <span className="inline-flex items-center gap-2 whitespace-nowrap">
                  <span aria-hidden="true">·</span>
                  <span>Block {currentBlock.order} of 6</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-[#FF9378]">{blockDates.label}</span>
                </span>
              )}
            </div>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-[#FFF3E6] sm:text-3xl">
              {currentBlock ? currentBlock.theme : 'All blocks complete'}
            </h2>
          </div>

          {state.selectedSoftware.length > 1 && (
            <div className="flex items-center gap-1 rounded-xl bg-[#0C0C0C]/70 p-1 self-start sm:self-auto">
              {state.selectedSoftware.map((swId) => {
                const meta = getSoftwareMeta(swId);
                if (!meta) return null;
                const active = swId === activeSoftware;
                return (
                  <button
                    key={swId}
                    type="button"
                    onClick={() => setFocusedSoftware(swId)}
                    className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#F2613F] text-[#0C0C0C]'
                        : 'text-[#FFF3E6]/80 hover:text-[#FFF3E6]'
                    }`}
                  >
                    {meta.shortName}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {currentBlock && blockProgress ? (
          <>
            <p className="mt-2 max-w-2xl text-sm text-[#FFF3E6]/85">
              {currentBlock.summary}
            </p>

            {/* Block progress bar */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs text-[#FFF3E6]/80">
                <span>
                  {blockProgress.completedCount} of {blockProgress.totalCount} tasks done
                </span>
                <span className="font-mono tabular-nums text-[#F2613F]">
                  {blockProgress.percent}%
                </span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#0C0C0C]">
                <div
                  className="h-full rounded-full bg-[#F2613F] transition-all duration-500 ease-out"
                  style={{ width: `${blockProgress.percent}%` }}
                />
              </div>
            </div>

            {/* Task Checklist */}
            <div className="mt-5 divide-y divide-[#9B3922]/40 border-t border-[#9B3922]/40">
              {currentBlock.tasks.map((task) => {
                const comp = state.completions[task.id];
                const isDone = Boolean(comp);

                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => onOpenTask(task, currentBlock)}
                    className="group flex w-full items-center gap-4 py-4 text-left transition hover:bg-[#0C0C0C]/20 sm:px-2 sm:rounded-xl"
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition ${
                        isDone
                          ? 'border-[#F2613F] bg-[#F2613F] text-[#0C0C0C]'
                          : 'border-[#9B3922] bg-[#0C0C0C]/50 text-transparent group-hover:border-[#F2613F]'
                      }`}
                    >
                      <Check className="h-4 w-4 stroke-[3]" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-sm font-semibold sm:text-base ${
                            isDone ? 'text-[#FFF3E6]/70 line-through' : 'text-[#FFF3E6]'
                          }`}
                        >
                          {task.title}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#FFF3E6]/70">
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                          <Clock className="h-3 w-3" />
                          {task.estimatedMinutes}m
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{task.resourceIds.length} resources</span>
                        {comp?.note && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="truncate max-w-[220px] text-[#FFF3E6]/85">
                              &ldquo;{comp.note}&rdquo;
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {comp?.proofImageDataUrl ? (
                      <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-[#9B3922] bg-[#0C0C0C]">
                        <img
                          src={comp.proofImageDataUrl}
                          alt={`Proof thumbnail for ${task.title}`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <span className="hidden items-center gap-1 text-xs text-[#FFF3E6]/60 sm:inline-flex">
                        <ImageIcon className="h-3.5 w-3.5" />
                        <span>{isDone ? 'Add proof' : 'Open'}</span>
                      </span>
                    )}

                    <ChevronRight className="h-5 w-5 shrink-0 text-[#FFF3E6]/60 transition group-hover:translate-x-0.5 group-hover:text-[#F2613F]" />
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#9B3922]/40 pt-4 text-xs text-[#FFF3E6]/75">
              <span>
                Finish all tasks on time with photo proof for +95 bonus points.
              </span>
              <button
                type="button"
                onClick={onGoToPlan}
                className="font-semibold text-[#FF9378] hover:underline whitespace-nowrap"
              >
                View all 6 blocks
              </button>
            </div>
          </>
        ) : (
          <div className="mt-4 text-sm text-[#FFF3E6]/80">
            You&apos;ve finished every block in this track. Check your Plan to review notes or revisit tasks.
          </div>
        )}
      </section>

      {/* Bottom Split: Weekly Calendar + Software Progress & Project of the Week */}
      <section className="grid gap-4 lg:grid-cols-12">
        {/* Left: Week Activity + Overall Software Progress */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-2xl border border-[#9B3922]/60 bg-[#481E14] p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-[#FFF3E6]">This Week</h3>
              <span className="text-xs text-[#FFF3E6]/75">
                {weekDays.filter((d) => d.isCompleted).length} of 7 days active
              </span>
            </div>

            <div className="mt-4 grid grid-cols-7 gap-2">
              {weekDays.map((day) => (
                <div
                  key={day.dateKey}
                  className={`flex flex-col items-center justify-center rounded-xl border py-2.5 text-center transition ${
                    day.isCompleted
                      ? 'border-[#F2613F] bg-[#F2613F] text-[#0C0C0C] shadow-[0_0_14px_rgba(242,97,63,0.28)]'
                      : day.isToday
                      ? 'border-[#F2613F]/80 bg-[#0C0C0C]/65 text-[#FFF3E6]'
                      : 'border-[#9B3922]/45 bg-[#0C0C0C]/40 text-[#FFF3E6]/70'
                  }`}
                >
                  <span className="text-[11px] font-medium">{day.dayShort}</span>
                  <span className="mt-0.5 font-mono text-sm font-bold tabular-nums">{day.dayNum}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#9B3922]/60 bg-[#481E14] p-5">
            <h3 className="font-display text-lg font-bold text-[#FFF3E6]">Software Progress</h3>
            <div className="mt-4 space-y-4">
              {state.selectedSoftware.map((swId) => {
                const meta = getSoftwareMeta(swId);
                if (!meta) return null;
                const prog = getSoftwareProgress(swId, state);
                return (
                  <div key={swId}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-[#FFF3E6]">{meta.name}</span>
                      <span className="font-mono text-xs text-[#FFF3E6]/80 tabular-nums">
                        {prog.completedTasks}/{prog.totalTasks} tasks · {prog.percent}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#0C0C0C]">
                      <div
                        className="h-full rounded-full bg-[#F2613F] transition-all duration-500 ease-out"
                        style={{ width: `${prog.percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Project of the Week */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#9B3922]/75 bg-[#481E14] p-5 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs text-[#FFF3E6]/80">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#FF9378]">
                <Sparkles className="h-3.5 w-3.5" />
                Project of the Week
              </span>
              <span>{sundayDeadline.label}</span>
            </div>

            <h3 className="mt-2 font-display text-xl font-bold text-[#FFF3E6]">
              {weeklyProject.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#FFF3E6]/85">
              {weeklyProject.brief}
            </p>

            <div className="mt-4 flex items-center gap-2 text-xs text-[#FFF3E6]/80">
              <Award className="h-4 w-4 text-[#F2613F]" />
              <span>
                +{weeklyProject.bonusPoints} bonus pts · Unlocks {weeklyProject.badgeTitle}
              </span>
            </div>
          </div>

          <div className="mt-5 border-t border-[#9B3922]/40 pt-4">
            <button
              type="button"
              onClick={() => onOpenWeeklyProject(weeklyProject)}
              className={`min-h-[48px] w-full rounded-xl px-4 py-2.5 text-sm font-bold transition active:scale-[0.98] ${
                weeklyCompletion
                  ? 'border border-[#F2613F] bg-[#0C0C0C]/55 text-[#FFF3E6] hover:bg-[#0C0C0C]/80'
                  : 'bg-[#F2613F] text-[#0C0C0C] shadow-[0_0_20px_rgba(242,97,63,0.28)] hover:brightness-110'
              }`}
            >
              {weeklyCompletion ? 'Submitted · View or Update Piece' : 'Submit Weekly Project'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
