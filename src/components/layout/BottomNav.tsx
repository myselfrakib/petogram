import { Compass, HeartHandshake, Home, ShoppingBag, Stethoscope, User } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';

const TABS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/lost', label: 'Lost', icon: HeartHandshake },
  { to: '/store', label: 'Food', icon: ShoppingBag },
  { to: '/vet', label: 'Vet', icon: Stethoscope },
  { to: '/profile', label: 'Profile', icon: User },
];

export function BottomNav() {
  const lostAlerts = useAppStore((s) => s.lostAlerts);
  const activeLostCount = lostAlerts.filter((a) => a.status === 'lost').length;

  return (
    <nav
      aria-label="Main navigation"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-40 grid grid-cols-6 bg-[var(--surface)] border-t border-[var(--border)] pb-[env(safe-area-inset-bottom)]"
    >
      {TABS.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            `relative flex flex-col items-center justify-center gap-0.5 min-h-[58px] py-2 text-[11px] transition-colors ${
              isActive
                ? 'text-[var(--primary-text)] font-semibold'
                : 'text-[var(--text)] opacity-80 hover:opacity-100'
            }`
          }
        >
          <div className="relative">
            <Icon size={19} strokeWidth={2} />
            {label === 'Lost' && activeLostCount > 0 && (
              <span className="absolute -top-1 -right-2 w-2 h-2 rounded-full bg-[var(--alert)]" />
            )}
          </div>
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

