import React, { useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { onAuthStateChanged } from 'firebase/auth';
import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { subscribeToLiveCollections } from '../lib/firebaseSync';
import { useAppStore } from '../store/useAppStore';
import type { PetProfile } from '../types';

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
  const hydrateOwner = useAppStore((s) => s.hydrateOwner);
  const setPets = useAppStore((s) => s.setPets);
  const logout = useAppStore((s) => s.logout);
  const setAuthReady = useAppStore((s) => s.setAuthReady);
  const mergeRemotePosts = useAppStore((s) => s.mergeRemotePosts);
  const mergeRemoteStories = useAppStore((s) => s.mergeRemoteStories);
  const mergeRemoteLostAlerts = useAppStore((s) => s.mergeRemoteLostAlerts);
  const mergeRemoteFoundReports = useAppStore((s) => s.mergeRemoteFoundReports);

  useEffect(() => {
    let unsubUser: Unsubscribe | null = null;
    let unsubPets: Unsubscribe | null = null;
    let unsubAdmin: Unsubscribe | null = null;

    const cleanupUserSubs = () => {
      unsubUser?.();
      unsubPets?.();
      unsubAdmin?.();
      unsubUser = null;
      unsubPets = null;
      unsubAdmin = null;
    };

    const unsubAuth = onAuthStateChanged(auth, (user) => {
      cleanupUserSubs();

      if (user) {
        setFirebaseUser({
          uid: user.uid,
          name: user.displayName,
          phone: user.phoneNumber,
          photo: user.photoURL,
          isAdmin: false,
        });

        unsubAdmin = onSnapshot(
          doc(db, 'admins', user.uid),
          (adminSnap) => {
            const isAdmin =
              adminSnap.exists() && adminSnap.data()?.isAdmin === true;
            setFirebaseUser({
              uid: user.uid,
              name: user.displayName,
              phone: user.phoneNumber,
              photo: user.photoURL,
              isAdmin,
            });
          },
          () => {}
        );

        unsubUser = onSnapshot(
          doc(db, 'users', user.uid),
          (userSnap) => {
            if (userSnap.exists()) {
              const uData = userSnap.data();
              hydrateOwner({
                name: uData.name || user.displayName || '',
                username: uData.username || '',
                city: uData.city || 'Kolkata',
                photo: uData.photo || '',
                bio: uData.bio || '',
                alertRadiusKm: uData.alertRadiusKm || 5,
              });
            }
          },
          () => {}
        );

        unsubPets = onSnapshot(
          query(collection(db, 'pets'), where('ownerId', '==', user.uid)),
          (petsSnap) => {
            const loadedPets = petsSnap.docs.map((d) => ({
              ...(d.data() as PetProfile),
              id: d.id,
            }));
            setPets(loadedPets);
          },
          () => {}
        );
      } else {
        logout();
      }
      setAuthReady(true);
    });

    const unsubDb = subscribeToLiveCollections({
      onPosts: mergeRemotePosts,
      onStories: mergeRemoteStories,
      onLostAlerts: mergeRemoteLostAlerts,
      onFoundReports: mergeRemoteFoundReports,
    });

    return () => {
      cleanupUserSubs();
      unsubAuth();
      unsubDb();
    };
  }, [
    setFirebaseUser,
    hydrateOwner,
    setPets,
    logout,
    setAuthReady,
    mergeRemotePosts,
    mergeRemoteStories,
    mergeRemoteLostAlerts,
    mergeRemoteFoundReports,
  ]);

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
