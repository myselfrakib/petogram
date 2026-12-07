import { create } from 'zustand';
import {
  saveFoundReportToFirestore,
  saveLostAlertToFirestore,
  saveOwnerToFirestore,
  savePetToFirestore,
  savePostToFirestore,
  saveReportToFirestore,
  saveStoryToFirestore,
  updateLostAlertInFirestore,
} from '../lib/firebaseSync';
import {
  INITIAL_BOOKINGS,
  INITIAL_CHATS,
  INITIAL_FOUND_REPORTS,
  INITIAL_HEALTH_RECORDS,
  INITIAL_LOST_ALERTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_OWNER,
  INITIAL_POSTS,
  INITIAL_PRODUCTS,
  INITIAL_REPORTS,
  INITIAL_STORIES,
  INITIAL_VETS,
} from '../lib/mockData';
import type {
  AppNotification,
  CartItem,
  ChatThread,
  FoundReport,
  HealthRecord,
  LostAlert,
  ModerationReport,
  OwnerProfile,
  PetProfile,
  PostItem,
  ProductItem,
  Sighting,
  StoryItem,
  VetBooking,
  VetClinic,
} from '../types';

export interface ToastMessage {
  id: string;
  text: string;
  tone?: 'default' | 'success' | 'alert';
}

interface AppState {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;

  isOffline: boolean;
  setOffline: (offline: boolean) => void;

  toasts: ToastMessage[];
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;

  isAuthenticated: boolean;
  authReady: boolean;
  setAuthReady: (ready: boolean) => void;
  loginDemo: () => void;
  logout: () => void;
  setFirebaseUser: (user: { uid: string; name?: string | null; phone?: string | null; photo?: string | null; isAdmin?: boolean }) => void;
  mergeRemotePosts: (remote: PostItem[]) => void;
  mergeRemoteStories: (remote: StoryItem[]) => void;
  mergeRemoteLostAlerts: (remote: LostAlert[]) => void;
  mergeRemoteFoundReports: (remote: FoundReport[]) => void;

  owner: OwnerProfile;
  hydrateOwner: (patch: Partial<OwnerProfile>) => void;
  updateOwner: (patch: Partial<OwnerProfile>) => void;

  pets: PetProfile[];
  activePetId: string;
  setPets: (pets: PetProfile[]) => void;
  setActivePet: (petId: string) => void;
  addPet: (pet: PetProfile) => void;
  updatePet: (petId: string, patch: Partial<PetProfile>) => void;

  posts: PostItem[];
  followedHandles: string[];
  blockedHandles: string[];
  mutedHandles: string[];
  toggleLike: (postId: string) => void;
  toggleSave: (postId: string) => void;
  toggleFollow: (handle: string) => void;
  addComment: (postId: string, text: string) => void;
  addPost: (post: PostItem) => void;
  deletePost: (postId: string) => void;
  toggleCommentsOff: (postId: string) => void;
  blockHandle: (handle: string) => void;
  unblockHandle: (handle: string) => void;
  muteHandle: (handle: string) => void;

  stories: StoryItem[];
  addStory: (story: StoryItem) => void;
  markStoryViewed: (storyId: string) => void;

  lostAlerts: LostAlert[];
  foundReports: FoundReport[];
  dismissedBannerAlertId: string | null;
  dismissBanner: (alertId: string) => void;
  addLostAlert: (alert: LostAlert) => void;
  addSighting: (alertId: string, sighting: Sighting) => void;
  updateAlertStatus: (alertId: string, status: LostAlert['status']) => void;
  widenAlertRadius: (alertId: string) => void;
  addFoundReport: (report: FoundReport) => void;

  products: ProductItem[];
  cart: CartItem[];
  orders: { id: string; date: string; totalInr: number; itemsCount: number; status: string }[];
  notifyStore: boolean;
  setNotifyStore: (v: boolean) => void;
  addToCart: (product: ProductItem) => void;
  updateCartQty: (productId: string, delta: number) => void;
  placeOrder: () => string;

  vets: VetClinic[];
  bookings: VetBooking[];
  healthRecords: HealthRecord[];
  addBooking: (booking: VetBooking) => void;
  addHealthRecord: (record: HealthRecord) => void;

