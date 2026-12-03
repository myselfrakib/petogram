import React from 'react';
import { WifiOff } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { ToastHost } from '../ui';
import { BottomNav } from './BottomNav';

export function AppShell({
  children,
  hideNav = false,
}: {
  children: React.ReactNode;
  hideNav?: boolean;
}) {
  const isOffline = useAppStore((s) => s.isOffline);
  const setOffline = useAppStore((s) => s.setOffline);

  return (
    <div className="min-h-screen w-full bg-[#EFE6DC] dark:bg-[#0B0908] flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col shadow-xl relative overflow-x-hidden">
        <ToastHost />
        {isOffline && (
          <div className="bg-[#221C18] text-[#FFF9F3] px-4 py-2 text-[12px] flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <WifiOff size={14} /> Offline mode simulated
            </span>
            <button
              type="button"
              onClick={() => setOffline(false)}
              className="underline font-semibold cursor-pointer"
            >
              Go online
            </button>
          </div>
        )}
        <div className="flex-1 flex flex-col">{children}</div>
        {!hideNav && <BottomNav />}
      </div>
    </div>
  );
}

