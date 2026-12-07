import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { BottomNav } from '../components/layout/BottomNav';
import { Skeleton, ToastHost } from '../components/ui';
import { LoginScreen } from '../features/auth/screens/LoginScreen';
import { OnboardingScreen } from '../features/auth/screens/OnboardingScreen';
import { WelcomeScreen } from '../features/auth/screens/WelcomeScreen';
import { InboxScreen } from '../features/chat/screens/InboxScreen';
import { CreateScreen } from '../features/create/screens/CreateScreen';
import { ExploreScreen } from '../features/explore/screens/ExploreScreen';
import { ReelsScreen } from '../features/explore/screens/ReelsScreen';
import { HomeScreen } from '../features/feed/screens/HomeScreen';
import { PostDetailScreen } from '../features/feed/screens/PostDetailScreen';
import { AlertDetailScreen } from '../features/lostfound/screens/AlertDetailScreen';
import { FoundReportScreen } from '../features/lostfound/screens/FoundReportScreen';
import { LostFoundScreen } from '../features/lostfound/screens/LostFoundScreen';
import { ReportLostScreen } from '../features/lostfound/screens/ReportLostScreen';
import { AdminLoginScreen } from '../features/moderation/screens/AdminLoginScreen';
import { AdminScreen } from '../features/moderation/screens/AdminScreen';
import { NotificationsScreen } from '../features/notifications/screens/NotificationsScreen';
import { AddPetScreen } from '../features/pets/screens/AddPetScreen';
import { EditProfileScreen } from '../features/profile/screens/EditProfileScreen';
import { ProfileScreen } from '../features/profile/screens/ProfileScreen';
import { SettingsScreen } from '../features/settings/screens/SettingsScreen';
import { CartScreen } from '../features/store/screens/CartScreen';
import { StoreScreen } from '../features/store/screens/StoreScreen';
import { StoryViewerScreen } from '../features/stories/screens/StoryViewerScreen';
import { VetAiConsultScreen } from '../features/vet/screens/VetAiConsultScreen';
import { VetBookScreen } from '../features/vet/screens/VetBookScreen';
import { VetNearbyScreen } from '../features/vet/screens/VetNearbyScreen';
import { VetScreen } from '../features/vet/screens/VetScreen';
import { useAppStore } from '../store/useAppStore';

function RequireAuth() {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const authReady = useAppStore((s) => s.authReady);

  if (!authReady) {
    return (
      <div className="p-4 flex flex-col gap-3">
        <Skeleton className="h-[180px] w-full" />
        <Skeleton className="h-[120px] w-full" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

function RequireAdmin() {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const authReady = useAppStore((s) => s.authReady);
  const isAdmin = useAppStore((s) => s.owner.isAdmin);

  if (!authReady) {
    return (
      <div className="p-4 flex flex-col gap-3">
        <Skeleton className="h-[160px] w-full" />
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/adminlogin" replace />;
  }

  return <Outlet />;
}

function TabsLayout() {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}

function FullScreenLayout() {
  return (
    <AppShell hideNav>
      <Outlet />
    </AppShell>
  );
}

function AdminLayout() {
  return (
    <div className="min-h-screen w-full bg-[var(--bg)] text-[var(--text)] flex flex-col">
      <ToastHost />
      <Outlet />
    </div>
  );
}

const TAB_ORDER = ['/', '/explore', '/lost', '/store', '/vet', '/profile'];

const slideVariants = {
  enter: (dir: number) => ({
    x: dir >= 0 ? 48 : -48,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (dir: number) => ({
    x: dir >= 0 ? -48 : 48,
    opacity: 0,
  }),
};

function AnimatedRoutes() {
  const location = useLocation();
  const navType = useNavigationType();
  const prevPathRef = useRef(location.pathname);
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const authReady = useAppStore((s) => s.authReady);

  const showBottomNav =
    isAuthenticated &&
    authReady &&
    (TAB_ORDER.includes(location.pathname) ||
      location.pathname.startsWith('/pet/'));

  const prevIdx = TAB_ORDER.indexOf(prevPathRef.current);
  const nextIdx = TAB_ORDER.indexOf(location.pathname);

  let direction = 1;
  if (navType === 'POP') {
    direction = -1;
  } else if (prevIdx !== -1 && nextIdx !== -1) {
    direction = nextIdx >= prevIdx ? 1 : -1;
  }

  useEffect(() => {
    prevPathRef.current = location.pathname;
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <>
      <AnimatePresence mode="wait" initial={false} custom={direction}>
        <motion.div
          key={location.pathname}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="w-full min-h-screen"
        >
          <Routes location={location}>
          {/* Public Entry & Auth */}
          <Route element={<FullScreenLayout />}>
            <Route path="/welcome" element={<WelcomeScreen />} />
            <Route path="/login" element={<LoginScreen />} />
            <Route path="/adminlogin" element={<AdminLoginScreen />} />
          </Route>

          {/* Protected full-screen flows */}
          <Route element={<RequireAuth />}>
            <Route element={<FullScreenLayout />}>
              <Route path="/onboarding" element={<OnboardingScreen />} />
              <Route path="/create" element={<CreateScreen />} />
              <Route path="/reels" element={<ReelsScreen />} />
              <Route path="/stories/:petId" element={<StoryViewerScreen />} />
              <Route path="/p/:postId" element={<PostDetailScreen />} />
              <Route path="/lost/new" element={<ReportLostScreen />} />
              <Route path="/lost/:alertId" element={<AlertDetailScreen />} />
              <Route path="/found/new" element={<FoundReportScreen />} />
              <Route path="/cart" element={<CartScreen />} />
              <Route path="/vet/ai" element={<VetAiConsultScreen />} />
              <Route path="/vet/nearby" element={<VetNearbyScreen />} />
              <Route path="/vet/book/:vetId" element={<VetBookScreen />} />
              <Route path="/inbox" element={<InboxScreen />} />
              <Route path="/inbox/:chatId" element={<InboxScreen />} />
              <Route path="/notifications" element={<NotificationsScreen />} />
              <Route path="/pets/new" element={<AddPetScreen />} />
              <Route path="/profile/edit" element={<EditProfileScreen />} />
              <Route path="/settings" element={<SettingsScreen />} />
            </Route>

            {/* Main 6-tab shell */}
            <Route element={<TabsLayout />}>
              <Route path="/" element={<HomeScreen />} />
              <Route path="/explore" element={<ExploreScreen />} />
              <Route path="/lost" element={<LostFoundScreen />} />
              <Route path="/store" element={<StoreScreen />} />
              <Route path="/vet" element={<VetScreen />} />
              <Route path="/profile" element={<ProfileScreen />} />
              <Route path="/pet/:petId" element={<ProfileScreen />} />
            </Route>
          </Route>

          {/* Protected Admin Dashboard */}
          <Route element={<RequireAdmin />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin" element={<AdminScreen />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </motion.div>
      </AnimatePresence>
      {showBottomNav && <BottomNav />}
    </>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <AnimatedRoutes />
    </BrowserRouter>
  );
}
