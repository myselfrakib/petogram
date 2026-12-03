import { ArrowLeft, Moon, Shield, Sun, Trash2, WifiOff } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { Button, IconButton } from '../../../components/ui';
import { auth } from '../../../lib/firebase';
import { useAppStore } from '../../../store/useAppStore';

export function SettingsScreen() {
  const navigate = useNavigate();
  const owner = useAppStore((s) => s.owner);
  const updateOwner = useAppStore((s) => s.updateOwner);
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const isOffline = useAppStore((s) => s.isOffline);
  const setOffline = useAppStore((s) => s.setOffline);
  const blockedHandles = useAppStore((s) => s.blockedHandles);
  const unblockHandle = useAppStore((s) => s.unblockHandle);
  const logout = useAppStore((s) => s.logout);
  const showToast = useAppStore((s) => s.showToast);

  return (
    <div className="flex flex-col gap-3 p-4 pb-8">
      <div className="flex items-center gap-3">
        <IconButton aria-label="Back" onClick={() => navigate(-1)}>
          <ArrowLeft size={20} />
        </IconButton>
        <h1 className="font-heading font-extrabold text-[22px]">Settings</h1>
      </div>

      {/* Account */}
      <div className="bg-[var(--surface)] rounded-[16px] p-4 border border-[var(--border)]">
        <div className="font-bold text-[15px]">{owner.name}</div>
        <div className="text-[13px] text-[var(--muted)]">
          @{owner.username} · {owner.city}
        </div>
      </div>

      {/* Alert radius */}
      <div className="bg-[var(--surface)] rounded-[16px] p-4 border border-[var(--border)] flex flex-col gap-2">
        <div className="font-semibold">
          Lost pet alert radius: {owner.alertRadiusKm} km
        </div>
        <div className="grid grid-cols-5 gap-2">
          {[1, 2, 5, 10, 25].map((km) => (
            <button
              key={km}
              type="button"
              onClick={() => updateOwner({ alertRadiusKm: km })}
              className={`h-[44px] rounded-full border text-[13px] font-semibold cursor-pointer ${
                owner.alertRadiusKm === km
                  ? 'bg-[var(--primary)] text-[#221C18] border-[var(--primary)]'
                  : 'bg-[var(--bg)] border-[var(--border-strong)]'
              }`}
            >
              {km}
            </button>
          ))}
        </div>
      </div>

      {/* Theme & Offline testing */}
      <div className="bg-[var(--surface)] rounded-[16px] border border-[var(--border)] divide-y divide-[var(--border)]">
        <button
          type="button"
          onClick={toggleTheme}
          className="w-full min-h-[52px] px-4 flex items-center justify-between cursor-pointer"
        >
          <span className="flex items-center gap-2.5 font-medium">
            {theme === 'light' ? <Sun size={18} /> : <Moon size={18} />}
            Theme
          </span>
          <span className="text-[13px] text-[var(--muted)] capitalize">
            {theme}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setOffline(!isOffline)}
          className="w-full min-h-[52px] px-4 flex items-center justify-between cursor-pointer"
        >
          <span className="flex items-center gap-2.5 font-medium">
            <WifiOff size={18} /> Simulate offline state
          </span>
          <span className="text-[13px] font-semibold text-[var(--primary-text)]">
            {isOffline ? 'On' : 'Off'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/admin')}
          className="w-full min-h-[52px] px-4 flex items-center justify-between cursor-pointer"
        >
          <span className="flex items-center gap-2.5 font-medium">
            <Shield size={18} /> Admin moderation panel
          </span>
          <span className="text-[13px] text-[var(--muted)]">Open</span>
        </button>
      </div>

      {/* Blocked accounts */}
      {blockedHandles.length > 0 && (
        <div className="bg-[var(--surface)] rounded-[16px] p-4 border border-[var(--border)] flex flex-col gap-2">
          <div className="font-semibold">Blocked pets</div>
          {blockedHandles.map((h) => (
            <div key={h} className="flex items-center justify-between">
              <span className="text-[13px]">@{h}</span>
              <Button variant="outline" onClick={() => unblockHandle(h)}>
                Unblock
              </Button>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-2 pt-2">
        <Button
          variant="outline"
          fullWidth
          onClick={async () => {
            try {
              await signOut(auth);
            } catch {
              // ignore if not signed in via Firebase
            }
            logout();
            navigate('/login');
          }}
        >
          Log out
        </Button>
        <Button
          variant="alert"
          fullWidth
          onClick={() =>
            showToast(
              'Account deletion request submitted (30-day grace period)',
              'alert'
            )
          }
        >
          <Trash2 size={16} /> Delete account
        </Button>
      </div>
    </div>
  );
}

