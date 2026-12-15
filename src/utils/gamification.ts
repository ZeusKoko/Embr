import { PRACTICE_BLOCKS, WEEKLY_PROJECTS } from '../data/plans';
import { SKILLS_CATALOG } from '../data/skills';
import type {
  EmbrUserState,
  GallerySubmission,
  LevelTier,
  PracticeBlock,
  ResourceItem,
  SkillNode,
  SoftwareId,
  WeeklyProject,
} from '../types/embr';

export const TASK_BASE_POINTS = 40;
export const PHOTO_PROOF_BONUS = 15;
export const BLOCK_EARLY_BONUS = 50;
export const BLOCK_ALL_PROOF_BONUS = 45;
export const QUICK_CHECKIN_POINTS = 10;

export const LEVEL_TIERS: LevelTier[] = [
  { level: 1, title: 'Spark', minPoints: 0, maxPoints: 149, tagline: 'First light on the canvas' },
  { level: 2, title: 'Flicker', minPoints: 150, maxPoints: 349, tagline: 'Finding daily rhythm' },
  { level: 3, title: 'Kindle', minPoints: 350, maxPoints: 649, tagline: 'Building real studio habits' },
  { level: 4, title: 'Blaze', minPoints: 650, maxPoints: 1049, tagline: 'Consistent creative momentum' },
  { level: 5, title: 'Inferno', minPoints: 1050, maxPoints: 1599, tagline: 'Sharp craft under deadlines' },
  { level: 6, title: 'Phoenix', minPoints: 1600, maxPoints: null, tagline: 'Internship-ready motion & design' },
];

export function toLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseLocalDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function addDays(dateKey: string, days: number): string {
  const dt = parseLocalDateKey(dateKey);
  dt.setDate(dt.getDate() + days);
  return toLocalDateKey(dt);
}

export function formatShortDate(dateKey: string): string {
  const dt = parseLocalDateKey(dateKey);
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function getBlockDateWindow(startDateIso: string, blockOrder: number): {
  startKey: string;
  endKey: string;
  label: string;
} {
  const offset = Math.max(0, blockOrder - 1) * 3;
  const startKey = addDays(startDateIso, offset);
  const endKey = addDays(startKey, 2);
  return {
    startKey,
    endKey,
    label: `${formatShortDate(startKey)} – ${formatShortDate(endKey)}`,
  };
}

export function getCurrentSundayDeadline(now: Date = new Date()): {
  dateKey: string;
  label: string;
  daysLeft: number;
} {
  const dayOfWeek = now.getDay(); // 0 = Sunday, 1 = Mon ... 6 = Sat
  const daysUntilSunday = dayOfWeek === 0 ? 0 : 7 - dayOfWeek;
  const sunday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysUntilSunday);
  const dateKey = toLocalDateKey(sunday);
  const label =
    daysUntilSunday === 0
      ? 'Due tonight (Sunday)'
      : `Due Sun, ${formatShortDate(dateKey)}`;
  return { dateKey, label, daysLeft: daysUntilSunday };
}

export function getActiveDatesSet(state: EmbrUserState): Set<string> {
  const set = new Set<string>();
  for (const dateKey of state.checkInDates) {
    set.add(dateKey);
  }
  for (const c of Object.values(state.completions)) {
    if (c.completedAt) {
      set.add(toLocalDateKey(new Date(c.completedAt)));
    }
  }
  for (const w of Object.values(state.weeklyCompletions)) {
    if (w.completedAt) {
      set.add(toLocalDateKey(new Date(w.completedAt)));
    }
  }
  return set;
}

