import React, { useState } from 'react';
import { Check, ChevronRight, FileText, Layers } from 'lucide-react';
import { PRACTICE_BLOCKS } from '../data/plans';
import { getSoftwareMeta } from '../data/software';
import type { EmbrUserState, PracticeBlock, PracticeTask, SoftwareId } from '../types/embr';
import {
  getBlockDateWindow,
  getBlockProgress,
  getCurrentBlockForSoftware,
} from '../utils/gamification';

interface PlanViewProps {
  state: EmbrUserState;
  onOpenTask: (task: PracticeTask, block: PracticeBlock) => void;
  onSetActiveBlock: (softwareId: SoftwareId, blockId: string) => void;
  onGoToProfile: () => void;
}

export const PlanView: React.FC<PlanViewProps> = ({
  state,
  onOpenTask,
  onSetActiveBlock,
  onGoToProfile,
}) => {
  const [selectedFilter, setSelectedFilter] = useState<SoftwareId>(
    state.selectedSoftware[0] || 'photoshop'
  );

  const activeFilter = state.selectedSoftware.includes(selectedFilter)
    ? selectedFilter
    : state.selectedSoftware[0] || 'photoshop';

  const blocks = PRACTICE_BLOCKS.filter((b) => b.softwareId === activeFilter).sort(
    (a, b) => a.order - b.order
  );
  const currentFocusBlock = getCurrentBlockForSoftware(activeFilter, state);

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-[#FFF3E6]/75">
            Four-Week Roadmap · Three-Day Blocks
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-[#FFF3E6]">
            Practice Plan
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-[#481E14]/70 p-1 border border-[#9B3922]/55 self-start sm:self-auto">
          {state.selectedSoftware.map((swId) => {
            const meta = getSoftwareMeta(swId);
            if (!meta) return null;
            const active = swId === activeFilter;
            return (
              <button
                key={swId}
                type="button"
                onClick={() => setSelectedFilter(swId)}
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

      {blocks.length === 0 ? (
        <div className="rounded-2xl border border-[#9B3922]/60 bg-[#481E14] p-8 text-center">
          <Layers className="mx-auto h-10 w-10 text-[#F2613F]" />
          <h2 className="mt-3 font-display text-xl font-bold text-[#FFF3E6]">
            No practice blocks selected
          </h2>
          <p className="mt-1 text-sm text-[#FFF3E6]/75">
            Choose Photoshop or After Effects in Profile settings to load your three-day plan.
          </p>
          <button
            type="button"
            onClick={onGoToProfile}
            className="mt-5 min-h-[44px] rounded-xl bg-[#F2613F] px-5 py-2 text-sm font-bold text-[#0C0C0C]"
          >
            Choose Software
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {blocks.map((block) => {
            const bp = getBlockProgress(block, state);
            const dates = getBlockDateWindow(state.startDateIso, block.order);
            const isCurrentFocus = currentFocusBlock?.id === block.id;
            const blockNotes = block.tasks
              .map((t) => ({ taskTitle: t.title, note: state.completions[t.id]?.note?.trim() }))
              .filter((entry): entry is { taskTitle: string; note: string } => Boolean(entry.note));

            return (
              <article
                key={block.id}
                className={`rounded-2xl border p-5 sm:p-6 transition ${
                  isCurrentFocus
                    ? 'border-[#F2613F] bg-[#481E14] shadow-[0_0_24px_rgba(242,97,63,0.16)]'
                    : 'border-[#9B3922]/60 bg-[#481E14]/80'
                }`}
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#FFF3E6]/80">
                      <span>Block {block.order}</span>
                      <span aria-hidden="true">·</span>
                      <span>{block.level}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-[#FF9378]">{dates.label}</span>
                      {isCurrentFocus && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#FF9378]">Active Focus</span>
                        </>
                      )}
                    </div>
                    <h2 className="mt-1 font-display text-xl font-bold text-[#FFF3E6] sm:text-2xl">
                      {block.theme}
                    </h2>
                    <p className="mt-1 text-sm text-[#FFF3E6]/80">{block.summary}</p>
                  </div>

                  <div className="flex items-center gap-3 self-start">
                    {!isCurrentFocus && (
                      <button
                        type="button"
                        onClick={() => onSetActiveBlock(block.softwareId, block.id)}
                        className="min-h-[40px] rounded-xl border border-[#9B3922] bg-[#0C0C0C]/45 px-3.5 py-1.5 text-xs font-semibold text-[#FFF3E6] transition hover:border-[#F2613F] whitespace-nowrap"
                      >
                        Focus on Home
                      </button>
                    )}
                    <span className="font-mono text-sm font-bold text-[#F2613F] tabular-nums">
                      {bp.completedCount}/{bp.totalCount}
                    </span>
                  </div>
                </div>

                {/* Animated Progress Bar */}
                <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#0C0C0C]">
                  <div
                    className="h-full rounded-full bg-[#F2613F] transition-all duration-500 ease-out"
                    style={{ width: `${bp.percent}%` }}
                  />
                </div>

                {/* Tasks */}
                <div className="mt-4 divide-y divide-[#9B3922]/35 border-t border-[#9B3922]/35">
                  {block.tasks.map((task) => {
                    const comp = state.completions[task.id];
                    const isDone = Boolean(comp);

                    return (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => onOpenTask(task, block)}
                        className="group flex w-full items-center gap-3.5 py-3.5 text-left transition hover:bg-[#0C0C0C]/20 sm:px-2 sm:rounded-lg"
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition ${
                            isDone
                              ? 'border-[#F2613F] bg-[#F2613F] text-[#0C0C0C]'
                              : 'border-[#9B3922] bg-[#0C0C0C]/50 text-transparent group-hover:border-[#F2613F]'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                        </span>

                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-sm font-semibold ${
                              isDone ? 'text-[#FFF3E6]/70 line-through' : 'text-[#FFF3E6]'
                            }`}
                          >
                            {task.title}
                          </p>
                          <p className="mt-0.5 text-xs text-[#FFF3E6]/70 font-mono tabular-nums">
                            ~{task.estimatedMinutes} min · {task.resourceIds.length} resources
                          </p>
                        </div>

                        {comp?.proofImageDataUrl && (
                          <img
                            src={comp.proofImageDataUrl}
                            alt={`Proof for ${task.title}`}
                            className="h-10 w-14 shrink-0 rounded-md border border-[#9B3922] object-cover"
                          />
                        )}

                        <ChevronRight className="h-4 w-4 shrink-0 text-[#FFF3E6]/55 group-hover:text-[#F2613F]" />
                      </button>
                    );
                  })}
                </div>

                {/* Block Summary Reflection Notes */}
                {blockNotes.length > 0 && (
                  <div className="mt-4 border-t border-[#9B3922]/45 pt-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#FF9378]">
                      <FileText className="h-3.5 w-3.5" />
                      <span>Block Reflection Notes ({blockNotes.length})</span>
                    </div>
                    <ul className="mt-2.5 space-y-2">
                      {blockNotes.map((entry) => (
                        <li
                          key={entry.taskTitle}
                          className="rounded-xl bg-[#0C0C0C]/45 px-3.5 py-2.5 text-xs leading-relaxed text-[#FFF3E6]/85"
                        >
                          <span className="font-semibold text-[#FFF3E6]">{entry.taskTitle}: </span>
                          <span>{entry.note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
