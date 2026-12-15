import React, { useState } from 'react';
import { ExternalLink, Play, ThumbsDown, ThumbsUp } from 'lucide-react';
import type { ResourceItem } from '../types/embr';

interface ResourceCardProps {
  resource: ResourceItem;
  rating: -1 | 0 | 1;
  onRate: (resourceId: string, nextRating: -1 | 0 | 1) => void;
}

export const ResourceCard: React.FC<ResourceCardProps> = ({ resource, rating, onRate }) => {
  const [isPlayingEmbed, setIsPlayingEmbed] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);

  const handleThumbClick = (val: 1 | -1) => {
    onRate(resource.id, rating === val ? 0 : val);
  };

  return (
    <div className="rounded-xl border border-[#9B3922]/55 bg-[#0C0C0C]/65 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        {resource.type === 'youtube' && resource.videoId ? (
          <div className="w-full shrink-0 sm:w-44">
            {isPlayingEmbed ? (
              <div className="aspect-video w-full overflow-hidden rounded-lg border border-[#9B3922]/70 bg-black">
                <iframe
                  title={resource.title}
                  src={`https://www.youtube.com/embed/${resource.videoId}?autoplay=1&rel=0`}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsPlayingEmbed(true)}
                aria-label={`Play ${resource.title}`}
                className="group relative aspect-video w-full overflow-hidden rounded-lg border border-[#9B3922]/60 bg-[#481E14] text-left focus-visible:outline-2 focus-visible:outline-[#F2613F]"
              >
                {!thumbFailed ? (
                  <img
                    src={`https://i.ytimg.com/vi/${resource.videoId}/hqdefault.jpg`}
                    alt={`${resource.title} video thumbnail`}
                    referrerPolicy="no-referrer"
                    onError={() => setThumbFailed(true)}
                    className="h-full w-full object-cover opacity-85 transition duration-200 group-hover:scale-105 group-hover:opacity-100"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#481E14] to-[#0C0C0C] px-3 text-center">
                    <span className="text-[11px] font-semibold text-[#FFF3E6]/80">{resource.source}</span>
                    <span className="mt-0.5 text-[10px] text-[#FFF3E6]/60">YouTube Tutorial</span>
                  </div>
                )}
                <div className="absolute inset-0 flex items-center justify-center bg-black/35 transition group-hover:bg-black/20">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F2613F] text-[#0C0C0C] shadow-lg transition group-hover:scale-105">
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </span>
                </div>
              </button>
            )}
          </div>
        ) : null}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs text-[#FFF3E6]/70">
            <span>{resource.type === 'youtube' ? 'YouTube Video' : 'Article'}</span>
            <span aria-hidden="true">·</span>
            <span>{resource.source}</span>
          </div>

          <h4 className="mt-1 font-display text-base font-bold text-[#FFF3E6]">
            {resource.title}
          </h4>

          <p className="mt-1 text-sm leading-relaxed text-[#FFF3E6]/80">
            {resource.description}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            {resource.type === 'youtube' ? (
              <button
                type="button"
                onClick={() => setIsPlayingEmbed((prev) => !prev)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#9B3922]/70 bg-[#481E14]/70 px-3 py-1.5 text-xs font-semibold text-[#FFF3E6] transition hover:border-[#F2613F]"
              >
                <Play className="h-3.5 w-3.5 text-[#F2613F]" />
                <span>{isPlayingEmbed ? 'Hide Player' : 'Watch in App'}</span>
              </button>
            ) : (
              <a
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#9B3922]/70 bg-[#481E14]/70 px-3 py-1.5 text-xs font-semibold text-[#FFF3E6] transition hover:border-[#F2613F]"
              >
                <span>Open Article</span>
                <ExternalLink className="h-3.5 w-3.5 text-[#F2613F]" />
              </a>
            )}

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label={`Helpful: ${resource.title}`}
                aria-pressed={rating === 1}
                onClick={() => handleThumbClick(1)}
                className={`inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border px-2.5 transition ${
                  rating === 1
                    ? 'border-[#F2613F] bg-[#F2613F] text-[#0C0C0C]'
                    : 'border-[#9B3922]/60 bg-transparent text-[#FFF3E6]/75 hover:border-[#F2613F] hover:text-[#FFF3E6]'
                }`}
              >
                <ThumbsUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label={`Not helpful: ${resource.title}`}
                aria-pressed={rating === -1}
                onClick={() => handleThumbClick(-1)}
                className={`inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border px-2.5 transition ${
                  rating === -1
                    ? 'border-[#F2613F] bg-[#9B3922] text-[#FFF3E6]'
                    : 'border-[#9B3922]/60 bg-transparent text-[#FFF3E6]/75 hover:border-[#F2613F] hover:text-[#FFF3E6]'
                }`}
              >
                <ThumbsDown className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
