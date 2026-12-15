import React, { useEffect, useRef, useState } from 'react';
import { Camera, CheckCircle2, ImagePlus, Trash2, X } from 'lucide-react';
import { RESOURCES_CATALOG } from '../data/resources';
import { getSoftwareMeta } from '../data/software';
import type { PracticeBlock, PracticeTask, TaskCompletion } from '../types/embr';
import { PHOTO_PROOF_BONUS, TASK_BASE_POINTS, sortResourcesByRating } from '../utils/gamification';
import { compressImageFileToDataUrl } from '../utils/storage';
import { ResourceCard } from './ResourceCard';

interface TaskDetailModalProps {
  task: PracticeTask | null;
  block: PracticeBlock | null;
  completion?: TaskCompletion;
  resourceRatings: Record<string, -1 | 0 | 1>;
  onRateResource: (resourceId: string, nextRating: -1 | 0 | 1) => void;
  onSaveTask: (payload: {
    task: PracticeTask;
    block: PracticeBlock;
    proofImageDataUrl?: string;
    proofFileName?: string;
    note: string;
  }) => void;
  onUncompleteTask: (taskId: string) => void;
  onClose: () => void;
}

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  task,
  block,
  completion,
  resourceRatings,
  onRateResource,
  onSaveTask,
  onUncompleteTask,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'log' | 'resources'>('log');
  const [note, setNote] = useState('');
  const [proofDataUrl, setProofDataUrl] = useState<string | undefined>(undefined);
  const [proofFileName, setProofFileName] = useState<string | undefined>(undefined);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isProcessingImage, setIsProcessingImage] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (task) {
      setNote(completion?.note || '');
      setProofDataUrl(completion?.proofImageDataUrl);
      setProofFileName(completion?.proofFileName);
      setUploadError(null);
      setActiveTab('log');
    }
  }, [task, completion]);

  if (!task || !block) return null;

  const software = getSoftwareMeta(task.softwareId);
  const resources = sortResourcesByRating(
    task.resourceIds.map((id) => RESOURCES_CATALOG[id]).filter(Boolean),
    resourceRatings
  );

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadError(null);
    setIsProcessingImage(true);
    try {
      const compressed = await compressImageFileToDataUrl(file);
      setProofDataUrl(compressed);
      setProofFileName(file.name);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to process image.');
    } finally {
      setIsProcessingImage(false);
    }
  };

  const potentialPoints = TASK_BASE_POINTS + (proofDataUrl ? PHOTO_PROOF_BONUS : 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-[#9B3922] bg-[#481E14] shadow-2xl sm:rounded-3xl">
        {/* Mobile bottom-sheet drag indicator */}
        <div className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-[#9B3922]/80 sm:hidden" aria-hidden="true" />

        <div className="flex items-start justify-between gap-4 border-b border-[#9B3922]/45 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#FFF3E6]/75">
              <span>{software?.shortName}</span>
              <span aria-hidden="true">·</span>
              <span>Block {block.order}: {block.theme}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">~{task.estimatedMinutes} min</span>
            </div>
            <h2 id="task-modal-title" className="mt-1 font-display text-xl font-bold text-[#FFF3E6] sm:text-2xl">
              {task.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close task details"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-[#FFF3E6]/75 transition hover:bg-[#0C0C0C]/35 hover:text-[#FFF3E6]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          <p className="text-sm leading-relaxed text-[#FFF3E6]/90 sm:text-base">
            {task.instruction}
          </p>

          {/* Segmented tabs for Practice Log vs Tutorials/Resources */}
          <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-[#0C0C0C]/65 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('log')}
              className={`min-h-[44px] rounded-lg px-3 py-2 text-sm font-semibold transition whitespace-nowrap ${
                activeTab === 'log'
                  ? 'bg-[#F2613F] text-[#0C0C0C]'
                  : 'text-[#FFF3E6]/80 hover:text-[#FFF3E6]'
              }`}
            >
              Complete &amp; Proof
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('resources')}
              className={`min-h-[44px] rounded-lg px-3 py-2 text-sm font-semibold transition whitespace-nowrap ${
                activeTab === 'resources'
                  ? 'bg-[#F2613F] text-[#0C0C0C]'
                  : 'text-[#FFF3E6]/80 hover:text-[#FFF3E6]'
              }`}
            >
              Resources ({resources.length})
            </button>
          </div>

          {activeTab === 'log' ? (
            <div className="mt-5 space-y-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label className="text-sm font-semibold text-[#FFF3E6]">
                    Attach Photo or Screenshot Proof
                  </label>
                  <span className="font-mono text-xs text-[#F2613F] tabular-nums">
                    +{PHOTO_PROOF_BONUS} bonus pts
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#FFF3E6]/75">
                  Optional, but attaching a screenshot saves it to your Gallery and unlocks full-block proof bonuses.
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  aria-label="Choose photo or screenshot from files"
                />
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileChange}
                  className="hidden"
                  aria-label="Take photo with camera"
                />

                {proofDataUrl ? (
                  <div className="mt-3 overflow-hidden rounded-xl border border-[#9B3922] bg-[#0C0C0C]/60">
                    <div className="relative aspect-video w-full bg-[#0C0C0C]">
                      <img
                        src={proofDataUrl}
                        alt={`Work proof for ${task.title}`}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs">
                      <span className="truncate text-[#FFF3E6]/80">
                        {proofFileName || 'Attached proof'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setProofDataUrl(undefined);
                          setProofFileName(undefined);
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1 font-semibold text-[#F2613F] hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    <button
                      type="button"
                      disabled={isProcessingImage}
                      onClick={() => fileInputRef.current?.click()}
                      className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-dashed border-[#9B3922] bg-[#0C0C0C]/45 px-4 py-3 text-sm font-medium text-[#FFF3E6] transition hover:border-[#F2613F] hover:bg-[#0C0C0C]/70"
                    >
                      <ImagePlus className="h-4 w-4 text-[#F2613F]" />
                      <span>{isProcessingImage ? 'Processing...' : 'Choose Screenshot'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={isProcessingImage}
                      onClick={() => cameraInputRef.current?.click()}
                      className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-dashed border-[#9B3922] bg-[#0C0C0C]/45 px-4 py-3 text-sm font-medium text-[#FFF3E6] transition hover:border-[#F2613F] hover:bg-[#0C0C0C]/70"
                    >
                      <Camera className="h-4 w-4 text-[#F2613F]" />
                      <span>Take Photo</span>
                    </button>
                  </div>
                )}

                {uploadError && (
                  <p role="alert" className="mt-2 text-xs font-medium text-[#F2613F]">
                    {uploadError}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="task-reflection-note" className="block text-sm font-semibold text-[#FFF3E6]">
                  Reflection Note
                </label>
                <p className="mt-1 text-xs text-[#FFF3E6]/75">
                  What clicked, or what tripped you up? All block notes gather in your Plan summary.
                </p>
                <textarea
                  id="task-reflection-note"
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g., Feathering the mask brush to 15% hardness fixed the harsh hair edge..."
                  className="mt-2 w-full rounded-xl border border-[#9B3922]/75 bg-[#0C0C0C]/70 px-3.5 py-2.5 text-sm text-[#FFF3E6] placeholder-[#FFF3E6]/45 focus:border-[#F2613F] focus:outline-none"
                />
              </div>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {resources.length === 0 ? (
                <p className="rounded-xl border border-[#9B3922]/50 bg-[#0C0C0C]/40 p-4 text-sm text-[#FFF3E6]/75">
                  No tutorials linked to this task yet.
                </p>
              ) : (
                resources.map((res) => (
                  <ResourceCard
                    key={res.id}
                    resource={res}
                    rating={resourceRatings[res.id] ?? 0}
                    onRate={onRateResource}
                  />
                ))
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#9B3922]/45 bg-[#0C0C0C]/45 px-5 py-4 sm:px-6">
          {completion ? (
            <button
              type="button"
              onClick={() => {
                onUncompleteTask(task.id);
                onClose();
              }}
              className="min-h-[44px] rounded-xl border border-[#9B3922] px-4 py-2 text-xs font-semibold text-[#FFF3E6]/85 transition hover:border-[#F2613F] hover:text-[#FFF3E6]"
            >
              Mark Incomplete
            </button>
          ) : (
            <span className="font-mono text-xs text-[#FFF3E6]/80 tabular-nums">
              Reward: +{potentialPoints} pts
            </span>
          )}

          <button
            type="button"
            onClick={() => {
              onSaveTask({
                task,
                block,
                proofImageDataUrl: proofDataUrl,
                proofFileName,
                note: note.trim(),
              });
              onClose();
            }}
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#F2613F] px-5 py-2.5 text-sm font-bold text-[#0C0C0C] shadow-[0_0_20px_rgba(242,97,63,0.3)] transition hover:brightness-110 active:scale-[0.98] sm:flex-initial"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{completion ? 'Update Log' : 'Complete Task'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
