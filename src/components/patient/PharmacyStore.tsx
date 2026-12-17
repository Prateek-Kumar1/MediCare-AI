import React, { useEffect, useState } from 'react';
import { CheckCircle2, MapPin, Package, Pill, Search, ShoppingCart, Truck } from 'lucide-react';
import { Medicine, MedicineShop, Order, OrderItem, User } from '../../types';
import { api } from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';

interface PharmacyStoreProps {
  user: User;
}

export const PharmacyStore: React.FC<PharmacyStoreProps> = ({ user }) => {
  const { notify } = useNotifications();
  const [shops, setShops] = useState<MedicineShop[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [shippingAddress, setShippingAddress] = useState(
    user.address || '42 Indiranagar 100 Feet Rd, Bengaluru, Karnataka'
  );
  const [orderMsg, setOrderMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAll = async () => {
    try {
      const [s, m, o] = await Promise.all([
        api.getMedicineShops(),
        api.getMedicines({ search, category, inStockOnly: true }),
        api.getOrders(user.id),
      ]);
      setShops(s);
      setMedicines(m);
      setOrders(o);
    } catch {}
  };

  useEffect(() => {
    loadAll();
  }, [search, category, user.id]);

  const addToCart = (med: Medicine) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.medicineId === med.id);
      if (existing) {
        return prev.map((i) =>
          i.medicineId === med.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        { medicineId: med.id, medicineName: med.name, price: med.price, quantity: 1 },
      ];
    });
  };

  const totalAmount = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setError(null);
    setOrderMsg(null);
    try {
      const placed = await api.placeOrder({
        patientId: user.id,
        patientName: user.name,
        items: cart,
        totalAmount,
        shippingAddress,
        paymentMethod: 'card',
      });
      setOrders((prev) => [placed, ...prev]);
      setCart([]);
      const msg = `Order #${placed.id} placed! Tracking: ${placed.trackingNumber}`;
      setOrderMsg(msg);
      notify({ title: 'Pharmacy Order Confirmed', message: msg, type: 'success' });
      loadAll();
    } catch (err: any) {
      setError(err.message || 'Checkout failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">Licensed Pharmacy & Express Dispensary</h2>
          <p className="text-xs text-slate-400">
            Order verified prescription and OTC medications with atomic stock deduction and tracking.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search medicines..."
              className="rounded-xl border border-slate-700 bg-slate-900 py-2 pr-3 pl-9 text-xs text-white"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
          >
            <option value="All">All Categories</option>
            <option value="Cardiovascular">Cardiovascular</option>
            <option value="Antibiotics">Antibiotics</option>
            <option value="Endocrinology">Endocrinology</option>
            <option value="Pain & Fever">Pain & Fever</option>
            <option value="Allergy & Respiratory">Allergy & Respiratory</option>
            <option value="Gastrointestinal">Gastrointestinal</option>
          </select>
        </div>
      </div>

      {orderMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{orderMsg}</span>
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          {error}
        </div>
      )}

      {/* Partner Dispensaries */}
      <div className="grid gap-3 sm:grid-cols-3">
        {shops.map((shop) => (
          <div key={shop.id} className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-xs">
            <p className="font-bold text-white">{shop.name}</p>
            <p className="mt-0.5 flex items-center gap-1 text-slate-400">
              <MapPin className="h-3.5 w-3.5" />
              {shop.city} • {shop.deliveryTimeMinutes} min express
            </p>
            <p className="mt-1 text-[11px] text-teal-400">License: {shop.licenseNumber}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Medicines Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
          {medicines.map((med) => (
            <div
              key={med.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-white">{med.name}</h3>
                    <p className="text-[11px] text-slate-400">
                      {med.genericName} • {med.strength}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      med.requiresPrescription
                        ? 'bg-amber-500/15 text-amber-300'
                        : 'bg-emerald-500/15 text-emerald-300'
                    }`}
                  >
                    {med.requiresPrescription ? 'Rx Required' : 'OTC'}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-300">{med.description}</p>
                <p className="mt-2 text-[11px] text-slate-400">
                  Dispensary: {med.pharmacyShopName} • Stock: {med.stockQuantity}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3">
                <span className="text-base font-bold tabular-nums text-white">
                  ${med.price.toFixed(2)}
                </span>
                <button
                  type="button"
                  onClick={() => addToCart(med)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-teal-400"
                >
                  <Pill className="h-3.5 w-3.5" />
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Cart & Orders */}
        <div className="space-y-4 lg:col-span-4">
          <form
            onSubmit={handleCheckout}
            className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-5"
          >
            <h3 className="flex items-center gap-2 text-sm font-bold text-white">
              <ShoppingCart className="h-4 w-4 text-teal-400" />
              Cart ({cart.reduce((s, i) => s + i.quantity, 0)})
            </h3>
            {cart.length === 0 ? (
              <p className="text-xs text-slate-400">Add medications to place an order.</p>
            ) : (
              <>
                <div className="space-y-2">
                  {cart.map((item) => (
                    <div
                      key={item.medicineId}
                      className="flex items-center justify-between rounded-lg bg-slate-950 px-3 py-2 text-xs"
                    >
                      <span className="truncate text-white">
                        {item.medicineName} × {item.quantity}
                      </span>
                      <span className="font-semibold tabular-nums text-teal-300">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Delivery Address</label>
                  <input
                    type="text"
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div className="flex items-center justify-between border-t border-slate-800 pt-2 text-sm font-bold text-white">
                  <span>Total</span>
                  <span className="tabular-nums">${totalAmount.toFixed(2)}</span>
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-teal-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-teal-400"
                >
                  Pay & Dispatch Order
                </button>
              </>
            )}
          </form>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
              <Package className="h-4 w-4 text-violet-400" />
              Order Tracking
            </h3>
            <div className="space-y-2.5">
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">#{ord.id}</span>
                    <span className="rounded-full bg-violet-500/15 px-2 py-0.5 text-[10px] font-semibold text-violet-300">
                      {ord.orderStatus.toUpperCase()}
                    </span>
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-slate-400">
                    <Truck className="h-3.5 w-3.5" />
                    {ord.trackingNumber} • ${ord.totalAmount.toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
