export type Species = 'Dog' | 'Cat' | 'Bird' | 'Fish' | 'Rabbit' | 'Other';

export interface OwnerProfile {
  uid: string;
  name: string;
  username: string;
  photo: string;
  bio?: string;
  city: string;
  phone?: string;
  alertRadiusKm: number;
  acceptedTerms: boolean;
  isAdmin?: boolean;
}

export interface PetProfile {
  id: string;
  ownerId: string;
  ownerName: string;
  handle: string;
  name: string;
  species: Species;
  breed: string;
  sex: 'Male' | 'Female';
  ageText: string;
  dob?: string;
  colour: string;
  marks?: string;
  vaccinated: boolean;
  vaccinationDate?: string;
  bio: string;
  city: string;
  avatar: string;
  accentBg: string;
  postsCount: number;
  followersCount: number;
  followingCount: number;
  highlights: { id: string; title: string; color: string }[];
}

export interface PostComment {
  id: string;
  petId: string;
  petHandle: string;
  petAvatar: string;
  text: string;
  createdAt: string;
  likes: number;
  liked?: boolean;
  parentId?: string;
}

export interface PostItem {
  id: string;
  petId: string;
  ownerId: string;
  petHandle: string;
  petName: string;
  petAvatar: string;
  species: Species;
  location: string;
  type: 'post' | 'reel';
  media: {
    url: string;
    alt: string;
    mediaType?: 'image' | 'video';
    filter?: string;
    bgColor: string;
  }[];
  isStray?: boolean;
  openForAdoption?: boolean;
  caption: string;
  tags: string[];
  likeCount: number;
  commentCount: number;
  likedByMe?: boolean;
  savedByMe?: boolean;
  commentsOff?: boolean;
  createdAt: string;
  comments: PostComment[];
}

export interface StoryItem {
  id: string;
  petId: string;
  petHandle: string;
  petName: string;
  avatar: string;
  ringColor: string;
  bgColor: string;
  mediaUrl: string;
  mediaType?: 'image' | 'video';
  caption: string;
  createdAt: string;
  expiresAt: string;
  viewed?: boolean;
  likedByMe?: boolean;
  likeCount?: number;
}

export interface Sighting {
  id: string;
  byName: string;
  timeText: string;
  locationText: string;
  lat: number;
  lng: number;
  note: string;
  photo?: string;
}

export interface LostAlert {
  id: string;
  ownerId: string;
  ownerName: string;
  petId: string;
  petName: string;
  species: Species;
  breed: string;
  sex: 'Male' | 'Female';
  ageText: string;
  collar: string;
  temperament: string;
  description: string;
  photos: string[];
  accentBg: string;
  lastSeenAt: string;
  approxLocation: string;
  lat: number;
  lng: number;
  geohash: string;
  radiusKm: 1 | 2 | 5 | 10 | 25;
  rewardInr?: number;
  status: 'lost' | 'found' | 'reunited';
  contactMode: 'chat' | 'call' | 'both';
  whatsappNumber?: string;
  callNumber?: string;
  sightings: Sighting[];
  createdAt: string;
}

export interface FoundReport {
  id: string;
  reporterName: string;
  species: Species;
  breedGuess: string;
  place: string;
  wherePetIsNow: string;
  note: string;
  photo: string;
  lat: number;
  lng: number;
  createdAt: string;
}

export interface ProductItem {
  id: string;
  name: string;
  brand: string;
  species: Species | 'All';
  category: 'Dry' | 'Wet' | 'Treats' | 'Health';
  weight: string;
  priceInr: number;
  veg: boolean;
  rating: number;
  bgColor: string;
  imageUrl: string;
  ingredients: string;
  expiry: string;
}

export interface CartItem {
  product: ProductItem;
  qty: number;
}

export interface VetClinic {
  id: string;
  name: string;
  doctorName: string;
  regNo: string;
  rating: number;
  reviewsCount: number;
  distanceKm: number;
  openNow: boolean;
  address: string;
  lat: number;
  lng: number;
  clinicFee: number;
  onlineFee: number;
  homeVisitFee: number;
  services: string[];
  slots: string[];
  verified: boolean;
}

export interface VetBooking {
  id: string;
  vetId: string;
  vetName: string;
  petId: string;
  petName: string;
  mode: 'clinic' | 'online' | 'home';
  date: string;
  slot: string;
  symptoms: string;
  feeInr: number;
  status: 'upcoming' | 'completed' | 'cancelled';
}

export interface HealthRecord {
  id: string;
  petId: string;
  title: string;
  type: 'vaccine' | 'visit' | 'weight';
  date: string;
  notes: string;
  nextDue?: string;
}

export interface ChatThread {
  id: string;
  peerName: string;
  peerHandle: string;
  peerAvatar: string;
  contextBadge?: string;
  lastMessage: string;
  updatedAt: string;
  unread: number;
  messages: {
    id: string;
    sender: 'me' | 'them';
    text: string;
    time: string;
  }[];
}

export interface AppNotification {
  id: string;
  type: 'social' | 'alert' | 'order';
  title: string;
  body: string;
  time: string;
  read: boolean;
  link: string;
  canFollowBack?: boolean;
  followedBack?: boolean;
}

export interface ModerationReport {
  id: string;
  targetType: 'post' | 'alert' | 'user';
  targetId: string;
  targetLabel: string;
  reason: string;
  reportedBy: string;
  createdAt: string;
  status: 'pending' | 'resolved';
}

