import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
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
import { AdminScreen } from '../features/moderation/screens/AdminScreen';
import { NotificationsScreen } from '../features/notifications/screens/NotificationsScreen';
import { ProfileScreen } from '../features/profile/screens/ProfileScreen';
import { SettingsScreen } from '../features/settings/screens/SettingsScreen';
import { CartScreen } from '../features/store/screens/CartScreen';
import { StoreScreen } from '../features/store/screens/StoreScreen';
import { StoryViewerScreen } from '../features/stories/screens/StoryViewerScreen';
import { VetAiConsultScreen } from '../features/vet/screens/VetAiConsultScreen';
import { VetBookScreen } from '../features/vet/screens/VetBookScreen';
import { VetNearbyScreen } from '../features/vet/screens/VetNearbyScreen';
import { VetScreen } from '../features/vet/screens/VetScreen';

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

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Entry & Auth */}
        <Route element={<FullScreenLayout />}>
          <Route path="/welcome" element={<WelcomeScreen />} />
          <Route path="/login" element={<LoginScreen />} />
          <Route path="/onboarding" element={<OnboardingScreen />} />

          {/* Full-screen flows */}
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
          <Route path="/settings" element={<SettingsScreen />} />
          <Route path="/admin" element={<AdminScreen />} />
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

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

