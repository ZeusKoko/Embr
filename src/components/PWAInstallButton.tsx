import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'panel';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'compact' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  if (isInstalled) {
    if (variant === 'panel') {
      return (
        <div className="rounded-2xl border border-[#9B3922]/50 bg-[#481E14]/50 px-4 py-3 text-sm text-[#FFF3E6]/85">
          Embr is running as an installed app on this device.
        </div>
      );
    }
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#F2613F] px-4 py-2 text-sm font-semibold text-[#0C0C0C] shadow-[0_0_20px_rgba(242,97,63,0.3)] transition hover:brightness-110 active:scale-[0.98] whitespace-nowrap shrink-0"
      >
        <Download className="h-4 w-4" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS || variant === 'panel') {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuideModal(true)}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#9B3922] bg-[#481E14] px-4 py-2 text-sm font-medium text-[#FFF3E6] transition hover:border-[#F2613F] hover:bg-[#481E14]/80 whitespace-nowrap shrink-0"
        >
          <Smartphone className="h-4 w-4 text-[#F2613F]" />
          <span>{isIOS ? 'Add to Home Screen' : 'Install Instructions'}</span>
        </button>

        {showGuideModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-guide-title"
          >
            <div className="w-full max-w-md rounded-2xl border border-[#9B3922] bg-[#481E14] p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-4">
                <h3 id="install-guide-title" className="font-display text-xl font-bold text-[#FFF3E6]">
                  Install Embr on Your Device
                </h3>
                <button
                  type="button"
                  onClick={() => setShowGuideModal(false)}
                  aria-label="Close install instructions"
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#FFF3E6]/75 hover:bg-[#0C0C0C]/30 hover:text-[#FFF3E6]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {isIOS ? (
                <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#FFF3E6]/90">
                  <li>1. Tap the Share button in Safari&apos;s toolbar.</li>
                  <li>2. Scroll down and tap Add to Home Screen.</li>
                  <li>3. Tap Add to launch Embr full-screen offline.</li>
                </ol>
              ) : (
                <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#FFF3E6]/90">
                  <li>1. On desktop Chrome or Edge, click the Install icon in the address bar.</li>
                  <li>2. On Android Chrome, open the browser menu and tap Install app.</li>
                  <li>3. Embr caches loaded lessons and progress for offline use.</li>
                </ol>
              )}
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="mt-6 min-h-[44px] w-full rounded-xl bg-[#F2613F] px-4 py-2.5 text-sm font-semibold text-[#0C0C0C] transition hover:brightness-110"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
