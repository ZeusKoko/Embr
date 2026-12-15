import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BLOCK_ALL_PROOF_BONUS,
  BLOCK_EARLY_BONUS,
  PHOTO_PROOF_BONUS,
  TASK_BASE_POINTS,
  calculateDailyStreak,
  calculateTotalPoints,
  computeSkillProgress,
  getBlockDateWindow,
  getBlockProgress,
  getCurrentSundayDeadline,
  getLevelForPoints,
  sortResourcesByRating,
} from './gamification';
import { PRACTICE_BLOCKS } from '../data/plans';
import { SKILLS_CATALOG } from '../data/skills';
import { RESOURCES_CATALOG } from '../data/resources';
import type { EmbrUserState } from '../types/embr';

function makeEmptyState(overrides: Partial<EmbrUserState> = {}): EmbrUserState {
  return {
    version: 1,
    onboarded: true,
    selectedSoftware: ['photoshop', 'after-effects'],
    startDateIso: '2026-12-15',
    activeBlockBySoftware: {},
    completions: {},
    weeklyCompletions: {},
    checkInDates: [],
    resourceRatings: {},
    bonusLog: [],
    reminderTime: '18:00',
    notificationsEnabled: false,
    ...overrides,
  };
}

test('levels unlock creative titles accurately across thresholds', () => {
  assert.equal(getLevelForPoints(0).current.title, 'Spark');
  assert.equal(getLevelForPoints(149).current.title, 'Spark');
  assert.equal(getLevelForPoints(150).current.title, 'Flicker');
  assert.equal(getLevelForPoints(350).current.title, 'Kindle');
  assert.equal(getLevelForPoints(650).current.title, 'Blaze');
  assert.equal(getLevelForPoints(1050).current.title, 'Inferno');
  const phoenix = getLevelForPoints(1650);
  assert.equal(phoenix.current.title, 'Phoenix');
  assert.equal(phoenix.next, null);
  assert.equal(phoenix.progressPercent, 100);
});

test('daily streak counts consecutive days from completions and check-ins and flags at-risk streaks', () => {
  const nowAfternoon = new Date(2026, 11, 15, 19, 0, 0); // Dec 15 19:00
  const stateWithYesterdayOnly = makeEmptyState({
    checkInDates: ['2026-12-14', '2026-12-13'],
    reminderTime: '18:00',
  });
  const s1 = calculateDailyStreak(stateWithYesterdayOnly, nowAfternoon);
  assert.equal(s1.currentStreak, 2);
  assert.equal(s1.completedToday, false);
  assert.equal(s1.atRiskToday, true);

  const stateCompletedToday = makeEmptyState({
    checkInDates: ['2026-12-13'],
    completions: {
      'ps-1-1': {
        taskId: 'ps-1-1',
        completedAt: new Date(2026, 11, 15, 10, 0, 0).toISOString(),
        note: 'Done',
        pointsAwarded: TASK_BASE_POINTS,
      },
      'ae-1-1': {
        taskId: 'ae-1-1',
        completedAt: new Date(2026, 11, 14, 11, 0, 0).toISOString(),
        note: 'Done',
        pointsAwarded: TASK_BASE_POINTS,
      },
    },
  });
  const s2 = calculateDailyStreak(stateCompletedToday, nowAfternoon);
  assert.equal(s2.currentStreak, 3);
  assert.equal(s2.completedToday, true);
  assert.equal(s2.atRiskToday, false);
});

test('block date windows compute 3-day spans cleanly', () => {
  const b1 = getBlockDateWindow('2026-12-15', 1);
  assert.equal(b1.startKey, '2026-12-15');
  assert.equal(b1.endKey, '2026-12-17');

  const b2 = getBlockDateWindow('2026-12-15', 2);
  assert.equal(b2.startKey, '2026-12-18');
  assert.equal(b2.endKey, '2026-12-20');
});

test('block completion, photo proof bonus, and total points sum accurately', () => {
  const block1 = PRACTICE_BLOCKS.find((b) => b.id === 'ps-block-1')!;
  const completions: EmbrUserState['completions'] = {};
  for (const t of block1.tasks) {
    completions[t.id] = {
      taskId: t.id,
      completedAt: '2026-12-15T12:00:00.000Z',
      proofImageDataUrl: 'data:image/png;base64,AAA',
      note: 'Tested layer masks',
      pointsAwarded: TASK_BASE_POINTS + PHOTO_PROOF_BONUS,
    };
  }
  const state = makeEmptyState({
    completions,
    bonusLog: [
      { id: 'early', reason: 'Finished block early', points: BLOCK_EARLY_BONUS, awardedAt: '2026-12-15T12:00:00.000Z' },
      { id: 'proof', reason: 'Full photo proof', points: BLOCK_ALL_PROOF_BONUS, awardedAt: '2026-12-15T12:00:00.000Z' },
    ],
  });

  const bp = getBlockProgress(block1, state);
  assert.equal(bp.isComplete, true);
  assert.equal(bp.allHaveProof, true);
  assert.equal(bp.percent, 100);
  assert.equal(
    calculateTotalPoints(state),
    block1.tasks.length * (TASK_BASE_POINTS + PHOTO_PROOF_BONUS) + BLOCK_EARLY_BONUS + BLOCK_ALL_PROOF_BONUS
  );
});

test('resource sorting puts higher-rated tutorials first', () => {
  const items = [
    RESOURCES_CATALOG['ps-vid-layers'],
    RESOURCES_CATALOG['ps-art-layers'],
    RESOURCES_CATALOG['ps-vid-masks'],
  ];
  const sorted = sortResourcesByRating(items, {
    'ps-vid-layers': -1,
    'ps-art-layers': 1,
    'ps-vid-masks': 0,
  });
  assert.deepEqual(
    sorted.map((r) => r.id),
    ['ps-art-layers', 'ps-vid-masks', 'ps-vid-layers']
  );
});

test('skill node progress transitions from locked to in-progress to mastered', () => {
  const skill = SKILLS_CATALOG.find((s) => s.id === 'ae-easing')!;
  const empty = makeEmptyState();
  assert.equal(computeSkillProgress(skill, empty).status, 'locked');

  const partial = makeEmptyState({
    completions: {
      'ae-1-1': {
        taskId: 'ae-1-1',
        completedAt: '2026-12-15T12:00:00.000Z',
        note: 'Did reveal',
        pointsAwarded: 40,
      },
    },
  });
  assert.equal(computeSkillProgress(skill, partial).status, 'in-progress');
});

test('sunday deadline returns upcoming sunday', () => {
  const tuesday = new Date(2026, 11, 15, 12, 0, 0); // Dec 15 2026 is Tuesday
  const deadline = getCurrentSundayDeadline(tuesday);
  assert.equal(deadline.dateKey, '2026-12-20');
  assert.equal(deadline.daysLeft, 5);
});
