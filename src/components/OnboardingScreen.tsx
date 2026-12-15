import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { SOFTWARE_CATALOG } from '../data/software';
import type { SoftwareId } from '../types/embr';
import { EmbrLogo } from './EmbrLogo';

interface OnboardingScreenProps {
  initialSelected: SoftwareId[];
  onComplete: (selected: SoftwareId[]) => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  initialSelected,
  onComplete,
}) => {
  const [selected, setSelected] = useState<SoftwareId[]>(
    initialSelected.length > 0 ? initialSelected : ['photoshop', 'after-effects']
  );

  const toggleSoftware = (id: SoftwareId) => {
    setSelected((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      return [...prev, id];
    });
  };

  return (
    <div className="min-h-screen bg-[#0C0C0C] px-4 py-10 text-[#FFF3E6] sm:px-8 lg:flex lg:items-center lg:justify-center">
      <div className="mx-auto w-full max-w-4xl">
        <header className="flex items-center justify-between">
          <EmbrLogo size="lg" />
          <span className="text-xs font-medium text-[#FFF3E6]/70">
            Four-Week Internship Prep
          </span>
        </header>

        <main className="mt-10">
          <h1 className="max-w-2xl font-display text-3xl font-extrabold leading-tight text-[#FFF3E6] sm:text-5xl">
            Build real studio habits in Photoshop and After Effects.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#FFF3E6]/80">
            Embr is your personal practice coach. Work inside the real Adobe apps on your computer, come back to log photo proof, keep your three-day blocks moving, and light up your skill map.
          </p>

          <div className="mt-8">
            <h2 className="text-sm font-semibold text-[#FFF3E6]/90">
              Choose what you want to practice (pick one or both)
            </h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {SOFTWARE_CATALOG.map((software) => {
                const isSelected = selected.includes(software.id);
                return (
                  <button
                    key={software.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggleSoftware(software.id)}
                    className={`group relative flex flex-col justify-between rounded-2xl border p-6 text-left transition duration-200 ${
                      isSelected
                        ? 'border-[#F2613F] bg-[#481E14] shadow-[0_0_28px_rgba(242,97,63,0.22)]'
                        : 'border-[#9B3922]/60 bg-[#481E14]/45 hover:border-[#9B3922]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[#9B3922]/80 bg-[#0C0C0C] font-display text-lg font-extrabold text-[#F2613F]">
                          {software.badgeCode}
                        </span>
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-full border transition ${
                            isSelected
                              ? 'border-[#F2613F] bg-[#F2613F] text-[#0C0C0C]'
                              : 'border-[#9B3922] bg-transparent text-transparent'
                          }`}
                        >
                          <Check className="h-4 w-4 stroke-[3]" />
                        </span>
                      </div>

                      <h3 className="mt-5 font-display text-2xl font-bold text-[#FFF3E6]">
                        {software.name}
                      </h3>
                      <p className="mt-1 text-xs font-semibold text-[#FF9378]">
                        {software.tagline}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-[#FFF3E6]/80">
                        {software.description}
                      </p>
                    </div>

                    <div className="mt-5 border-t border-[#9B3922]/40 pt-3 text-xs text-[#FFF3E6]/70">
                      6 three-day blocks · Beginner to Intermediate
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <p className="text-sm text-[#FFF3E6]/75">
              You can switch or add software anytime in Profile settings.
            </p>
            <button
              type="button"
              onClick={() => onComplete(selected)}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#F2613F] px-7 py-3 text-base font-bold text-[#0C0C0C] shadow-[0_0_24px_rgba(242,97,63,0.35)] transition hover:brightness-110 active:scale-[0.98] sm:w-auto"
            >
              <span>Start Practice Plan</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </main>
      </div>
    </div>
  );
};
