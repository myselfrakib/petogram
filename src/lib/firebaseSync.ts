import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes, uploadString } from 'firebase/storage';
import { db, storage } from './firebase';
import type {
  FoundReport,
  LostAlert,
  ModerationReport,
  OwnerProfile,
  PetProfile,
  PostItem,
  StoryItem,
} from '../types';

export async function uploadMediaDataUrl(
  storagePath: string,
  urlOrDataUrl: string
): Promise<string> {
  if (urlOrDataUrl.startsWith('blob:')) {
    try {
      const res = await fetch(urlOrDataUrl);
      const blob = await res.blob();
      const fileRef = ref(storage, storagePath);
      await uploadBytes(fileRef, blob, {
        contentType: blob.type || 'video/mp4',
      });
      return await getDownloadURL(fileRef);
    } catch (err) {
      console.warn('Storage blob upload fallback:', err);
      return urlOrDataUrl;
    }
  }
  if (!urlOrDataUrl.startsWith('data:')) {
    return urlOrDataUrl;
  }
  try {
    const fileRef = ref(storage, storagePath);
    await uploadString(fileRef, urlOrDataUrl, 'data_url');
    return await getDownloadURL(fileRef);
  } catch (err) {
    console.warn('Storage upload fallback to local dataUrl:', err);
    return urlOrDataUrl;
  }
}

export async function syncAvatarAcrossContent(
  authorId: string,
  newAvatarUrl: string
) {
  if (!authorId) return;
  try {
    const storiesSnap = await getDocs(
      query(collection(db, 'stories'), where('petId', '==', authorId))
    );
    await Promise.all(
      storiesSnap.docs.map((d) =>
        updateDoc(doc(db, 'stories', d.id), { avatar: newAvatarUrl })
      )
    );

    const postsSnap = await getDocs(
      query(collection(db, 'posts'), where('petId', '==', authorId))
    );
    await Promise.all(
      postsSnap.docs.map((d) =>
        updateDoc(doc(db, 'posts', d.id), { petAvatar: newAvatarUrl })
      )
    );
  } catch (err) {
    console.warn('Firestore syncAvatarAcrossContent skipped:', err);
  }
}

export async function saveOwnerToFirestore(owner: OwnerProfile) {
  try {
    const photoUrl = owner.photo
      ? await uploadMediaDataUrl(`users/${owner.uid}/avatar`, owner.photo)
      : '';
    await setDoc(
      doc(db, 'users', owner.uid),
      {
        name: owner.name,
        username: owner.username,
        photo: photoUrl,
        bio: owner.bio || '',
        city: owner.city,
        alertRadiusKm: owner.alertRadiusKm,
        acceptedTerms: owner.acceptedTerms,
      },
      { merge: true }
    );
    await syncAvatarAcrossContent(owner.uid, photoUrl);
  } catch (err) {
    console.warn('Firestore saveOwner skipped:', err);
  }
}

export async function savePetToFirestore(pet: PetProfile) {
  try {
    const avatarUrl = pet.avatar
      ? await uploadMediaDataUrl(
          `pets/${pet.ownerId}/${pet.id}/avatar.jpg`,
          pet.avatar
        )
      : '';
    await setDoc(
      doc(db, 'pets', pet.id),
      { ...pet, avatar: avatarUrl },
      { merge: true }
    );
    await syncAvatarAcrossContent(pet.id, avatarUrl);
  } catch (err) {
    console.warn('Firestore savePet skipped:', err);
  }
}

export async function savePostToFirestore(post: PostItem) {
  try {
    const uploadedMedia = await Promise.all(
      post.media.map(async (m, idx) => {
        const ext = m.mediaType === 'video' ? 'mp4' : 'jpg';
        return {
          ...m,
          url: await uploadMediaDataUrl(
            `posts/${post.ownerId}/${post.id}/media_${idx}.${ext}`,
            m.url
          ),
        };
      })
    );
    await setDoc(doc(db, 'posts', post.id), {
      ...post,
      media: uploadedMedia,
      createdAtMs: Date.now(),
    });
  } catch (err) {
    console.warn('Firestore savePost skipped:', err);
  }
}

