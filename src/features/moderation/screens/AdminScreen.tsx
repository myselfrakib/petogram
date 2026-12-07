import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { signOut } from 'firebase/auth';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Edit3,
  FileImage,
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  Menu,
  PawPrint,
  Search,
  Shield,
  ShieldAlert,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  BottomSheet,
  Button,
  Chip,
  EmptyState,
  IconButton,
  Input,
  Skeleton,
} from '../../../components/ui';
import {
  adminDeleteDoc,
  adminUpdateDoc,
  subscribeAdminCollections,
  type AdminAccountDoc,
  type AdminCollectionsState,
  type AdminUserDoc,
} from '../../../lib/adminSync';
import { auth } from '../../../lib/firebase';
import { useAppStore } from '../../../store/useAppStore';
import type {
  LostAlert,
  PetProfile,
  PostItem,
  Species,
  StoryItem,
} from '../../../types';

type AdminSection =
  | 'dashboard'
  | 'users'
  | 'pets'
  | 'posts'
  | 'stories'
  | 'lostfound'
  | 'reports'
  | 'admins';

type EditTarget =
  | { kind: 'user'; data: AdminUserDoc }
  | { kind: 'pet'; data: PetProfile }
  | { kind: 'post'; data: PostItem }
  | { kind: 'story'; data: StoryItem }
  | { kind: 'alert'; data: LostAlert }
  | null;

const EMPTY_DATA: AdminCollectionsState = {
  users: [],
  pets: [],
  posts: [],
  stories: [],
  lostAlerts: [],
  foundReports: [],
  reports: [],
  admins: [],
};

