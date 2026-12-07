import React, { useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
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
  const updateOwner = useAppStore((s) => s.updateOwner);
  const setPets = useAppStore((s) => s.setPets);
  const logout = useAppStore((s) => s.logout);
  const setAuthReady = useAppStore((s) => s.setAuthReady);
  const mergeRemotePosts = useAppStore((s) => s.mergeRemotePosts);
  const mergeRemoteStories = useAppStore((s) => s.mergeRemoteStories);
  const mergeRemoteLostAlerts = useAppStore((s) => s.mergeRemoteLostAlerts);
  const mergeRemoteFoundReports = useAppStore((s) => s.mergeRemoteFoundReports);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (user) {
        let isAdmin = false;
        try {
          const adminSnap = await getDoc(doc(db, 'admins', user.uid));
          isAdmin = adminSnap.exists() && adminSnap.data()?.isAdmin === true;
        } catch {
          isAdmin = false;
        }
        setFirebaseUser({
          uid: user.uid,
          name: user.displayName,
          phone: user.phoneNumber,
          photo: user.photoURL,
          isAdmin,
        });

        try {
          const userSnap = await getDoc(doc(db, 'users', user.uid));
          if (userSnap.exists()) {
            const uData = userSnap.data();
            updateOwner({
              name: uData.name || user.displayName || '',
              username: uData.username || '',
              city: uData.city || 'Kolkata',
              photo: uData.photo || user.photoURL || '',
              alertRadiusKm: uData.alertRadiusKm || 5,
            });
          }

          const petsSnap = await getDocs(
            query(collection(db, 'pets'), where('ownerId', '==', user.uid))
          );
          const loadedPets = petsSnap.docs.map((d) => ({
            ...(d.data() as PetProfile),
            id: d.id,
          }));
          setPets(loadedPets);
        } catch {
          setPets([]);
        }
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
      unsubAuth();
      unsubDb();
    };
  }, [
    setFirebaseUser,
    updateOwner,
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