  chats: ChatThread[];
  sendMessage: (chatId: string, text: string) => void;
  startChatWith: (peerName: string, peerHandle: string, peerAvatar: string, contextBadge?: string) => string;

  notifications: AppNotification[];
  markAllNotificationsRead: () => void;
  toggleNotificationFollowBack: (id: string) => void;

  reports: ModerationReport[];
  addReport: (report: Omit<ModerationReport, 'id' | 'createdAt' | 'status'>) => void;
  resolveReport: (id: string) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  theme: 'light',
  toggleTheme: () =>
    set((s) => {
      const next = s.theme === 'light' ? 'dark' : 'light';
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', next === 'dark');
      }
      return { theme: next };
    }),
  setTheme: (theme) =>
    set(() => {
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', theme === 'dark');
      }
      return { theme };
    }),

  isOffline: false,
  setOffline: (isOffline) => set({ isOffline }),

  toasts: [],
  showToast: (text, tone = 'default') => {
    const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    set((s) => ({ toasts: [...s.toasts, { id, text, tone }] }));
    setTimeout(() => {
      get().dismissToast(id);
    }, 3000);
  },
  dismissToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  isAuthenticated: false,
  authReady: false,
  setAuthReady: (authReady) => set({ authReady }),
  loginDemo: () => set({ isAuthenticated: true }),
  logout: () =>
    set((s) => ({
      isAuthenticated: false,
      pets: [],
      activePetId: '',
      owner: { ...s.owner, isAdmin: false },
    })),
  setFirebaseUser: (user) =>
    set((s) => ({
      isAuthenticated: true,
      owner: {
        ...s.owner,
        uid: user.uid,
        name: user.name || s.owner.name,
        phone: user.phone || s.owner.phone,
        photo: user.photo || s.owner.photo,
        isAdmin: Boolean(user.isAdmin),
      },
    })),
  mergeRemotePosts: (remote) =>
    set((s) => {
      const remoteIds = new Set(remote.map((r) => r.id));
      const localOnly = s.posts.filter((p) => !remoteIds.has(p.id));
      return { posts: [...remote, ...localOnly] };
    }),
  mergeRemoteStories: (remote) =>
    set((s) => {
      const remoteIds = new Set(remote.map((r) => r.id));
      const localOnly = s.stories.filter((st) => !remoteIds.has(st.id));
      return { stories: [...remote, ...localOnly] };
    }),
  mergeRemoteLostAlerts: (remote) =>
    set((s) => {
      const remoteIds = new Set(remote.map((r) => r.id));
      const localOnly = s.lostAlerts.filter((a) => !remoteIds.has(a.id));
      return { lostAlerts: [...remote, ...localOnly] };
    }),
  mergeRemoteFoundReports: (remote) =>
    set((s) => {
      const remoteIds = new Set(remote.map((r) => r.id));
      const localOnly = s.foundReports.filter((f) => !remoteIds.has(f.id));
      return { foundReports: [...remote, ...localOnly] };
    }),

  owner: INITIAL_OWNER,
  hydrateOwner: (patch) =>
    set((s) => ({ owner: { ...s.owner, ...patch } })),
  updateOwner: (patch) =>
    set((s) => {
      const nextOwner = { ...s.owner, ...patch };
      void saveOwnerToFirestore(nextOwner);
      return { owner: nextOwner };
    }),

  pets: [],
  activePetId: '',
  setPets: (pets) =>
    set((s) => ({
      pets,
      activePetId:
        pets.some((p) => p.id === s.activePetId)
          ? s.activePetId
          : pets[0]?.id || '',
    })),
  setActivePet: (activePetId) => set({ activePetId }),
  addPet: (pet) => {
    void savePetToFirestore(pet);
    set((s) => ({ pets: [...s.pets, pet], activePetId: pet.id }));
  },
  updatePet: (petId, patch) =>
    set((s) => {
      const updated = s.pets.map((p) =>
        p.id === petId ? { ...p, ...patch } : p
      );
      const target = updated.find((p) => p.id === petId);
      if (target) void savePetToFirestore(target);
      return { pets: updated };
    }),

  posts: INITIAL_POSTS,
  followedHandles: ['bruno_the_lab', 'simba_golden', 'kiwi_budgie'],
  blockedHandles: [],
  mutedHandles: [],

  toggleLike: (postId) =>
    set((s) => ({
      posts: s.posts.map((p) => {
        if (p.id !== postId) return p;
        const nextLiked = !p.likedByMe;
        return {
          ...p,
          likedByMe: nextLiked,
          likeCount: p.likeCount + (nextLiked ? 1 : -1),
        };
      }),
    })),

  toggleSave: (postId) =>
    set((s) => ({
      posts: s.posts.map((p) =>
        p.id === postId ? { ...p, savedByMe: !p.savedByMe } : p
      ),
    })),

  toggleFollow: (handle) =>
    set((s) => {
      const exists = s.followedHandles.includes(handle);
      return {
        followedHandles: exists
          ? s.followedHandles.filter((h) => h !== handle)
          : [...s.followedHandles, handle],
      };
    }),

  addComment: (postId, text) =>
    set((s) => {
      const activePet = s.pets.find((p) => p.id === s.activePetId) || s.pets[0];
      return {
        posts: s.posts.map((p) => {
          if (p.id !== postId) return p;
          return {
            ...p,
            commentCount: p.commentCount + 1,
            comments: [
              ...p.comments,
              {
                id: `c_${Date.now()}`,
                petId: activePet?.id || s.owner.uid,
                petHandle: activePet?.handle || s.owner.username,
                petAvatar: activePet?.avatar || s.owner.photo,
                text,
                createdAt: 'Just now',
                likes: 0,
              },
            ],
          };
        }),
      };
    }),

  addPost: (post) => {
    void savePostToFirestore(post);
    set((s) => ({
      posts: [post, ...s.posts],
      pets: s.pets.map((pet) =>
        pet.id === post.petId ? { ...pet, postsCount: pet.postsCount + 1 } : pet
      ),
    }));
  },

  deletePost: (postId) =>
    set((s) => ({
      posts: s.posts.filter((p) => p.id !== postId),
    })),

  toggleCommentsOff: (postId) =>
    set((s) => ({
      posts: s.posts.map((p) =>
        p.id === postId ? { ...p, commentsOff: !p.commentsOff } : p
      ),
    })),

  blockHandle: (handle) =>
    set((s) => ({
      blockedHandles: s.blockedHandles.includes(handle)
        ? s.blockedHandles
        : [...s.blockedHandles, handle],
      followedHandles: s.followedHandles.filter((h) => h !== handle),
    })),

  unblockHandle: (handle) =>
    set((s) => ({
      blockedHandles: s.blockedHandles.filter((h) => h !== handle),
    })),

  muteHandle: (handle) =>
    set((s) => ({
      mutedHandles: s.mutedHandles.includes(handle)
        ? s.mutedHandles
        : [...s.mutedHandles, handle],
    })),

  stories: INITIAL_STORIES,
  addStory: (story) => {
    void saveStoryToFirestore(story);
    set((s) => ({ stories: [story, ...s.stories] }));
  },
  markStoryViewed: (storyId) =>
    set((s) => ({
      stories: s.stories.map((st) =>
        st.id === storyId ? { ...st, viewed: true } : st
      ),
    })),

  lostAlerts: INITIAL_LOST_ALERTS,
  foundReports: INITIAL_FOUND_REPORTS,
  dismissedBannerAlertId: null,
  dismissBanner: (alertId) => set({ dismissedBannerAlertId: alertId }),
  addLostAlert: (alert) => {
    void saveLostAlertToFirestore(alert);
    set((s) => ({ lostAlerts: [alert, ...s.lostAlerts] }));
  },
  addSighting: (alertId, sighting) =>
    set((s) => {
      const next = s.lostAlerts.map((a) =>
        a.id === alertId ? { ...a, sightings: [sighting, ...a.sightings] } : a
      );
      const target = next.find((a) => a.id === alertId);
      if (target) {
        void updateLostAlertInFirestore(alertId, { sightings: target.sightings });
      }
      return { lostAlerts: next };
    }),
  updateAlertStatus: (alertId, status) => {
    void updateLostAlertInFirestore(alertId, { status });
    set((s) => ({
      lostAlerts: s.lostAlerts.map((a) =>
        a.id === alertId ? { ...a, status } : a
      ),
    }));
  },
  widenAlertRadius: (alertId) =>
    set((s) => {
      const steps: (1 | 2 | 5 | 10 | 25)[] = [1, 2, 5, 10, 25];
      return {
        lostAlerts: s.lostAlerts.map((a) => {
          if (a.id !== alertId) return a;
          const idx = steps.indexOf(a.radiusKm);
          const next = steps[Math.min(steps.length - 1, idx + 1)];
          void updateLostAlertInFirestore(alertId, { radiusKm: next });
          return { ...a, radiusKm: next };
        }),
      };
    }),
  addFoundReport: (report) => {
    void saveFoundReportToFirestore(report);
    set((s) => ({ foundReports: [report, ...s.foundReports] }));
  },

  products: INITIAL_PRODUCTS,
  cart: [{ product: INITIAL_PRODUCTS[0], qty: 1 }],
  orders: [
    {
      id: 'ORD-4821',
      date: '28 Nov 2026',
      totalInr: 1299,
      itemsCount: 1,
      status: 'Delivered',
    },
  ],
  notifyStore: false,
  setNotifyStore: (notifyStore) => set({ notifyStore }),
  addToCart: (product) =>
    set((s) => {
      const existing = s.cart.find((c) => c.product.id === product.id);
      if (existing) {
        return {
          cart: s.cart.map((c) =>
            c.product.id === product.id ? { ...c, qty: c.qty + 1 } : c
          ),
        };
      }
      return { cart: [...s.cart, { product, qty: 1 }] };
    }),
  updateCartQty: (productId, delta) =>
    set((s) => ({
      cart: s.cart
        .map((c) =>
          c.product.id === productId ? { ...c, qty: c.qty + delta } : c
        )
        .filter((c) => c.qty > 0),
    })),
  placeOrder: () => {
    const state = get();
    const total = state.cart.reduce(
      (sum, item) => sum + item.product.priceInr * item.qty,
      0
    );
    const count = state.cart.reduce((sum, item) => sum + item.qty, 0);
    const id = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    set((s) => ({
      cart: [],
      orders: [
        {
          id,
          date: 'Just now',
          totalInr: total,
          itemsCount: count,
          status: 'Confirmed',
        },
        ...s.orders,
      ],
    }));
    return id;
  },

  vets: INITIAL_VETS,
  bookings: INITIAL_BOOKINGS,
  healthRecords: INITIAL_HEALTH_RECORDS,
  addBooking: (booking) =>
    set((s) => ({ bookings: [booking, ...s.bookings] })),
  addHealthRecord: (record) =>
    set((s) => ({ healthRecords: [record, ...s.healthRecords] })),

  chats: INITIAL_CHATS,
  sendMessage: (chatId, text) =>
    set((s) => ({
      chats: s.chats.map((c) =>
        c.id === chatId
          ? {
              ...c,
              lastMessage: text,
              updatedAt: 'Just now',
              messages: [
                ...c.messages,
                {
                  id: `msg_${Date.now()}`,
                  sender: 'me',
                  text,
                  time: 'Now',
                },
              ],
            }
          : c
      ),
    })),
  startChatWith: (peerName, peerHandle, peerAvatar, contextBadge) => {
    const existing = get().chats.find((c) => c.peerHandle === peerHandle);
    if (existing) return existing.id;
    const id = `chat_${Date.now()}`;
    set((s) => ({
      chats: [
        {
          id,
          peerName,
          peerHandle,
          peerAvatar,
          contextBadge,
          lastMessage: 'Started a conversation',
          updatedAt: 'Now',
          unread: 0,
          messages: [],
        },
        ...s.chats,
      ],
    }));
    return id;
  },

  notifications: INITIAL_NOTIFICATIONS,
  markAllNotificationsRead: () =>
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
    })),
  toggleNotificationFollowBack: (id) =>
    set((s) => ({
      notifications: s.notifications.map((n) =>
        n.id === id ? { ...n, followedBack: !n.followedBack } : n
      ),
    })),

  reports: INITIAL_REPORTS,
  addReport: (report) =>
    set((s) => {
      const item: ModerationReport = {
        ...report,
        id: `rep_${Date.now()}`,
        createdAt: 'Just now',
        status: 'pending',
      };
      void saveReportToFirestore(item);
      return { reports: [item, ...s.reports] };
    }),
  resolveReport: (id) =>
    set((s) => ({
      reports: s.reports.map((r) =>
        r.id === id ? { ...r, status: 'resolved' } : r
      ),
    })),
}));