export function AdminScreen() {
  const navigate = useNavigate();
  const logout = useAppStore((s) => s.logout);
  const showToast = useAppStore((s) => s.showToast);

  const [section, setSection] = useState<AdminSection>('dashboard');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [data, setData] = useState<AdminCollectionsState>(EMPTY_DATA);
  const [editTarget, setEditTarget] = useState<EditTarget>(null);
  const [saving, setSaving] = useState(false);

  // Edit form fields
  const [fName, setFName] = useState('');
  const [fUsername, setFUsername] = useState('');
  const [fCity, setFCity] = useState('');
  const [fBreed, setFBreed] = useState('');
  const [fSpecies, setFSpecies] = useState<Species>('Dog');
  const [fBio, setFBio] = useState('');
  const [fCaption, setFCaption] = useState('');
  const [fTags, setFTags] = useState('');
  const [fCommentsOff, setFCommentsOff] = useState(false);
  const [fStray, setFStray] = useState(false);
  const [fAdoption, setFAdoption] = useState(false);
  const [fStatus, setFStatus] = useState<'lost' | 'found' | 'reunited'>('lost');
  const [fLocation, setFLocation] = useState('');
  const [fReward, setFReward] = useState('');

  useEffect(() => {
    const unsub = subscribeAdminCollections(
      (patch) => {
        setData((prev) => ({ ...prev, ...patch }));
        setLoading(false);
      },
      (err) => {
        showToast(err.message || 'Firestore read error', 'alert');
        setLoading(false);
      }
    );
    const fallbackTimer = window.setTimeout(() => setLoading(false), 1800);
    return () => {
      unsub();
      window.clearTimeout(fallbackTimer);
    };
  }, [showToast]);

  const openEdit = (target: NonNullable<EditTarget>) => {
    setEditTarget(target);
    if (target.kind === 'user') {
      setFName(target.data.name || '');
      setFUsername(target.data.username || '');
      setFCity(target.data.city || '');
    } else if (target.kind === 'pet') {
      setFName(target.data.name || '');
      setFSpecies(target.data.species || 'Dog');
      setFBreed(target.data.breed || '');
      setFBio(target.data.bio || '');
    } else if (target.kind === 'post') {
      setFCaption(target.data.caption || '');
      setFTags((target.data.tags || []).join(' '));
      setFCommentsOff(Boolean(target.data.commentsOff));
      setFStray(Boolean(target.data.isStray));
      setFAdoption(Boolean(target.data.openForAdoption));
    } else if (target.kind === 'story') {
      setFCaption(target.data.caption || '');
    } else if (target.kind === 'alert') {
      setFStatus(target.data.status || 'lost');
      setFLocation(target.data.approxLocation || '');
      setFReward(target.data.rewardInr ? String(target.data.rewardInr) : '');
      setFBio(target.data.description || '');
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setSaving(true);
    try {
      if (editTarget.kind === 'user') {
        await adminUpdateDoc('users', editTarget.data.uid, {
          name: fName.trim(),
          username: fUsername.trim(),
          city: fCity.trim(),
        });
      } else if (editTarget.kind === 'pet') {
        await adminUpdateDoc('pets', editTarget.data.id, {
          name: fName.trim(),
          species: fSpecies,
          breed: fBreed.trim(),
          bio: fBio.trim(),
        });
      } else if (editTarget.kind === 'post') {
        const tags = fTags
          .split(/\s+/)
          .filter(Boolean)
          .map((t) => (t.startsWith('#') ? t : `#${t}`));
        await adminUpdateDoc('posts', editTarget.data.id, {
          caption: fCaption.trim(),
          tags,
          commentsOff: fCommentsOff,
          isStray: fStray,
          openForAdoption: fAdoption,
        });
      } else if (editTarget.kind === 'story') {
        await adminUpdateDoc('stories', editTarget.data.id, {
          caption: fCaption.trim(),
        });
      } else if (editTarget.kind === 'alert') {
        await adminUpdateDoc('lostAlerts', editTarget.data.id, {
          status: fStatus,
          approxLocation: fLocation.trim(),
          rewardInr: fReward ? Number(fReward) || null : null,
          description: fBio.trim(),
        });
      }
      showToast('Updated in Firestore', 'success');
      setEditTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed', 'alert');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (col: string, id: string, label: string) => {
    try {
      await adminDeleteDoc(col, id);
      showToast(`Deleted ${label}`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'alert');
    }
  };

  const handleToggleBanUser = async (u: AdminUserDoc) => {
    try {
      await adminUpdateDoc('users', u.uid, { banned: !u.banned });
      showToast(u.banned ? 'User unbanned' : 'User banned', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Action failed', 'alert');
    }
  };

  const handleToggleAdmin = async (adm: AdminAccountDoc) => {
    try {
      await adminUpdateDoc('admins', adm.uid, { isAdmin: !adm.isAdmin });
      showToast(
        adm.isAdmin ? 'Admin access revoked' : 'Admin approved',
        'success'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed', 'alert');
    }
  };

  const q = query.trim().toLowerCase();

  const navItems: {
    key: AdminSection;
    label: string;
    icon: typeof LayoutDashboard;
    count?: number;
  }[] = useMemo(
    () => [
      { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { key: 'users', label: 'Users', icon: Users, count: data.users.length },
      { key: 'pets', label: 'Pets', icon: PawPrint, count: data.pets.length },
      {
        key: 'posts',
        label: 'Posts & Reels',
        icon: FileImage,
        count: data.posts.length,
      },
      {
        key: 'stories',
        label: 'Stories',
        icon: Sparkles,
        count: data.stories.length,
      },
      {
        key: 'lostfound',
        label: 'Lost & Found',
        icon: HeartHandshake,
        count: data.lostAlerts.length + data.foundReports.length,
      },
      {
        key: 'reports',
        label: 'Reports',
        icon: ShieldAlert,
        count: data.reports.filter((r) => r.status === 'pending').length,
      },
      {
        key: 'admins',
        label: 'Admins',
        icon: UserCheck,
        count: data.admins.length,
      },
    ],
    [data]
  );

  const currentTitle =
    navItems.find((n) => n.key === section)?.label || 'Admin Panel';

  const filteredUsers = data.users.filter(
    (u) =>
      !q ||
      (u.name || '').toLowerCase().includes(q) ||
      (u.username || '').toLowerCase().includes(q) ||
      (u.city || '').toLowerCase().includes(q) ||
      u.uid.toLowerCase().includes(q)
  );

  const filteredPets = data.pets.filter(
    (p) =>
      !q ||
      (p.name || '').toLowerCase().includes(q) ||
      (p.breed || '').toLowerCase().includes(q) ||
      (p.handle || '').toLowerCase().includes(q)
  );

  const filteredPosts = data.posts.filter(
    (p) =>
      !q ||
      (p.caption || '').toLowerCase().includes(q) ||
      (p.petHandle || '').toLowerCase().includes(q) ||
      (p.location || '').toLowerCase().includes(q)
  );

  const filteredStories = data.stories.filter(
    (s) =>
      !q ||
      (s.petName || '').toLowerCase().includes(q) ||
      (s.caption || '').toLowerCase().includes(q)
  );

  const filteredAlerts = data.lostAlerts.filter(
    (a) =>
      !q ||
      (a.petName || '').toLowerCase().includes(q) ||
      (a.approxLocation || '').toLowerCase().includes(q) ||
      (a.status || '').toLowerCase().includes(q)
  );

  const filteredFound = data.foundReports.filter(
    (f) =>
      !q ||
      (f.breedGuess || '').toLowerCase().includes(q) ||
      (f.place || '').toLowerCase().includes(q)
  );

  return (
    <div className="flex min-h-screen w-full bg-[var(--bg)]">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex lg:w-[260px] lg:shrink-0 lg:flex-col bg-[var(--surface)] border-r border-[var(--border)] p-4 sticky top-0 h-screen overflow-y-auto">
        <div className="flex items-center gap-2 pb-4 border-b border-[var(--border)]">
          <Shield size={20} className="text-[var(--primary-text)]" />
          <span className="font-heading font-extrabold text-[18px]">
            Admin Panel
          </span>
        </div>

        <nav className="flex flex-col gap-1 py-3 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setSection(item.key);
                  setQuery('');
                }}
                className={`min-h-[44px] px-3 rounded-[12px] flex items-center justify-between text-[14px] font-semibold cursor-pointer transition-colors ${
                  active
                    ? 'bg-[var(--primary)] text-[#221C18]'
                    : 'hover:bg-[var(--surface-subtle)] text-[var(--text)]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon size={18} />
                  {item.label}
                </span>
                {typeof item.count === 'number' && (
                  <span className="text-[12px] opacity-80">{item.count}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="pt-3 border-t border-[var(--border)] flex flex-col gap-2">
          <Button variant="outline" fullWidth onClick={() => navigate('/')}>
            <ArrowLeft size={16} /> Back to App
          </Button>
          <Button
            variant="alert"
            fullWidth
            onClick={async () => {
              await signOut(auth);
              logout();
              navigate('/adminlogin');
            }}
          >
            <LogOut size={16} /> Log out
          </Button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 pb-8">
        {/* Top Bar with Mobile Hamburger */}
        <header className="sticky top-0 z-30 bg-[var(--surface)] border-b border-[var(--border)] px-4 lg:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <IconButton
              aria-label="Open admin menu"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden"
            >
              <Menu size={20} />
            </IconButton>
            <div>
              <div className="font-heading font-extrabold text-[19px] leading-tight">
                {currentTitle}
              </div>
              <div className="text-[11px] text-[var(--muted)]">
                Petogram Live Firestore Admin
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {section !== 'dashboard' && (
              <div className="hidden md:flex relative items-center w-[280px]">
                <Search
                  size={16}
                  className="absolute left-3.5 text-[var(--muted)] pointer-events-none"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Search ${currentTitle.toLowerCase()}...`}
                  className="w-full h-[40px] pl-10 pr-4 rounded-full border border-[var(--border-strong)] bg-[var(--bg)] text-[13px] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                />
              </div>
            )}
            <IconButton
              aria-label="Back to app"
              onClick={() => navigate('/')}
              title="Back to Petogram"
              className="lg:hidden"
            >
              <ArrowLeft size={18} />
            </IconButton>
          </div>
        </header>

        {/* Mobile Search bar (shown on all data tabs) */}
        {section !== 'dashboard' && (
          <div className="px-4 pt-3 md:hidden">
            <div className="relative flex items-center">
              <Search
                size={17}
                className="absolute left-3.5 text-[var(--muted)] pointer-events-none"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${currentTitle.toLowerCase()}...`}
                className="w-full h-[44px] pl-10 pr-4 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="p-4 lg:p-6 flex flex-col gap-4 flex-1 max-w-[1400px] w-full mx-auto">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              <Skeleton className="h-[110px] w-full" />
              <Skeleton className="h-[110px] w-full" />
              <Skeleton className="h-[110px] w-full" />
            </div>
          ) : section === 'dashboard' ? (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {navItems
                .filter((n) => n.key !== 'dashboard')
                .map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        setSection(item.key);
                        setQuery('');
                      }}
                      className="bg-[var(--surface)] rounded-[16px] p-4 border border-[var(--border)] text-left flex flex-col gap-1.5 cursor-pointer hover:border-[var(--primary)]"
                    >
                      <div className="flex items-center justify-between text-[var(--primary-text)]">
                        <Icon size={20} />
                        <span className="font-heading font-extrabold text-[22px] text-[var(--text)]">
                          {item.count ?? 0}
                        </span>
                      </div>
                      <div className="font-semibold text-[14px]">
                        {item.label}
                      </div>
                    </button>
                  );
                })}
            </div>

            <div className="bg-[var(--surface)] rounded-[16px] p-4 border border-[var(--border)] flex flex-col gap-2">
              <div className="font-heading font-extrabold text-[16px] flex items-center gap-2">
                <Shield size={18} className="text-[var(--teal)]" /> Quick
                Status
              </div>
              <div className="text-[13px] text-[var(--muted)]">
                • Pending reports:{' '}
                <b>
                  {data.reports.filter((r) => r.status === 'pending').length}
                </b>
              </div>
              <div className="text-[13px] text-[var(--muted)]">
                • Pending admin approvals:{' '}
                <b>{data.admins.filter((a) => !a.isAdmin).length}</b>
              </div>
              <div className="text-[13px] text-[var(--muted)]">
                • Active lost alerts:{' '}
                <b>
                  {data.lostAlerts.filter((a) => a.status === 'lost').length}
                </b>
              </div>
            </div>
          </>
        ) : section === 'users' ? (
          filteredUsers.length === 0 ? (
            <EmptyState
              icon={<Users size={22} />}
              title="No users in database"
              description="Users will appear here once they sign up in Firestore."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {filteredUsers.map((u) => (
              <div
                key={u.uid}
                className="bg-[var(--surface)] rounded-[16px] p-3.5 border border-[var(--border)] flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-bold text-[15px] truncate">
                      {u.name || 'Unnamed'}{' '}
                      {u.banned && (
                        <span className="text-[11px] text-[var(--alert)] font-bold">
                          (BANNED)
                        </span>
                      )}
                    </div>
                    <div className="text-[12px] text-[var(--muted)] truncate">
                      @{u.username || 'no-username'} · {u.city || 'No city'}
                    </div>
                    <div className="text-[11px] text-[var(--muted)] truncate">
                      UID: {u.uid}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    variant="outline"
                    onClick={() => openEdit({ kind: 'user', data: u })}
                  >
                    <Edit3 size={14} /> Edit
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleToggleBanUser(u)}
                  >
                    {u.banned ? 'Unban' : 'Ban'}
                  </Button>
                  <Button
                    variant="alert"
                    onClick={() =>
                      handleDelete('users', u.uid, u.username || u.uid)
                    }
                  >
                    <Trash2 size={14} /> Remove
                  </Button>
                </div>
              </div>
              ))}
            </div>
          )
        ) : section === 'pets' ? (
          filteredPets.length === 0 ? (
            <EmptyState
              icon={<PawPrint size={22} />}
              title="No pets in database"
              description="Pet profiles created by users will appear here."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {filteredPets.map((p) => (
              <div
                key={p.id}
                className="bg-[var(--surface)] rounded-[16px] p-3.5 border border-[var(--border)] flex flex-col gap-2"
              >
                <div className="flex items-center gap-3">
                  {p.avatar && (
                    <img
                      src={p.avatar}
                      alt={p.name}
                      className="w-12 h-12 rounded-[10px] object-cover shrink-0"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-[15px] truncate">
                      {p.name} (@{p.handle})
                    </div>
                    <div className="text-[12px] text-[var(--muted)]">
                      {p.species} · {p.breed} · Owner: {p.ownerName || p.ownerId}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    onClick={() => openEdit({ kind: 'pet', data: p })}
                  >
                    <Edit3 size={14} /> Edit
                  </Button>
                  <Button
                    variant="alert"
                    onClick={() => handleDelete('pets', p.id, p.name)}
                  >
                    <Trash2 size={14} /> Remove
                  </Button>
                </div>
              </div>
              ))}
            </div>
          )
        ) : section === 'posts' ? (
          filteredPosts.length === 0 ? (
            <EmptyState
              icon={<FileImage size={22} />}
              title="No posts in database"
              description="Posts and reels published to Firestore will appear here."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {filteredPosts.map((post) => (
              <div
                key={post.id}
                className="bg-[var(--surface)] rounded-[16px] p-3.5 border border-[var(--border)] flex flex-col gap-2"
              >
                <div className="flex gap-3 items-start">
                  {post.media[0]?.url && (
                    <img
                      src={post.media[0].url}
                      alt={post.caption || 'Post'}
                      className="w-16 h-16 rounded-[10px] object-cover shrink-0 bg-[var(--surface-subtle)]"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-[14px]">
                      @{post.petHandle} · {post.type.toUpperCase()}
                    </div>
                    <div className="text-[13px] line-clamp-2">
                      {post.caption || '(No caption)'}
                    </div>
                    <div className="text-[11px] text-[var(--muted)] mt-0.5">
                      {post.location} · {post.media.length} media
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    onClick={() => openEdit({ kind: 'post', data: post })}
                  >
                    <Edit3 size={14} /> Edit
                  </Button>
                  <Button
                    variant="alert"
                    onClick={() =>
                      handleDelete('posts', post.id, `post by @${post.petHandle}`)
                    }
                  >
                    <Trash2 size={14} /> Remove
                  </Button>
                </div>
              </div>
              ))}
            </div>
          )
        ) : section === 'stories' ? (
          filteredStories.length === 0 ? (
            <EmptyState
              icon={<Sparkles size={22} />}
              title="No stories in database"
              description="Stories published to Firestore will appear here."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {filteredStories.map((st) => (
              <div
                key={st.id}
                className="bg-[var(--surface)] rounded-[16px] p-3.5 border border-[var(--border)] flex flex-col gap-2"
              >
                <div className="flex gap-3 items-center">
                  {st.mediaUrl && (
                    <img
                      src={st.mediaUrl}
                      alt={st.petName}
                      className="w-14 h-14 rounded-[10px] object-cover shrink-0"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-[14px]">
                      {st.petName} (@{st.petHandle})
                    </div>
                    <div className="text-[13px] text-[var(--muted)] truncate">
                      {st.caption || '(No caption)'}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    onClick={() => openEdit({ kind: 'story', data: st })}
                  >
                    <Edit3 size={14} /> Edit
                  </Button>
                  <Button
                    variant="alert"
                    onClick={() =>
                      handleDelete('stories', st.id, `story by ${st.petName}`)
                    }
                  >
                    <Trash2 size={14} /> Remove
                  </Button>
                </div>
              </div>
              ))}
            </div>
          )
        ) : section === 'lostfound' ? (
          filteredAlerts.length === 0 && filteredFound.length === 0 ? (
            <EmptyState
              icon={<AlertTriangle size={22} />}
              title="No lost or found alerts"
              description="Lost alerts and found reports from Firestore will appear here."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {filteredAlerts.map((a) => (
                <div
                  key={a.id}
                  className="bg-[var(--surface)] rounded-[16px] p-3.5 border border-[var(--border)] flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[15px]">
                      {a.petName} ({a.breed})
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full text-white ${
                        a.status === 'reunited'
                          ? 'bg-[var(--success)]'
                          : 'bg-[var(--alert)]'
                      }`}
                    >
                      {a.status.toUpperCase()}
                    </span>
                  </div>
                  <div className="text-[12px] text-[var(--muted)]">
                    {a.approxLocation} · Owner: {a.ownerName}
                    {a.rewardInr ? ` · Reward ₹${a.rewardInr}` : ''}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      onClick={() => openEdit({ kind: 'alert', data: a })}
                    >
                      <Edit3 size={14} /> Edit
                    </Button>
                    <Button
                      variant="alert"
                      onClick={() =>
                        handleDelete('lostAlerts', a.id, a.petName)
                      }
                    >
                      <Trash2 size={14} /> Remove
                    </Button>
                  </div>
                </div>
              ))}

              {filteredFound.map((f) => (
                <div
                  key={f.id}
                  className="bg-[var(--surface)] rounded-[16px] p-3.5 border border-[var(--border)] flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[15px]">
                      Found: {f.breedGuess}
                    </span>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[var(--success)] text-white">
                      FOUND
                    </span>
                  </div>
                  <div className="text-[12px] text-[var(--muted)]">
                    {f.place} · By {f.reporterName}
                  </div>
                  <Button
                    variant="alert"
                    fullWidth
                    onClick={() =>
                      handleDelete('foundReports', f.id, f.breedGuess)
                    }
                  >
                    <Trash2 size={14} /> Remove found report
                  </Button>
                </div>
              ))}
            </div>
          )
        ) : section === 'reports' ? (
          data.reports.length === 0 ? (
            <EmptyState
              icon={<ShieldAlert size={22} />}
              title="No reports"
              description="User-submitted moderation reports will appear here."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {data.reports.map((r) => (
              <div
                key={r.id}
                className="bg-[var(--surface)] rounded-[16px] p-3.5 border border-[var(--border)] flex flex-col gap-2"
              >
                <div className="flex justify-between items-center">
                  <span className="text-[12px] font-bold uppercase text-[var(--alert)]">
                    {r.targetType} report
                  </span>
                  <span className="text-[11px] text-[var(--muted)]">
                    {r.status}
                  </span>
                </div>
                <div className="font-semibold">{r.targetLabel}</div>
                <div className="text-[13px] text-[var(--muted)]">
                  Reason: {r.reason} · By @{r.reportedBy}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {r.status !== 'resolved' ? (
                    <Button
                      variant="teal"
                      onClick={async () => {
                        await adminUpdateDoc('reports', r.id, {
                          status: 'resolved',
                        });
                        showToast('Report resolved', 'success');
                      }}
                    >
                      <CheckCircle2 size={14} /> Resolve
                    </Button>
                  ) : (
                    <Button variant="secondary" disabled>
                      Resolved
                    </Button>
                  )}
                  <Button
                    variant="alert"
                    onClick={() => handleDelete('reports', r.id, 'report')}
                  >
                    <Trash2 size={14} /> Delete
                  </Button>
                </div>
              </div>
              ))}
            </div>
          )
        ) : data.admins.length === 0 ? (
          <EmptyState
            icon={<UserCheck size={22} />}
            title="No admin accounts"
            description="Admin signups will appear here."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {data.admins.map((adm) => (
            <div
              key={adm.uid}
              className="bg-[var(--surface)] rounded-[16px] p-3.5 border border-[var(--border)] flex flex-col gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-bold text-[14px] truncate">
                    {adm.email || adm.uid}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] truncate">
                    UID: {adm.uid}
                  </div>
                </div>
                <span
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                    adm.isAdmin
                      ? 'bg-[var(--success)]/15 text-[var(--success)]'
                      : 'bg-[var(--surface-subtle)] text-[var(--muted)]'
                  }`}
                >
                  {adm.isAdmin ? 'Approved' : 'Pending'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant={adm.isAdmin ? 'outline' : 'teal'}
                  onClick={() => handleToggleAdmin(adm)}
                >
                  {adm.isAdmin ? 'Revoke' : 'Approve'}
                </Button>
                <Button
                  variant="alert"
                  onClick={() =>
                    handleDelete('admins', adm.uid, adm.email || adm.uid)
                  }
                >
                  <Trash2 size={14} /> Remove
                </Button>
              </div>
            </div>
            ))}
          </div>
        )}
        </main>
      </div>

      {/* Hamburger Slide-Over Drawer (Mobile) */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="absolute inset-0 bg-black/50"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="relative w-[280px] max-w-[82vw] h-full bg-[var(--surface)] text-[var(--text)] flex flex-col p-4 shadow-2xl z-10 overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-4 border-b border-[var(--border)]">
                <div className="flex items-center gap-2 font-heading font-extrabold text-[18px]">
                  <Shield size={20} className="text-[var(--primary-text)]" />
                  <span>Admin Panel</span>
                </div>
                <IconButton
                  tone="ghost"
                  aria-label="Close menu"
                  onClick={() => setDrawerOpen(false)}
                >
                  <X size={20} />
                </IconButton>
              </div>

              <nav className="flex flex-col gap-1 py-3 flex-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = section === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        setSection(item.key);
                        setQuery('');
                        setDrawerOpen(false);
                      }}
                      className={`min-h-[44px] px-3 rounded-[12px] flex items-center justify-between text-[14px] font-semibold cursor-pointer transition-colors ${
                        active
                          ? 'bg-[var(--primary)] text-[#221C18]'
                          : 'hover:bg-[var(--surface-subtle)] text-[var(--text)]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon size={18} />
                        {item.label}
                      </span>
                      {typeof item.count === 'number' && (
                        <span className="text-[12px] opacity-80">
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              <div className="pt-3 border-t border-[var(--border)] flex flex-col gap-2">
                <Button
                  variant="outline"
                  fullWidth
                  onClick={() => navigate('/')}
                >
                  <ArrowLeft size={16} /> Back to App
                </Button>
                <Button
                  variant="alert"
                  fullWidth
                  onClick={async () => {
                    await signOut(auth);
                    logout();
                    navigate('/adminlogin');
                  }}
                >
                  <LogOut size={16} /> Log out
                </Button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Edit BottomSheet */}
      <BottomSheet
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title={`Edit ${editTarget?.kind || ''}`}
      >
        <form onSubmit={handleSaveEdit} className="flex flex-col gap-3">
          {editTarget?.kind === 'user' && (
            <>
              <Input
                label="Name"
                value={fName}
                onChange={(e) => setFName(e.target.value)}
              />
              <Input
                label="Username"
                value={fUsername}
                onChange={(e) => setFUsername(e.target.value)}
              />
              <Input
                label="City"
                value={fCity}
                onChange={(e) => setFCity(e.target.value)}
              />
            </>
          )}

          {editTarget?.kind === 'pet' && (
            <>
              <Input
                label="Pet Name"
                value={fName}
                onChange={(e) => setFName(e.target.value)}
              />
              <Input
                label="Breed"
                value={fBreed}
                onChange={(e) => setFBreed(e.target.value)}
              />
              <Input
                label="Bio"
                value={fBio}
                onChange={(e) => setFBio(e.target.value)}
              />
            </>
          )}

          {editTarget?.kind === 'post' && (
            <>
              <Input
                label="Caption"
                value={fCaption}
                onChange={(e) => setFCaption(e.target.value)}
              />
              <Input
                label="Tags"
                value={fTags}
                onChange={(e) => setFTags(e.target.value)}
              />
              <div className="flex flex-wrap gap-2">
                <Chip
                  active={fCommentsOff}
                  onClick={() => setFCommentsOff((v) => !v)}
                >
                  Comments off
                </Chip>
                <Chip active={fStray} onClick={() => setFStray((v) => !v)}>
                  Stray animal
                </Chip>
                <Chip
                  active={fAdoption}
                  onClick={() => setFAdoption((v) => !v)}
                >
                  Open for adoption
                </Chip>
              </div>
            </>
          )}

          {editTarget?.kind === 'story' && (
            <Input
              label="Caption"
              value={fCaption}
              onChange={(e) => setFCaption(e.target.value)}
            />
          )}

          {editTarget?.kind === 'alert' && (
            <>
              <div className="grid grid-cols-3 gap-2">
                {(['lost', 'found', 'reunited'] as const).map((st) => (
                  <Chip
                    key={st}
                    active={fStatus === st}
                    onClick={() => setFStatus(st)}
                  >
                    {st.toUpperCase()}
                  </Chip>
                ))}
              </div>
              <Input
                label="Location"
                value={fLocation}
                onChange={(e) => setFLocation(e.target.value)}
              />
              <Input
                label="Reward (₹)"
                type="number"
                value={fReward}
                onChange={(e) => setFReward(e.target.value)}
              />
              <Input
                label="Description"
                value={fBio}
                onChange={(e) => setFBio(e.target.value)}
              />
            </>
          )}

          <Button type="submit" fullWidth disabled={saving}>
            {saving ? 'Saving...' : 'Save changes'}
          </Button>
        </form>
      </BottomSheet>
    </div>
  );
}
