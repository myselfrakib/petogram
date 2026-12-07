import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from './firebase';
import type {
  FoundReport,
  LostAlert,
  ModerationReport,
  OwnerProfile,
  PetProfile,
  PostItem,
  StoryItem,
} from '../types';

export interface AdminUserDoc extends OwnerProfile {
  banned?: boolean;
}

export interface AdminAccountDoc {
  uid: string;
  email: string;
  isAdmin: boolean;
  createdAtMs?: number;
}

export interface AdminCollectionsState {
  users: AdminUserDoc[];
  pets: PetProfile[];
  posts: PostItem[];
  stories: StoryItem[];
  lostAlerts: LostAlert[];
  foundReports: FoundReport[];
  reports: ModerationReport[];
  admins: AdminAccountDoc[];
}

export function subscribeAdminCollections(
  onUpdate: (patch: Partial<AdminCollectionsState>) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const unsubs: Unsubscribe[] = [];

  const bind = <T>(
    colName: string,
    key: keyof AdminCollectionsState,
    mapDoc: (id: string, data: Record<string, unknown>) => T
  ) => {
    unsubs.push(
      onSnapshot(
        collection(db, colName),
        (snap) => {
          const rows = snap.docs.map((d) =>
            mapDoc(d.id, d.data() as Record<string, unknown>)
          );
          onUpdate({ [key]: rows } as Partial<AdminCollectionsState>);
        },
        (err) => {
          onError?.(err);
        }
      )
    );
  };

  bind<AdminUserDoc>('users', 'users', (id, data) => ({
    ...(data as unknown as AdminUserDoc),
    uid: (data.uid as string) || id,
  }));

  bind<PetProfile>('pets', 'pets', (id, data) => ({
    ...(data as unknown as PetProfile),
    id: (data.id as string) || id,
  }));

  bind<PostItem>('posts', 'posts', (id, data) => ({
    ...(data as unknown as PostItem),
    id: (data.id as string) || id,
    media: Array.isArray(data.media) ? data.media : [],
    tags: Array.isArray(data.tags) ? data.tags : [],
    comments: Array.isArray(data.comments) ? data.comments : [],
  }));

  bind<StoryItem>('stories', 'stories', (id, data) => ({
    ...(data as unknown as StoryItem),
    id: (data.id as string) || id,
  }));

  bind<LostAlert>('lostAlerts', 'lostAlerts', (id, data) => ({
    ...(data as unknown as LostAlert),
    id: (data.id as string) || id,
    photos: Array.isArray(data.photos) ? data.photos : [],
    sightings: Array.isArray(data.sightings) ? data.sightings : [],
  }));

  bind<FoundReport>('foundReports', 'foundReports', (id, data) => ({
    ...(data as unknown as FoundReport),
    id: (data.id as string) || id,
  }));

  bind<ModerationReport>('reports', 'reports', (id, data) => ({
    ...(data as unknown as ModerationReport),
    id: (data.id as string) || id,
  }));

  bind<AdminAccountDoc>('admins', 'admins', (id, data) => ({
    uid: id,
    email: String(data.email || ''),
    isAdmin: data.isAdmin === true,
    createdAtMs: typeof data.createdAtMs === 'number' ? data.createdAtMs : undefined,
  }));

  return () => {
    unsubs.forEach((u) => u());
  };
}

export async function adminUpdateDoc(
  colName: string,
  docId: string,
  patch: Record<string, unknown>
) {
  await updateDoc(doc(db, colName, docId), patch);
}

export async function adminDeleteDoc(colName: string, docId: string) {
  await deleteDoc(doc(db, colName, docId));
}

