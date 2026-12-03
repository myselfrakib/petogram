import React, { useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { subscribeToLiveCollections } from '../lib/firebaseSync';
import { useAppStore } from '../store/useAppStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2,
      retry: 1,
    },
  },
});

export function AppProviders({ children }: { children: React.ReactNode }) {
  const setFirebaseUser = useAppStore((s) => s.setFirebaseUser);
  const mergeRemotePosts = useAppStore((s) => s.mergeRemotePosts);
  const mergeRemoteLostAlerts = useAppStore((s) => s.mergeRemoteLostAlerts);
  const mergeRemoteFoundReports = useAppStore((s) => s.mergeRemoteFoundReports);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        setFirebaseUser({
          uid: user.uid,
          name: user.displayName,
          phone: user.phoneNumber,
          photo: user.photoURL,
        });
      }
    });

    const unsubDb = subscribeToLiveCollections({
      onPosts: mergeRemotePosts,
      onLostAlerts: mergeRemoteLostAlerts,
      onFoundReports: mergeRemoteFoundReports,
    });

    return () => {
      unsubAuth();
      unsubDb();
    };
  }, [
    setFirebaseUser,
    mergeRemotePosts,
    mergeRemoteLostAlerts,
    mergeRemoteFoundReports,
  ]);

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
