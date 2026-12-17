import React, { useEffect, useState } from 'react';
import { Building2, PackageCheck, Pill } from 'lucide-react';
import { Medicine, Order, User } from '../../types';
import { api } from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';

interface PharmacyDashboardProps {
  user: User;
}

export const PharmacyDashboard: React.FC<PharmacyDashboardProps> = ({ user }) => {
  const { notify } = useNotifications();
  const [orders, setOrders] = useState<Order[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);

  const loadData = async () => {
    try {
      const [o, m] = await Promise.all([api.getOrders(), api.getMedicines()]);
      setOrders(o);
      setMedicines(m);
    } catch {}
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusChange = async (id: string, status: Order['orderStatus']) => {
    try {
      const updated = await api.updateOrderStatus(id, status);
      setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
      notify({
        title: 'Order Status Updated',
        message: `Order #${updated.id} moved to ${updated.orderStatus.toUpperCase()}.`,
        type: 'success',
      });
    } catch {}
  };

  const handleRestock = async (med: Medicine, delta: number) => {
    try {
      const updated = await api.updateMedicineStock(med.id, {
        stockQuantity: Math.max(0, med.stockQuantity + delta),
      });
      setMedicines((prev) => prev.map((m) => (m.id === med.id ? updated : m)));
      notify({
        title: 'Inventory Updated',
        message: `${updated.name} stock adjusted to ${updated.stockQuantity}.`,
        type: 'info',
      });
    } catch {}
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-violet-400">
          <Building2 className="h-4 w-4" />
          Licensed Pharmacy Operations
        </p>
        <h1 className="mt-1 text-2xl font-bold text-white">
          {user.pharmacyName || user.name}
        </h1>
        <p className="text-xs text-slate-400">
          License: {user.licenseNumber || 'KA-PH-10421'} • {user.city || 'Bengaluru, Karnataka'}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-5 lg:col-span-6">
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <PackageCheck className="h-4 w-4 text-violet-400" />
            Dispensary Order Fulfillment
          </h2>
          <div className="space-y-3">
            {orders.map((ord) => (
              <div
                key={ord.id}
                className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">
                    #{ord.id} • {ord.patientName}
                  </span>
                  <span className="font-bold tabular-nums text-teal-300">
                    ${ord.totalAmount.toFixed(2)}
                  </span>
                </div>
                <p className="mt-1 text-slate-400">
                  {ord.items.map((i) => `${i.medicineName} (${i.quantity})`).join(', ')}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-slate-400">
                    {ord.trackingNumber}
                  </span>
                  <select
                    value={ord.orderStatus}
                    onChange={(e) =>
                      handleStatusChange(ord.id, e.target.value as Order['orderStatus'])
                    }
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-white"
                  >
                    <option value="placed">Placed</option>
                    <option value="verified">Rx Verified</option>
                    <option value="packing">Packing</option>
                    <option value="dispatched">Dispatched</option>
                    <option value="delivered">Delivered</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-5 lg:col-span-6">
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <Pill className="h-4 w-4 text-teal-400" />
            Live Inventory & Stock Control
          </h2>
          <div className="space-y-2.5">
            {medicines.map((med) => (
              <div
                key={med.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs"
              >
                <div>
                  <p className="font-bold text-white">{med.name}</p>
                  <p className="text-slate-400">
                    ${med.price.toFixed(2)} • Stock:{' '}
                    <span className="font-bold tabular-nums text-teal-300">
                      {med.stockQuantity}
                    </span>
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleRestock(med, -5)}
                    className="rounded-lg border border-slate-700 px-2.5 py-1 text-slate-300 hover:bg-slate-800"
                  >
                    -5
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRestock(med, 10)}
                    className="rounded-lg bg-teal-500 px-2.5 py-1 font-bold text-slate-950 hover:bg-teal-400"
                  >
                    +10
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
