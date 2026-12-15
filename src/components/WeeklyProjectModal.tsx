import React, { useEffect, useRef, useState } from 'react';
import { Award, Camera, CheckCircle2, ImagePlus, Trash2, X } from 'lucide-react';
import { getSoftwareMeta } from '../data/software';
import type { WeeklyProject, WeeklyProjectCompletion } from '../types/embr';
import { getCurrentSundayDeadline } from '../utils/gamification';
import { compressImageFileToDataUrl } from '../utils/storage';

interface WeeklyProjectModalProps {
  project: WeeklyProject | null;
  completion?: WeeklyProjectCompletion;
  onSubmit: (payload: {
    project: WeeklyProject;
    proofImageDataUrl?: string;
    proofFileName?: string;
    note: string;
  }) => void;
  onClose: () => void;
}

export const WeeklyProjectModal: React.FC<WeeklyProjectModalProps> = ({
  project,
  completion,
  onSubmit,
  onClose,
}) => {
  const [note, setNote] = useState('');
  const [proofDataUrl, setProofDataUrl] = useState<string | undefined>(undefined);
  const [proofFileName, setProofFileName] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (project) {
      setNote(completion?.note || '');
      setProofDataUrl(completion?.proofImageDataUrl);
      setProofFileName(completion?.proofFileName);
      setError(null);
    }
  }, [project, completion]);

  if (!project) return null;

  const software = getSoftwareMeta(project.softwareId);
  const deadline = getCurrentSundayDeadline();

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(null);
    setIsProcessing(true);
    try {
      const compressed = await compressImageFileToDataUrl(file);
      setProofDataUrl(compressed);
      setProofFileName(file.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process image.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="weekly-project-modal-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-[#9B3922] bg-[#481E14] shadow-2xl sm:rounded-3xl">
        <div className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-[#9B3922]/80 sm:hidden" aria-hidden="true" />

        <div className="flex items-start justify-between gap-4 border-b border-[#9B3922]/45 px-5 py-4 sm:px-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#FFF3E6]/75">
              <span>Project of the Week</span>
              <span aria-hidden="true">·</span>
              <span>{software?.shortName}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#F2613F]">{deadline.label}</span>
            </div>
            <h2 id="weekly-project-modal-title" className="mt-1 font-display text-xl font-bold text-[#FFF3E6] sm:text-2xl">
              {project.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close weekly project modal"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-[#FFF3E6]/75 hover:bg-[#0C0C0C]/35 hover:text-[#FFF3E6]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          <p className="text-sm leading-relaxed text-[#FFF3E6]/90">{project.brief}</p>

          <div>
            <h3 className="text-xs font-semibold text-[#FFF3E6]/80">Deliverables</h3>
            <ul className="mt-2 space-y-1.5 text-sm text-[#FFF3E6]/85">
              {project.deliverables.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F2613F]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-[#9B3922]/60 bg-[#0C0C0C]/50 px-4 py-3 text-sm">
            <Award className="h-5 w-5 shrink-0 text-[#F2613F]" />
            <span>
              Reward: <strong className="font-mono text-[#F2613F]">+{project.bonusPoints} pts</strong> and the{' '}
              <strong>{project.badgeTitle}</strong> badge.
            </span>
          </div>

          <div>
            <label className="text-sm font-semibold text-[#FFF3E6]">
              Upload Finished Piece (saved to Gallery)
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="hidden"
              aria-label="Upload project image"
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFile}
              className="hidden"
              aria-label="Take photo of project"
            />

            {proofDataUrl ? (
              <div className="mt-3 overflow-hidden rounded-xl border border-[#9B3922] bg-[#0C0C0C]/60">
                <div className="aspect-video w-full bg-[#0C0C0C]">
                  <img src={proofDataUrl} alt={project.title} className="h-full w-full object-contain" />
                </div>
                <div className="flex items-center justify-between px-4 py-2 text-xs">
                  <span className="truncate text-[#FFF3E6]/80">{proofFileName || 'Finished piece'}</span>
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
              <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-dashed border-[#9B3922] bg-[#0C0C0C]/45 px-4 py-3 text-sm font-medium text-[#FFF3E6] transition hover:border-[#F2613F]"
                >
                  <ImagePlus className="h-4 w-4 text-[#F2613F]" />
                  <span>{isProcessing ? 'Processing...' : 'Attach Image'}</span>
                </button>
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => cameraInputRef.current?.click()}
                  className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-dashed border-[#9B3922] bg-[#0C0C0C]/45 px-4 py-3 text-sm font-medium text-[#FFF3E6] transition hover:border-[#F2613F]"
                >
                  <Camera className="h-4 w-4 text-[#F2613F]" />
                  <span>Take Photo</span>
                </button>
              </div>
            )}
            {error && <p className="mt-2 text-xs text-[#F2613F]">{error}</p>}
          </div>

          <div>
            <label htmlFor="weekly-note" className="block text-sm font-semibold text-[#FFF3E6]">
              Notes on Your Mini Project
            </label>
            <textarea
              id="weekly-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="How did the loop timing or layout turn out?"
              className="mt-2 w-full rounded-xl border border-[#9B3922]/75 bg-[#0C0C0C]/70 px-3.5 py-2.5 text-sm text-[#FFF3E6] placeholder-[#FFF3E6]/45 focus:border-[#F2613F] focus:outline-none"
            />
          </div>
        </div>

        <div className="border-t border-[#9B3922]/45 bg-[#0C0C0C]/45 px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={() => {
              onSubmit({
                project,
                proofImageDataUrl: proofDataUrl,
                proofFileName,
                note: note.trim(),
              });
              onClose();
            }}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#F2613F] px-5 py-2.5 text-sm font-bold text-[#0C0C0C] shadow-[0_0_20px_rgba(242,97,63,0.3)] transition hover:brightness-110 active:scale-[0.98]"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{completion ? 'Update Weekly Project' : `Submit & Claim +${project.bonusPoints} pts`}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