export async function saveStoryToFirestore(story: StoryItem) {
  try {
    const ext = story.mediaType === 'video' ? 'mp4' : 'jpg';
    const mediaUrl = await uploadMediaDataUrl(
      `stories/${story.petId}/${story.id}.${ext}`,
      story.mediaUrl
    );
    const avatarUrl = story.avatar
      ? await uploadMediaDataUrl(
          `stories/${story.petId}/${story.id}_avatar.jpg`,
          story.avatar
        )
      : '';
    await setDoc(doc(db, 'stories', story.id), {
      ...story,
      mediaUrl,
      avatar: avatarUrl,
      createdAtMs: Date.now(),
    });
  } catch (err) {
    console.warn('Firestore saveStory skipped:', err);
  }
}

export async function saveLostAlertToFirestore(alert: LostAlert) {
  try {
    const uploadedPhotos = await Promise.all(
      alert.photos.map((p, idx) =>
        uploadMediaDataUrl(
          `lost/${alert.ownerId}/${alert.id}/photo_${idx}.jpg`,
          p
        )
      )
    );
    await setDoc(doc(db, 'lostAlerts', alert.id), {
      ...alert,
      photos: uploadedPhotos,
      createdAtMs: Date.now(),
    });
  } catch (err) {
    console.warn('Firestore saveLostAlert skipped:', err);
  }
}

export async function updateLostAlertInFirestore(
  alertId: string,
  patch: Partial<LostAlert>
) {
  try {
    await updateDoc(doc(db, 'lostAlerts', alertId), patch);
  } catch (err) {
    console.warn('Firestore updateLostAlert skipped:', err);
  }
}

export async function saveFoundReportToFirestore(report: FoundReport) {
  try {
    await setDoc(doc(db, 'foundReports', report.id), {
      ...report,
      createdAtMs: Date.now(),
    });
  } catch (err) {
    console.warn('Firestore saveFoundReport skipped:', err);
  }
}

export async function saveReportToFirestore(report: ModerationReport) {
  try {
    await setDoc(doc(db, 'reports', report.id), {
      ...report,
      createdAtMs: Date.now(),
    });
  } catch (err) {
    console.warn('Firestore saveReport skipped:', err);
  }
}

export function subscribeToLiveCollections(callbacks: {
  onPosts: (posts: PostItem[]) => void;
  onStories: (stories: StoryItem[]) => void;
  onLostAlerts: (alerts: LostAlert[]) => void;
  onFoundReports: (reports: FoundReport[]) => void;
}): Unsubscribe {
  const unsubs: Unsubscribe[] = [];

  try {
    const postsQ = query(
      collection(db, 'posts'),
      orderBy('createdAtMs', 'desc'),
      limit(30)
    );
    unsubs.push(
      onSnapshot(
        postsQ,
        (snap) => {
          const items = snap.docs.map((d) => ({
            ...(d.data() as PostItem),
            id: d.id,
          }));
          callbacks.onPosts(items);
        },
        () => {}
      )
    );

    const storiesQ = query(
      collection(db, 'stories'),
      orderBy('createdAtMs', 'desc'),
      limit(30)
    );
    unsubs.push(
      onSnapshot(
        storiesQ,
        (snap) => {
          const items = snap.docs.map((d) => ({
            ...(d.data() as StoryItem),
            id: d.id,
          }));
          callbacks.onStories(items);
        },
        () => {}
      )
    );

    const lostQ = query(
      collection(db, 'lostAlerts'),
      orderBy('createdAtMs', 'desc'),
      limit(30)
    );
    unsubs.push(
      onSnapshot(
        lostQ,
        (snap) => {
          const items = snap.docs.map((d) => ({
            ...(d.data() as LostAlert),
            id: d.id,
          }));
          callbacks.onLostAlerts(items);
        },
        () => {}
      )
    );

    const foundQ = query(
      collection(db, 'foundReports'),
      orderBy('createdAtMs', 'desc'),
      limit(30)
    );
    unsubs.push(
      onSnapshot(
        foundQ,
        (snap) => {
          const items = snap.docs.map((d) => ({
            ...(d.data() as FoundReport),
            id: d.id,
          }));
          callbacks.onFoundReports(items);
        },
        () => {}
      )
    );
  } catch {
    // Ignore if Firestore rules restrict unauthenticated reads
  }

  return () => {
    unsubs.forEach((u) => u());
  };
}

