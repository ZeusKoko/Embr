import React, { useState } from 'react';
import { Image as ImageIcon, X } from 'lucide-react';
import { SOFTWARE_CATALOG, getSoftwareMeta } from '../data/software';
import type { EmbrUserState, GallerySubmission } from '../types/embr';
import { getGallerySubmissions } from '../utils/gamification';

interface GalleryViewProps {
  state: EmbrUserState;
  onGoToHome: () => void;
}

export const GalleryView: React.FC<GalleryViewProps> = ({ state, onGoToHome }) => {
  const [filter, setFilter] = useState<string>('all');
  const [selectedItem, setSelectedItem] = useState<GallerySubmission | null>(null);

  const allSubmissions = getGallerySubmissions(state);
  const filtered =
    filter === 'all'
      ? allSubmissions
      : allSubmissions.filter((item) => item.softwareId === filter);

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-[#FFF3E6]/75">
            Every screenshot and finished weekly piece in one place
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-[#FFF3E6]">
            Work Gallery
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#9B3922]/55 bg-[#481E14]/70 p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
              filter === 'all'
                ? 'bg-[#F2613F] text-[#0C0C0C]'
                : 'text-[#FFF3E6]/80 hover:text-[#FFF3E6]'
            }`}
          >
            All ({allSubmissions.length})
          </button>
          {SOFTWARE_CATALOG.map((sw) => (
            <button
              key={sw.id}
              type="button"
              onClick={() => setFilter(sw.id)}
              className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                filter === sw.id
                  ? 'bg-[#F2613F] text-[#0C0C0C]'
                  : 'text-[#FFF3E6]/80 hover:text-[#FFF3E6]'
              }`}
            >
              {sw.shortName}
            </button>
          ))}
        </div>
      </header>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#9B3922]/60 bg-[#481E14] p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#9B3922] bg-[#0C0C0C]">
            <ImageIcon className="h-7 w-7 text-[#F2613F]" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-[#FFF3E6]">
            {allSubmissions.length === 0
              ? 'Your practice gallery is waiting'
              : 'No work uploaded for this filter yet'}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#FFF3E6]/80">
            Attach a photo or screenshot when completing a task or Project of the Week. Your work builds up here as visual proof of your four-week progress.
          </p>
          <button
            type="button"
            onClick={onGoToHome}
            className="mt-6 min-h-[44px] rounded-xl bg-[#F2613F] px-5 py-2.5 text-sm font-bold text-[#0C0C0C] shadow-[0_0_20px_rgba(242,97,63,0.28)] transition hover:brightness-110"
          >
            Go to Current Block
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const meta = getSoftwareMeta(item.softwareId);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedItem(item)}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#9B3922]/65 bg-[#481E14] text-left transition hover:border-[#F2613F]"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#0C0C0C]">
                  <img
                    src={item.imageDataUrl}
                    alt={item.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="flex-1 p-4">
                  <div className="flex items-center gap-2 text-xs text-[#FFF3E6]/70">
                    <span>{meta?.shortName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{item.subtitle}</span>
                  </div>
                  <h2 className="mt-1 font-display text-base font-bold text-[#FFF3E6]">
                    {item.title}
                  </h2>
                  {item.note && (
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#FFF3E6]/80">
                      &ldquo;{item.note}&rdquo;
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gallery-lightbox-title"
        >
          <div className="w-full max-w-3xl overflow-hidden rounded-3xl border border-[#9B3922] bg-[#481E14] shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#9B3922]/45 px-5 py-4">
              <div>
                <p className="text-xs text-[#FFF3E6]/75">
                  {getSoftwareMeta(selectedItem.softwareId)?.name} · {selectedItem.subtitle}
                </p>
                <h2 id="gallery-lightbox-title" className="mt-1 font-display text-xl font-bold text-[#FFF3E6]">
                  {selectedItem.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Close image preview"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#FFF3E6]/80 hover:bg-[#0C0C0C]/40 hover:text-[#FFF3E6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[65vh] w-full bg-[#0C0C0C]">
              <img
                src={selectedItem.imageDataUrl}
                alt={selectedItem.title}
                className="mx-auto max-h-[65vh] w-full object-contain"
              />
            </div>

            <div className="px-5 py-4 text-sm text-[#FFF3E6]/85">
              <div className="text-xs text-[#FFF3E6]/65">
                Logged {new Date(selectedItem.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </div>
              {selectedItem.note && <p className="mt-1.5 leading-relaxed">{selectedItem.note}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
