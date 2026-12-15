import React from 'react';
import { Flame } from 'lucide-react';
import type { LevelTier } from '../types/embr';

interface LevelUpBurstModalProps {
  tier: LevelTier | null;
  onClose: () => void;
}

const BURST_PARTICLES = [
  { tx: '-110px', ty: '-120px', delay: '0ms', size: 10 },
  { tx: '-70px', ty: '-150px', delay: '40ms', size: 8 },
  { tx: '-20px', ty: '-165px', delay: '80ms', size: 12 },
  { tx: '35px', ty: '-155px', delay: '20ms', size: 9 },
  { tx: '85px', ty: '-130px', delay: '60ms', size: 11 },
  { tx: '125px', ty: '-85px', delay: '30ms', size: 8 },
  { tx: '-130px', ty: '-60px', delay: '70ms', size: 9 },
  { tx: '105px', ty: '40px', delay: '50ms', size: 7 },
  { tx: '-95px', ty: '50px', delay: '90ms', size: 7 },
  { tx: '0px', ty: '-180px', delay: '10ms', size: 10 },
  { tx: '-50px', ty: '-95px', delay: '110ms', size: 6 },
  { tx: '55px', ty: '-95px', delay: '100ms', size: 6 },
];

export const LevelUpBurstModal: React.FC<LevelUpBurstModalProps> = ({ tier, onClose }) => {
  if (!tier) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-up-heading"
    >
      <div className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-[#F2613F]/70 bg-[#481E14] p-7 text-center shadow-[0_0_50px_rgba(242,97,63,0.35)]">
        <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
          {BURST_PARTICLES.map((p, i) => (
            <span
              key={i}
              aria-hidden="true"
              style={
                {
                  '--tx': p.tx,
                  '--ty': p.ty,
                  animationDelay: p.delay,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                } as React.CSSProperties
              }
              className="animate-ember-particle absolute rounded-full bg-[#F2613F] shadow-[0_0_12px_rgba(242,97,63,0.9)]"
            />
          ))}
          <div className="animate-ember-glow flex h-20 w-20 items-center justify-center rounded-full border border-[#F2613F] bg-[#0C0C0C]">
            <Flame className="animate-ember-flicker h-10 w-10 text-[#F2613F]" />
          </div>
        </div>

        <p className="mt-4 text-xs font-medium text-[#FFF3E6]/75">
          Level {tier.level} Unlocked
        </p>
        <h2 id="level-up-heading" className="mt-1 font-display text-3xl font-extrabold text-[#FFF3E6]">
          {tier.title}
        </h2>
        <p className="mt-2 text-sm text-[#FFF3E6]/85">{tier.tagline}</p>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 min-h-[48px] w-full rounded-xl bg-[#F2613F] px-5 py-3 text-sm font-bold text-[#0C0C0C] shadow-[0_0_24px_rgba(242,97,63,0.35)] transition hover:brightness-110 active:scale-[0.98]"
        >
          Keep Going
        </button>
      </div>
    </div>
  );
};