export function calculateDailyStreak(state: EmbrUserState, now: Date = new Date()): {
  currentStreak: number;
  completedToday: boolean;
  atRiskToday: boolean;
} {
  const activeDates = getActiveDatesSet(state);
  const todayKey = toLocalDateKey(now);
  const yesterdayKey = addDays(todayKey, -1);
  const completedToday = activeDates.has(todayKey);

  if (!completedToday && !activeDates.has(yesterdayKey)) {
    return { currentStreak: 0, completedToday: false, atRiskToday: false };
  }

  let cursor = completedToday ? todayKey : yesterdayKey;
  let streak = 0;
  while (activeDates.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  const [remH, remM] = (state.reminderTime || '18:00').split(':').map(Number);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const reminderMinutes = (remH || 18) * 60 + (remM || 0);
  const atRiskToday = !completedToday && streak > 0 && nowMinutes >= Math.min(reminderMinutes, 15 * 60);

  return {
    currentStreak: streak,
    completedToday,
    atRiskToday,
  };
}

export function calculateTotalPoints(state: EmbrUserState): number {
  let total = 0;
  for (const c of Object.values(state.completions)) {
    total += c.pointsAwarded;
  }
  for (const w of Object.values(state.weeklyCompletions)) {
    total += w.pointsAwarded;
  }
  for (const b of state.bonusLog) {
    total += b.points;
  }
  return total;
}

export function getLevelForPoints(points: number): {
  current: LevelTier;
  next: LevelTier | null;
  progressPercent: number;
  pointsToNext: number;
} {
  let current = LEVEL_TIERS[0];
  for (const tier of LEVEL_TIERS) {
    if (points >= tier.minPoints) {
      current = tier;
    }
  }
  const idx = LEVEL_TIERS.findIndex((t) => t.level === current.level);
  const next = idx >= 0 && idx < LEVEL_TIERS.length - 1 ? LEVEL_TIERS[idx + 1] : null;
  if (!next) {
    return { current, next: null, progressPercent: 100, pointsToNext: 0 };
  }
  const span = next.minPoints - current.minPoints;
  const gained = points - current.minPoints;
  const progressPercent = Math.min(100, Math.max(0, Math.round((gained / span) * 100)));
  return {
    current,
    next,
    progressPercent,
    pointsToNext: Math.max(0, next.minPoints - points),
  };
}

export function getBlockProgress(block: PracticeBlock, state: EmbrUserState): {
  completedCount: number;
  totalCount: number;
  percent: number;
  isComplete: boolean;
  allHaveProof: boolean;
} {
  const totalCount = block.tasks.length;
  let completedCount = 0;
  let proofCount = 0;

  for (const task of block.tasks) {
    const comp = state.completions[task.id];
    if (comp) {
      completedCount += 1;
      if (comp.proofImageDataUrl) {
        proofCount += 1;
      }
    }
  }

  const percent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
  return {
    completedCount,
    totalCount,
    percent,
    isComplete: totalCount > 0 && completedCount === totalCount,
    allHaveProof: totalCount > 0 && proofCount === totalCount,
  };
}

export function getSoftwareProgress(softwareId: SoftwareId, state: EmbrUserState): {
  completedTasks: number;
  totalTasks: number;
  completedBlocks: number;
  totalBlocks: number;
  percent: number;
} {
  const blocks = PRACTICE_BLOCKS.filter((b) => b.softwareId === softwareId);
  let totalTasks = 0;
  let completedTasks = 0;
  let completedBlocks = 0;

  for (const block of blocks) {
    const bp = getBlockProgress(block, state);
    totalTasks += bp.totalCount;
    completedTasks += bp.completedCount;
    if (bp.isComplete) {
      completedBlocks += 1;
    }
  }

  return {
    completedTasks,
    totalTasks,
    completedBlocks,
    totalBlocks: blocks.length,
    percent: totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100),
  };
}

export function getCurrentBlockForSoftware(softwareId: SoftwareId, state: EmbrUserState): PracticeBlock | undefined {
  const blocks = PRACTICE_BLOCKS.filter((b) => b.softwareId === softwareId).sort((a, b) => a.order - b.order);
  const explicitId = state.activeBlockBySoftware[softwareId];
  if (explicitId) {
    const found = blocks.find((b) => b.id === explicitId);
    if (found) return found;
  }
  const firstIncomplete = blocks.find((b) => !getBlockProgress(b, state).isComplete);
  return firstIncomplete || blocks[blocks.length - 1];
}

export function getWeekStripDays(state: EmbrUserState, now: Date = new Date()): Array<{
  dateKey: string;
  dayShort: string;
  dayNum: number;
  isToday: boolean;
  isCompleted: boolean;
}> {
  const activeDates = getActiveDatesSet(state);
  const todayKey = toLocalDateKey(now);
  const days: Array<{
    dateKey: string;
    dayShort: string;
    dayNum: number;
    isToday: boolean;
    isCompleted: boolean;
  }> = [];

  // Show Mon–Sun of current week
  const jsDay = now.getDay(); // 0 = Sun
  const mondayOffset = jsDay === 0 ? -6 : 1 - jsDay;
  for (let i = 0; i < 7; i++) {
    const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() + mondayOffset + i);
    const key = toLocalDateKey(dt);
    days.push({
      dateKey: key,
      dayShort: dt.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2),
      dayNum: dt.getDate(),
      isToday: key === todayKey,
      isCompleted: activeDates.has(key),
    });
  }
  return days;
}

export function sortResourcesByRating(
  resources: ResourceItem[],
  ratings: Record<string, -1 | 0 | 1>
): ResourceItem[] {
  return [...resources].sort((a, b) => {
    const ra = ratings[a.id] ?? 0;
    const rb = ratings[b.id] ?? 0;
    return rb - ra;
  });
}

