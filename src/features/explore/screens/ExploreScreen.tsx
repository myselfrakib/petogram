import { useMemo, useState } from 'react';
import { Play, Search, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Chip, ListStateGate } from '../../../components/ui';
import { ReelVideo } from '../../../components/ui/ReelVideo';
import { useAppStore } from '../../../store/useAppStore';
import type { Species } from '../../../types';

const FILTERS: ('All' | 'Dogs' | 'Cats' | 'Birds' | 'Fish' | 'Rabbits' | 'Other')[] = [
  'All',
  'Dogs',
  'Cats',
  'Birds',
  'Fish',
  'Rabbits',
  'Other',
];

const FILTER_MAP: Record<string, Species | 'All'> = {
  All: 'All',
  Dogs: 'Dog',
  Cats: 'Cat',
  Birds: 'Bird',
  Fish: 'Fish',
  Rabbits: 'Rabbit',
  Other: 'Other',
};

export function ExploreScreen() {
  const navigate = useNavigate();
  const posts = useAppStore((s) => s.posts);
  const blockedHandles = useAppStore((s) => s.blockedHandles);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const targetSpecies = FILTER_MAP[filter];
    return posts.filter((p) => {
      if (blockedHandles.includes(p.petHandle)) return false;
      if (targetSpecies !== 'All' && p.species !== targetSpecies) return false;
      if (!q) return true;
      return (
        p.petHandle.toLowerCase().includes(q) ||
        p.petName.toLowerCase().includes(q) ||
        p.caption.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        p.location.toLowerCase().includes(q)
      );
    });
  }, [posts, blockedHandles, filter, query]);

  return (
    <div className="flex flex-col pb-4">
      <div className="px-4 pt-4 pb-2 flex items-center justify-between">
        <h1 className="font-heading font-extrabold text-[24px]">Explore</h1>
        <button
          type="button"
          onClick={() => navigate('/reels')}
          className="min-h-[44px] px-4 rounded-full bg-[var(--surface)] border border-[var(--border-strong)] text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <Play size={14} fill="currentColor" /> Reels
        </button>
      </div>

      {/* Search bar */}
      <div className="px-4 pb-2">
        <div className="relative flex items-center">
          <Search
            size={18}
            className="absolute left-4 text-[var(--muted)] pointer-events-none"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pets, breeds, #tags"
            className="w-full h-[48px] pl-11 pr-10 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery('')}
              className="absolute right-3 w-8 h-8 flex items-center justify-center text-[var(--muted)] cursor-pointer"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Filter chips */}
      <div className="flex gap-2 px-4 py-2 overflow-x-auto no-scrollbar">
        {FILTERS.map((f) => (
          <Chip key={f} active={filter === f} onClick={() => setFilter(f)}>
            {f}
          </Chip>
        ))}
      </div>

      {/* 3-col Grid */}
      <div className="px-4 pt-2">
        <ListStateGate
          empty={filtered.length === 0}
          emptyProps={{
            icon: <Search size={22} />,
            title: 'No matching pets',
            description: 'Try another species filter or search term.',
            actionLabel: 'Clear filters',
            onAction: () => {
              setQuery('');
              setFilter('All');
            },
          }}
        >
          <div className="grid grid-cols-3 gap-1">
            {filtered.map((post) => (
              <button
                key={post.id}
                type="button"
                onClick={() =>
                  navigate(
                    post.type === 'reel' || post.media[0]?.mediaType === 'video'
                      ? `/reels?id=${post.id}`
                      : `/p/${post.id}`
                  )
                }
                style={{ backgroundColor: post.media[0]?.bgColor || '#E9C9A8' }}
                className="relative aspect-square overflow-hidden rounded-[8px] cursor-pointer group"
              >
                {post.media[0]?.mediaType === 'video' ? (
                  <>
                    <ReelVideo src={post.media[0].url} />
                    {post.caption && (
                      <div className="absolute inset-x-0 bottom-[3px] bg-gradient-to-t from-black/80 via-black/40 to-transparent px-1.5 pt-4 pb-1.5 text-left pointer-events-none">
                        <p className="text-[11px] leading-tight text-white font-medium line-clamp-2">
                          {post.caption}
                        </p>
                      </div>
                    )}
                  </>
                ) : (
                  <img
                    src={post.media[0]?.url}
                    alt={post.caption}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    loading="lazy"
                  />
                )}
                {post.type === 'reel' && (
                  <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/55 text-white flex items-center justify-center">
                    <Play size={12} fill="currentColor" />
                  </span>
                )}
              </button>
            ))}
          </div>
        </ListStateGate>
      </div>
    </div>
  );
}

