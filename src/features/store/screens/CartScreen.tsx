import { useState } from 'react';
import { ArrowLeft, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button, EmptyState, IconButton, Input } from '../../../components/ui';
import { useAppStore } from '../../../store/useAppStore';

export function CartScreen() {
  const navigate = useNavigate();
  const cart = useAppStore((s) => s.cart);
  const orders = useAppStore((s) => s.orders);
  const updateCartQty = useAppStore((s) => s.updateCartQty);
  const placeOrder = useAppStore((s) => s.placeOrder);
  const showToast = useAppStore((s) => s.showToast);

  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [address, setAddress] = useState('FD Block, Sector III, Salt Lake, Kolkata');
  const [payMode, setPayMode] = useState<'online' | 'cod'>('online');

  const subtotal = cart.reduce(
    (s, c) => s + c.product.priceInr * c.qty,
    0
  );
  const total = Math.max(0, subtotal - discount);

  return (
    <div className="flex flex-col gap-4 p-4 pb-8">
      <div className="flex items-center gap-3">
        <IconButton aria-label="Back" onClick={() => navigate('/store')}>
          <ArrowLeft size={20} />
        </IconButton>
        <h1 className="font-heading font-extrabold text-[22px]">
          Cart &amp; Checkout
        </h1>
      </div>

      {cart.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag size={24} />}
          title="Your cart is empty"
          description="Browse dry food, wet meals and treats picked for your pet."
          actionLabel="Browse Food Store"
          onAction={() => navigate('/store')}
        />
      ) : (
        <>
          <div className="flex flex-col gap-2.5">
            {cart.map(({ product, qty }) => (
              <div
                key={product.id}
                className="bg-[var(--surface)] rounded-[16px] p-3 border border-[var(--border)] flex items-center gap-3"
              >
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-16 h-16 rounded-[12px] object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-[14px] truncate">
                    {product.name}
                  </div>
                  <div className="text-[12px] text-[var(--muted)]">
                    {product.weight} · ₹{product.priceInr}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => updateCartQty(product.id, -1)}
                    className="w-9 h-9 rounded-full bg-[var(--surface-subtle)] flex items-center justify-center cursor-pointer"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-5 text-center font-semibold">{qty}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => updateCartQty(product.id, 1)}
                    className="w-9 h-9 rounded-full bg-[var(--surface-subtle)] flex items-center justify-center cursor-pointer"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <Input
              placeholder="Coupon (try PAW100)"
              value={coupon}
              onChange={(e) => setCoupon(e.target.value)}
            />
            <Button
              variant="outline"
              onClick={() => {
                if (coupon.trim().toUpperCase() === 'PAW100') {
                  setDiscount(100);
                  showToast('₹100 discount applied!', 'success');
                } else {
                  showToast('Invalid coupon code', 'alert');
                }
              }}
            >
              Apply
            </Button>
          </div>

          <Input
            label="Delivery address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />

          <div className="grid grid-cols-2 gap-2">
            <Button
              variant={payMode === 'online' ? 'primary' : 'outline'}
              onClick={() => setPayMode('online')}
            >
              Pay online
            </Button>
            <Button
              variant={payMode === 'cod' ? 'primary' : 'outline'}
              onClick={() => setPayMode('cod')}
            >
              Cash on delivery
            </Button>
          </div>

          <div className="bg-[var(--surface)] rounded-[16px] p-4 border border-[var(--border)] flex flex-col gap-1.5 text-[14px]">
            <div className="flex justify-between">
              <span className="text-[var(--muted)]">Subtotal</span>
              <span>₹{subtotal}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-[var(--success)]">
                <span>Coupon</span>
                <span>-₹{discount}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-[16px] pt-1 border-t border-[var(--border)]">
              <span>Total</span>
              <span>₹{total}</span>
            </div>
          </div>

          <Button
            fullWidth
            onClick={() => {
              const id = placeOrder();
              showToast(`Order ${id} placed!`, 'success');
            }}
          >
            Place order · ₹{total}
          </Button>
        </>
      )}

      {orders.length > 0 && (
        <div className="pt-2">
          <h2 className="font-heading font-extrabold text-[18px] mb-2">
            Recent orders
          </h2>
          <div className="flex flex-col gap-2">
            {orders.map((o) => (
              <div
                key={o.id}
                className="bg-[var(--surface)] rounded-[14px] p-3 border border-[var(--border)] flex justify-between items-center text-[13px]"
              >
                <div>
                  <div className="font-semibold">{o.id}</div>
                  <div className="text-[var(--muted)]">
                    {o.itemsCount} item(s) · {o.date}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold">₹{o.totalInr}</div>
                  <div className="text-[var(--success)] font-medium">
                    {o.status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

