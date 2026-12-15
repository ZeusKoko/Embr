export type SoftwareId = string;

export interface SoftwareMeta {
  id: SoftwareId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  badgeCode: string;
}

export type ResourceType = 'youtube' | 'article';

export interface ResourceItem {
  id: string;
  type: ResourceType;
  title: string;
  source: string;
  description: string;
  url: string;
  videoId?: string;
}

export interface PracticeTask {
  id: string;
  blockId: string;
  softwareId: SoftwareId;
  title: string;
  instruction: string;
  estimatedMinutes: number;
  skillIds: string[];
  resourceIds: string[];
}

export interface PracticeBlock {
  id: string;
  softwareId: SoftwareId;
  order: number; // 1-based block index within that software track
  level: 'Beginner' | 'Intermediate';
  theme: string;
  summary: string;
  tasks: PracticeTask[];
}

export interface SkillNode {
  id: string;
  softwareId: SoftwareId;
  name: string;
  description: string;
  prerequisiteIds: string[];
  x: number; // percentage 0-100 on the skill map canvas
  y: number; // percentage 0-100 on the skill map canvas
}

export interface WeeklyProject {
  id: string;
  weekNumber: number;
  softwareId: SoftwareId;
  title: string;
  brief: string;
  deliverables: string[];
  bonusPoints: number;
  badgeId: string;
  badgeTitle: string;
}

export interface TaskCompletion {
  taskId: string;
  completedAt: string; // ISO string
  proofImageDataUrl?: string;
  proofFileName?: string;
  note: string;
  pointsAwarded: number;
}

export interface WeeklyProjectCompletion {
  projectId: string;
  completedAt: string;
  proofImageDataUrl?: string;
  proofFileName?: string;
  note: string;
  pointsAwarded: number;
}

export interface BonusLogEntry {
  id: string;
  reason: string;
  points: number;
  awardedAt: string;
}

export interface GallerySubmission {
  id: string;
  kind: 'task' | 'weekly-project';
  softwareId: SoftwareId;
  title: string;
  subtitle: string;
  imageDataUrl: string;
  note: string;
  createdAt: string;
}

export interface EmbrUserState {
  version: number;
  onboarded: boolean;
  selectedSoftware: SoftwareId[];
  startDateIso: string; // YYYY-MM-DD local date when practice began
  activeBlockBySoftware: Record<SoftwareId, string>;
  completions: Record<string, TaskCompletion>;
  weeklyCompletions: Record<string, WeeklyProjectCompletion>;
  checkInDates: string[]; // YYYY-MM-DD dates for quick practice check-ins
  resourceRatings: Record<string, -1 | 0 | 1>;
  bonusLog: BonusLogEntry[];
  reminderTime: string; // HH:mm (24h)
  notificationsEnabled: boolean;
  lastReminderSentDate?: string;
  lastNudgeDismissedDate?: string;
}

export interface LevelTier {
  level: number;
  title: string;
  minPoints: number;
  maxPoints: number | null;
  tagline: string;
}
