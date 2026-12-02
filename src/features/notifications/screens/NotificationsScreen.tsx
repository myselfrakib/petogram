import { useState } from 'react';
import { ArrowLeft, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button, EmptyState, IconButton } from '../../../components/ui';
import { useAppStore } from '../../../store/useAppStore';

export function NotificationsScreen() {
  const navigate = useNavigate();
  const notifications = useAppStore((s) => s.notifications);
  const markAllNotificationsRead = useAppStore(
    (s) => s.markAllNotificationsRead
  );
  const toggleNotificationFollowBack = useAppStore(
    (s) => s.toggleNotificationFollowBack
  );

  const [tab, setTab] = useState<'all' | 'alert' | 'order'>('all');

  const filtered = notifications.filter((n) =>
    tab === 'all' ? true : n.type === tab
  );

  return (
    <div className="flex flex-col gap-3 p-4 pb-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <IconButton aria-label="Back" onClick={() => navigate(-1)}>
            <ArrowLeft size={20} />
          </IconButton>
          <h1 className="font-heading font-extrabold text-[22px]">
            Notifications
          </h1>
        </div>
        <button
          type="button"
          onClick={markAllNotificationsRead}
          className="min-h-[44px] text-[13px] font-semibold text-[var(--primary-text)] cursor-pointer"
        >
          Mark all read
        </button>
      </div>

      <div className="grid grid-cols-3 bg-[var(--surface-subtle)] rounded-[22px] p-1">
        {(
          [
            { key: 'all', label: 'All' },
            { key: 'alert', label: 'Alerts' },
            { key: 'order', label: 'Orders & Vet' },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`h-[44px] rounded-[20px] text-[13px] cursor-pointer ${
              tab === t.key ? 'bg-[var(--surface)] font-semibold' : ''
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Bell size={22} />}
          title="All caught up"
          description="You have no notifications in this category."
        />
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((n) => (
            <div
              key={n.id}
              onClick={() => navigate(n.link)}
              className={`p-3.5 rounded-[16px] border cursor-pointer flex items-center justify-between gap-3 ${
                n.read
                  ? 'bg-[var(--surface)] border-[var(--border)]'
                  : 'bg-[var(--primary)]/10 border-[var(--primary)]/40'
              }`}
            >
              <div>
                <div className="font-semibold text-[14px]">{n.title}</div>
                <div className="text-[13px] text-[var(--muted)]">{n.body}</div>
                <div className="text-[11px] text-[var(--muted)] mt-1">
                  {n.time}
                </div>
              </div>
              {n.canFollowBack && (
                <Button
                  variant={n.followedBack ? 'secondary' : 'primary'}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleNotificationFollowBack(n.id);
                  }}
                >
                  {n.followedBack ? 'Following' : 'Follow back'}
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

