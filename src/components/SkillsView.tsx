import React, { useState } from 'react';
import { Check, ChevronRight, Lock, Sparkles } from 'lucide-react';
import { PRACTICE_BLOCKS } from '../data/plans';
import { getSoftwareMeta } from '../data/software';
import type { EmbrUserState, PracticeBlock, PracticeTask, SkillNode, SoftwareId } from '../types/embr';
import { computeSkillProgress, getSkillsForSoftware } from '../utils/gamification';

interface SkillsViewProps {
  state: EmbrUserState;
  onOpenTask: (task: PracticeTask, block: PracticeBlock) => void;
}

export const SkillsView: React.FC<SkillsViewProps> = ({ state, onOpenTask }) => {
  const [selectedSoftware, setSelectedSoftware] = useState<SoftwareId>(
    state.selectedSoftware[0] || 'after-effects'
  );

  const activeSoftware = state.selectedSoftware.includes(selectedSoftware)
    ? selectedSoftware
    : state.selectedSoftware[0] || 'after-effects';

  const skills = getSkillsForSoftware(activeSoftware);
  const [selectedSkillId, setSelectedSkillId] = useState<string>(skills[0]?.id || '');

  const currentSkill: SkillNode | undefined =
    skills.find((s) => s.id === selectedSkillId) || skills[0];

  const skillMap = new Map(skills.map((s) => [s.id, s]));

  const relatedTaskEntries = currentSkill
    ? PRACTICE_BLOCKS.flatMap((block) =>
        block.tasks
          .filter((t) => t.skillIds.includes(currentSkill.id))
          .map((task) => ({ task, block }))
      )
    : [];

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-[#FFF3E6]/75">
            Light up nodes as you complete related practice tasks
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-[#FFF3E6]">
            Skills Map
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#9B3922]/55 bg-[#481E14]/70 p-1 self-start sm:self-auto">
          {state.selectedSoftware.map((swId) => {
            const meta = getSoftwareMeta(swId);
            if (!meta) return null;
            const active = swId === activeSoftware;
            return (
              <button
                key={swId}
                type="button"
                onClick={() => {
                  setSelectedSoftware(swId);
                  const nextSkills = getSkillsForSoftware(swId);
                  if (nextSkills[0]) setSelectedSkillId(nextSkills[0].id);
                }}
                className={`min-h-[40px] rounded-lg px-4 py-1.5 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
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
      </header>

      {skills.length === 0 ? (
        <div className="rounded-2xl border border-[#9B3922]/60 bg-[#481E14] p-8 text-center">
          <Sparkles className="mx-auto h-10 w-10 text-[#F2613F]" />
          <h2 className="mt-3 font-display text-xl font-bold text-[#FFF3E6]">
            No skill tree loaded
          </h2>
          <p className="mt-1 text-sm text-[#FFF3E6]/75">
            Select Photoshop or After Effects in Profile to track your skills.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Interactive Visual Node Canvas */}
          <div className="rounded-2xl border border-[#9B3922]/65 bg-[#481E14] p-4 sm:p-6 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 text-xs text-[#FFF3E6]/75">
              <span>{getSoftwareMeta(activeSoftware)?.name} Skill Graph</span>
              <span>
                {skills.filter((s) => computeSkillProgress(s, state).status !== 'locked').length} of{' '}
                {skills.length} lit
              </span>
            </div>

            {/* Desktop/Tablet Visual Graph */}
            <div className="relative hidden h-[380px] w-full overflow-hidden rounded-xl border border-[#9B3922]/45 bg-[#0C0C0C]/75 sm:block">
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {skills.flatMap((node) =>
                  node.prerequisiteIds.map((preId) => {
                    const pre = skillMap.get(preId);
                    if (!pre) return null;
                    const nodeProg = computeSkillProgress(node, state);
                    const lit = nodeProg.status !== 'locked';
                    return (
                      <line
                        key={`${preId}-${node.id}`}
                        x1={pre.x}
                        y1={pre.y}
                        x2={node.x}
                        y2={node.y}
                        stroke={lit ? '#F2613F' : '#9B3922'}
                        strokeOpacity={lit ? 0.85 : 0.45}
                        strokeWidth={lit ? 0.65 : 0.4}
                        strokeDasharray={lit ? undefined : '1.5 1.5'}
                      />
                    );
                  })
                )}
              </svg>

              {skills.map((node) => {
                const prog = computeSkillProgress(node, state);
                const isSelected = currentSkill?.id === node.id;

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedSkillId(node.id)}
                    style={{ left: `${node.x}%`, top: `${node.y}%` }}
                    className={`group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus-visible:outline-none`}
                  >
                    <span
                      className={`flex h-12 w-12 items-center justify-center rounded-full border-2 font-mono text-xs font-bold transition duration-200 ${
                        prog.status === 'mastered'
                          ? 'border-[#F2613F] bg-[#F2613F] text-[#0C0C0C] shadow-[0_0_24px_rgba(242,97,63,0.65)]'
                          : prog.status === 'in-progress'
                          ? 'border-[#F2613F] bg-[#481E14] text-[#FFF3E6] shadow-[0_0_18px_rgba(242,97,63,0.35)]'
                          : 'border-[#9B3922]/60 bg-[#0C0C0C] text-[#FFF3E6]/50'
                      } ${isSelected ? 'ring-2 ring-[#FFF3E6] ring-offset-2 ring-offset-[#0C0C0C]' : ''}`}
                    >
                      {prog.status === 'mastered' ? (
                        <Check className="h-5 w-5 stroke-[3]" />
                      ) : prog.status === 'in-progress' ? (
                        <span className="tabular-nums">{prog.percent}%</span>
                      ) : (
                        <Lock className="h-4 w-4" />
                      )}
                    </span>
                    <span
                      className={`mt-1.5 max-w-[110px] rounded-md px-1.5 py-0.5 text-center text-[11px] font-semibold leading-tight ${
                        prog.status === 'locked'
                          ? 'text-[#FFF3E6]/60'
                          : 'bg-[#0C0C0C]/85 text-[#FFF3E6]'
                      }`}
                    >
                      {node.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Mobile Vertical Skill Chain */}
            <div className="space-y-2.5 sm:hidden">
              {skills.map((node) => {
                const prog = computeSkillProgress(node, state);
                const isSelected = currentSkill?.id === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedSkillId(node.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition ${
                      isSelected
                        ? 'border-[#F2613F] bg-[#0C0C0C]/80'
                        : 'border-[#9B3922]/50 bg-[#0C0C0C]/45'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
                          prog.status === 'mastered'
                            ? 'border-[#F2613F] bg-[#F2613F] text-[#0C0C0C]'
                            : prog.status === 'in-progress'
                            ? 'border-[#F2613F] bg-[#481E14] text-[#F2613F]'
                            : 'border-[#9B3922]/60 bg-[#0C0C0C] text-[#FFF3E6]/45'
                        }`}
                      >
                        {prog.status === 'mastered' ? (
                          <Check className="h-4 w-4 stroke-[3]" />
                        ) : prog.status === 'in-progress' ? (
                          <Sparkles className="h-4 w-4" />
                        ) : (
                          <Lock className="h-3.5 w-3.5" />
                        )}
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-[#FFF3E6]">{node.name}</div>
                        <div className="text-xs text-[#FFF3E6]/70 font-mono tabular-nums">
                          {prog.completedTasks}/{prog.totalTasks} tasks
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-[#FFF3E6]/50" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Inspector Panel for Selected Skill */}
          {currentSkill && (
            <aside className="rounded-2xl border border-[#9B3922]/65 bg-[#481E14] p-5 lg:col-span-4">
              {(() => {
                const prog = computeSkillProgress(currentSkill, state);
                return (
                  <>
                    <div className="flex items-center justify-between text-xs text-[#FFF3E6]/75">
                      <span>
                        {prog.status === 'mastered'
                          ? 'Mastered'
                          : prog.status === 'in-progress'
                          ? 'In Progress'
                          : 'Locked · Complete a task to ignite'}
                      </span>
                      <span className="font-mono text-[#F2613F] tabular-nums">
                        {prog.completedTasks}/{prog.totalTasks}
                      </span>
                    </div>

                    <h2 className="mt-2 font-display text-2xl font-bold text-[#FFF3E6]">
                      {currentSkill.name}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#FFF3E6]/85">
                      {currentSkill.description}
                    </p>

                    <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#0C0C0C]">
                      <div
                        className="h-full rounded-full bg-[#F2613F] transition-all duration-500 ease-out"
                        style={{ width: `${prog.percent}%` }}
                      />
                    </div>

                    <div className="mt-5 border-t border-[#9B3922]/45 pt-4">
                      <h3 className="text-xs font-semibold text-[#FFF3E6]/80">
                        Tasks That Build This Skill
                      </h3>
                      <div className="mt-2.5 space-y-2">
                        {relatedTaskEntries.map(({ task, block }) => {
                          const done = Boolean(state.completions[task.id]);
                          return (
                            <button
                              key={task.id}
                              type="button"
                              onClick={() => onOpenTask(task, block)}
                              className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#9B3922]/50 bg-[#0C0C0C]/50 px-3.5 py-2.5 text-left text-xs transition hover:border-[#F2613F]"
                            >
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-[#FFF3E6]">
                                  {task.title}
                                </p>
                                <p className="mt-0.5 text-[#FFF3E6]/65">
                                  Block {block.order} · {done ? 'Completed' : 'To do'}
                                </p>
                              </div>
                              <ChevronRight className="h-4 w-4 shrink-0 text-[#F2613F]" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                );
              })()}
            </aside>
          )}
        </div>
      )}
    </div>
  );
};