export function computeSkillProgress(
  skill: SkillNode,
  state: EmbrUserState
): {
  completedTasks: number;
  totalTasks: number;
  percent: number;
  status: 'locked' | 'in-progress' | 'mastered';
} {
  const relatedTasks = PRACTICE_BLOCKS.flatMap((b) => b.tasks).filter((t) =>
    t.skillIds.includes(skill.id)
  );
  const totalTasks = relatedTasks.length;
  const completedTasks = relatedTasks.filter((t) => Boolean(state.completions[t.id])).length;
  const percent = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  let status: 'locked' | 'in-progress' | 'mastered' = 'locked';
  if (completedTasks > 0 && completedTasks >= totalTasks) {
    status = 'mastered';
  } else if (completedTasks > 0) {
    status = 'in-progress';
  }
  return { completedTasks, totalTasks, percent, status };
}

export function getSkillsForSoftware(softwareId: SoftwareId): SkillNode[] {
  return SKILLS_CATALOG.filter((s) => s.softwareId === softwareId);
}

export function getActiveWeeklyProject(state: EmbrUserState): WeeklyProject {
  const preferred = state.selectedSoftware[0] || 'after-effects';
  const uncompletedPreferred = WEEKLY_PROJECTS.find(
    (p) => p.softwareId === preferred && !state.weeklyCompletions[p.id]
  );
  if (uncompletedPreferred) return uncompletedPreferred;
  const anyUncompleted = WEEKLY_PROJECTS.find(
    (p) => state.selectedSoftware.includes(p.softwareId) && !state.weeklyCompletions[p.id]
  );
  return anyUncompleted || WEEKLY_PROJECTS.find((p) => p.softwareId === preferred) || WEEKLY_PROJECTS[0];
}

export function getUnlockedBadges(state: EmbrUserState): Array<{
  id: string;
  title: string;
  description: string;
}> {
  const badges: Array<{ id: string; title: string; description: string }> = [];
  const completionCount = Object.keys(state.completions).length;
  const proofCount = Object.values(state.completions).filter((c) => c.proofImageDataUrl).length;
  const { currentStreak } = calculateDailyStreak(state);

  if (completionCount >= 1) {
    badges.push({ id: 'first-spark', title: 'First Spark', description: 'Completed your first practice task' });
  }
  if (proofCount >= 3) {
    badges.push({ id: 'proof-collector', title: 'Proof Keeper', description: 'Uploaded 3 work screenshots' });
  }
  if (currentStreak >= 3) {
    badges.push({ id: 'three-day-flame', title: '3-Day Ember', description: 'Maintained a 3-day practice streak' });
  }

  for (const project of WEEKLY_PROJECTS) {
    if (state.weeklyCompletions[project.id]) {
      badges.push({
        id: project.badgeId,
        title: project.badgeTitle,
        description: `Completed Weekly Project: ${project.title}`,
      });
    }
  }

  for (const block of PRACTICE_BLOCKS) {
    const bp = getBlockProgress(block, state);
    if (bp.isComplete && bp.allHaveProof) {
      badges.push({
        id: `block-proof-${block.id}`,
        title: `${block.theme} Proof`,
        description: `Completed every task with photo proof in Block ${block.order}`,
      });
    }
  }

  return badges;
}

export function getGallerySubmissions(state: EmbrUserState): GallerySubmission[] {
  const items: GallerySubmission[] = [];
  const taskMap = new Map(PRACTICE_BLOCKS.flatMap((b) => b.tasks).map((t) => [t.id, t]));
  const blockMap = new Map(PRACTICE_BLOCKS.map((b) => [b.id, b]));
  const projectMap = new Map(WEEKLY_PROJECTS.map((p) => [p.id, p]));

  for (const comp of Object.values(state.completions)) {
    if (!comp.proofImageDataUrl) continue;
    const task = taskMap.get(comp.taskId);
    if (!task) continue;
    const block = blockMap.get(task.blockId);
    items.push({
      id: `task-${comp.taskId}`,
      kind: 'task',
      softwareId: task.softwareId,
      title: task.title,
      subtitle: block ? `Block ${block.order} · ${block.theme}` : 'Practice Task',
      imageDataUrl: comp.proofImageDataUrl,
      note: comp.note,
      createdAt: comp.completedAt,
    });
  }

  for (const wc of Object.values(state.weeklyCompletions)) {
    if (!wc.proofImageDataUrl) continue;
    const project = projectMap.get(wc.projectId);
    if (!project) continue;
    items.push({
      id: `weekly-${wc.projectId}`,
      kind: 'weekly-project',
      softwareId: project.softwareId,
      title: project.title,
      subtitle: `Project of the Week · ${project.badgeTitle}`,
      imageDataUrl: wc.proofImageDataUrl,
      note: wc.note,
      createdAt: wc.completedAt,
    });
  }

  return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
