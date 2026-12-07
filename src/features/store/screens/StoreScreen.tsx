import { useMemo, useState } from 'react';
import { Bell, Search, ShoppingBag, ShoppingCart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BottomSheet, Button, Chip, EmptyState } from '../../../components/ui';
import { useAppStore } from '../../../store/useAppStore';
import type { ProductItem } from '../../../types';

const CATEGORIES = ['All', 'Dry', 'Wet', 'Treats', 'Health'] as const;

export function StoreScreen() {
  const navigate = useNavigate();
  const products = useAppStore((s) => s.products);
  const cart = useAppStore((s) => s.cart);
  const pets = useAppStore((s) => s.pets);
  const activePetId = useAppStore((s) => s.activePetId);
  const addToCart = useAppStore((s) => s.addToCart);
  const notifyStore = useAppStore((s) => s.notifyStore);
  const setNotifyStore = useAppStore((s) => s.setNotifyStore);
  const showToast = useAppStore((s) => s.showToast);

  const activePet = pets.find((p) => p.id === activePetId) || pets[0];
  const cartCount = cart.reduce((s, c) => s + c.qty, 0);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [sortAsc, setSortAsc] = useState(true);
  const [vegOnly, setVegOnly] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(
    null
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (vegOnly && !p.veg) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.brand.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
    return [...list].sort((a, b) =>
      sortAsc ? a.priceInr - b.priceInr : b.priceInr - a.priceInr
    );
  }, [products, category, vegOnly, query, sortAsc]);

  return (
    <div className="flex flex-col pb-4">
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <h1 className="font-heading font-extrabold text-[24px]">Food Store</h1>
        <Button
          variant="outline"
          onClick={() => navigate('/cart')}
          className="px-4"
        >
          <ShoppingCart size={17} /> Cart ({cartCount})
        </Button>
      </div>

      <div className="px-4 flex flex-col gap-3">
        {/* Search */}
        <div className="relative flex items-center">
          <Search
            size={18}
            className="absolute left-4 text-[var(--muted)] pointer-events-none"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search food, treats, brands"
            className="w-full h-[48px] pl-11 pr-4 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          />
        </div>

        {/* Picked for active pet */}
        <div className="bg-[#F0D58C] text-[#221C18] rounded-[16px] p-4 flex items-center justify-between">
          <div>
            <div className="font-heading font-extrabold text-[20px]">
              Picked for {activePet?.name || 'your pet'}
            </div>
            <div className="text-[13px] opacity-85">
              {activePet?.breed}, {activePet?.ageText}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setNotifyStore(!notifyStore);
              showToast(
                notifyStore
                  ? 'Launch notification turned off'
                  : 'We will notify you when local seller delivery launches!'
              );
            }}
            className="min-h-[44px] px-3.5 rounded-full bg-white/80 text-[#221C18] text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Bell size={14} /> {notifyStore ? 'Notified' : 'Notify me'}
          </button>
        </div>

        {/* Categories */}
        <div className="grid grid-cols-4 gap-2">
          {(['Dry', 'Wet', 'Treats', 'Health'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(category === cat ? 'All' : cat)}
              className={`h-[56px] rounded-[16px] font-semibold text-[13px] border cursor-pointer transition-colors ${
                category === cat
                  ? 'bg-[var(--primary)] text-[#221C18] border-[var(--primary)]'
                  : 'bg-[var(--surface)] border-[var(--border)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Sort / Filter */}
        <div className="flex gap-2">
          <Chip onClick={() => setSortAsc((s) => !s)}>
            Sort: {sortAsc ? 'Price low' : 'Price high'}
          </Chip>
          <Chip active={vegOnly} onClick={() => setVegOnly((v) => !v)}>
            Veg only
          </Chip>
        </div>

        {/* Product grid */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={<ShoppingBag size={24} />}
            title="Food Store coming soon"
            description="No products listed yet. Tap Notify me to get alerted when local pet food sellers launch."
            actionLabel={notifyStore ? 'Notification enabled' : 'Notify me'}
            onAction={() => {
              setNotifyStore(true);
              showToast('We will notify you when Food Store launches!', 'success');
            }}
          />
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filtered.map((p) => (
              <div
                key={p.id}
                className="bg-[var(--surface)] rounded-[16px] p-2.5 border border-[var(--border)] flex flex-col gap-1.5"
              >
                <button
                  type="button"
                  onClick={() => setSelectedProduct(p)}
                  style={{ backgroundColor: p.bgColor }}
                  className="h-[130px] rounded-[12px] overflow-hidden cursor-pointer"
                >
                  <img
                    src={p.imageUrl}
                    alt={p.name}
                    className="w-full h-full object-cover"
                  />
                </button>
                <div className="font-bold text-[14px] leading-snug line-clamp-1">
                  {p.name}
                </div>
                <div className="text-[12px] text-[var(--muted)]">
                  {p.weight} · ₹{p.priceInr}
                </div>
                <Button
                  fullWidth
                  onClick={() => {
                    addToCart(p);
                    showToast(`Added ${p.name} to cart`);
                  }}
                >
                  Add to cart
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Product Detail Sheet */}
      <BottomSheet
        open={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        title={selectedProduct?.name}
      >
        {selectedProduct && (
          <div className="flex flex-col gap-3">
            <img
              src={selectedProduct.imageUrl}
              alt={selectedProduct.name}
              className="w-full h-[180px] object-cover rounded-[14px]"
            />
            <div className="flex justify-between items-center">
              <span className="text-[var(--muted)]">
                {selectedProduct.brand} · {selectedProduct.weight}
              </span>
              <span className="font-heading font-extrabold text-[20px]">
                ₹{selectedProduct.priceInr}
              </span>
            </div>
            <div className="text-[13px]">
              <b>Ingredients:</b> {selectedProduct.ingredients}
            </div>
            <div className="text-[12px] text-[var(--muted)]">
              Best before: {selectedProduct.expiry}
            </div>
            <Button
              fullWidth
              onClick={() => {
                addToCart(selectedProduct);
                showToast(`Added ${selectedProduct.name} to cart`);
                setSelectedProduct(null);
              }}
            >
              Add to cart · ₹{selectedProduct.priceInr}
            </Button>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
