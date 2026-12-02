import { Bell, Plus, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import { Avatar, IconButton } from '../ui';

export function TopBar() {
  const navigate = useNavigate();
  const notifications = useAppStore((s) => s.notifications);
  const chats = useAppStore((s) => s.chats);
  const pets = useAppStore((s) => s.pets);
  const activePetId = useAppStore((s) => s.activePetId);

  const activePet = pets.find((p) => p.id === activePetId) || pets[0];
  const unreadNotifs = notifications.filter((n) => !n.read).length;
  const unreadChats = chats.reduce((sum, c) => sum + c.unread, 0);

  return (
    <header className="sticky top-0 z-30 bg-[var(--bg)]/95 backdrop-blur-sm flex items-center justify-between px-4 pt-3 pb-2">
      <button
        type="button"
        onClick={() => navigate('/')}
        className="font-heading font-extrabold text-[24px] tracking-tight text-[var(--text)] flex items-center gap-1.5 cursor-pointer"
      >
        <span>Petogram</span>
      </button>

      <div className="flex items-center gap-1.5">
        <IconButton
          tone="primary"
          aria-label="Create"
          onClick={() => navigate('/create')}
        >
          <Plus size={22} strokeWidth={2.5} />
        </IconButton>

        <div className="relative">
          <IconButton
            tone="surface"
            aria-label="Notifications"
            onClick={() => navigate('/notifications')}
          >
            <Bell size={19} />
          </IconButton>
          {unreadNotifs > 0 && (
            <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-[var(--alert)] ring-2 ring-[var(--bg)]" />
          )}
        </div>

        <div className="relative">
          <IconButton
            tone="surface"
            aria-label="Messages"
            onClick={() => navigate('/inbox')}
          >
            <Send size={18} />
          </IconButton>
          {unreadChats > 0 && (
            <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-[var(--primary)] ring-2 ring-[var(--bg)]" />
          )}
        </div>

        {activePet && (
          <button
            type="button"
            aria-label="Active pet profile"
            onClick={() => navigate(`/pet/${activePet.id}`)}
            className="ml-0.5 rounded-full p-0.5 border-2 border-[var(--primary)] cursor-pointer"
          >
            <Avatar src={activePet.avatar} alt={activePet.name} size={34} />
          </button>
        )}
      </div>
    </header>
  );
}

