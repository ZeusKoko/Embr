import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 left-4 right-4 z-40 mx-auto flex max-w-md items-center gap-2.5 rounded-xl border border-[#F2613F]/70 bg-[#481E14] px-4 py-2.5 text-xs font-medium text-[#FFF3E6] shadow-lg md:bottom-6 md:left-auto md:right-6"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-[#F2613F]" />
      <span>Offline mode — your practice plan, notes, and gallery are saved locally.</span>
    </div>
  );
};
