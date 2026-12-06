import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag, DollarSign, CalendarDays, Table2,
  AlertTriangle, TrendingUp, Clock, CheckCircle, ArrowUpRight,
} from 'lucide-react';
import { analyticsAPI } from '../../services/api';
import { formatCurrency, formatDateTime } from '../../utils/helpers';

function StatCard({ title, value, icon, iconBg, sub }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-12 h-12 ${iconBg} rounded-xl flex items-center justify-center`}>
          {icon}
        </div>
      </div>
      <p className="text-2xl font-black text-gray-900 mb-1">{value ?? '—'}</p>
      <p className="text-sm font-semibold text-gray-500">{title}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  );
}

function Badge({ status }) {
  const map = {
    pending:    'bg-yellow-100 text-yellow-700',
    accepted:   'bg-blue-100 text-blue-700',
    preparing:  'bg-orange-100 text-orange-700',
    ready:      'bg-green-100 text-green-700',
    completed:  'bg-gray-100 text-gray-600',
    cancelled:  'bg-red-100 text-red-700',
    paid:       'bg-green-100 text-green-700',
    unpaid:     'bg-red-100 text-red-700',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${map[status] || 'bg-gray-100 text-gray-600'}`}>
      {status?.replace(/_/g, ' ')}
    </span>
  );
}

export default function Overview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    analyticsAPI.getDashboard().then((r) => setStats(r.data.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-gray-200 rounded-lg w-48" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6 h-32">
              <div className="h-12 w-12 bg-gray-100 rounded-xl mb-4" />
              <div className="h-6 bg-gray-100 rounded w-1/2 mb-2" />
              <div className="h-3 bg-gray-50 rounded w-3/4" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <button onClick={load}
          className="text-sm font-semibold text-amber-600 hover:text-amber-700 bg-amber-50 hover:bg-amber-100 px-4 py-2 rounded-xl transition-colors">
          ↻ Refresh
        </button>
      </div>

      {/* Today highlight banner */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full translate-x-1/2 -translate-y-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-36 h-36 bg-black/10 rounded-full translate-y-1/2 pointer-events-none" />
        <p className="text-xs font-black uppercase tracking-widest text-amber-100 mb-5">Today's Summary</p>
        <div className="relative grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { label: "Orders",       value: stats?.todayOrders ?? 0,                     icon: <ShoppingBag size={16} /> },
            { label: "Revenue",      value: formatCurrency(stats?.todaySales ?? 0),       icon: <DollarSign size={16} /> },
            { label: "Pending",      value: stats?.pendingOrders ?? 0,                    icon: <Clock size={16} /> },
            { label: "Reservations", value: stats?.todayReservations ?? 0,               icon: <CalendarDays size={16} /> },
          ].map((s) => (
            <div key={s.label}>
              <div className="flex items-center gap-1.5 text-amber-100 text-xs font-semibold mb-1.5">
                {s.icon} {s.label}
              </div>
              <p className="text-3xl font-black">{s.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard title="Total Orders"       value={stats?.totalOrders}                  sub="All time"    icon={<ShoppingBag size={22} className="text-blue-600" />}   iconBg="bg-blue-50" />
        <StatCard title="Monthly Revenue"    value={formatCurrency(stats?.monthlySales)} sub="This month"  icon={<DollarSign size={22} className="text-green-600" />}   iconBg="bg-green-50" />
        <StatCard title="Available Tables"   value={stats?.availableTables}                               icon={<Table2 size={22} className="text-purple-600" />}      iconBg="bg-purple-50" />
        <StatCard title="Total Reservations" value={stats?.totalReservations}                             icon={<CalendarDays size={22} className="text-pink-600" />}  iconBg="bg-pink-50" />
      </div>

      {/* Low stock alert */}
      {stats?.lowStockCount > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <AlertTriangle size={20} className="text-red-600" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-red-800 text-sm">Low Stock Alert</p>
            <p className="text-red-600 text-sm">{stats.lowStockCount} ingredient(s) below minimum level</p>
          </div>
          <Link to="/dashboard/inventory"
            className="text-xs font-bold text-red-600 hover:text-red-700 bg-red-100 hover:bg-red-200 px-4 py-2 rounded-xl transition-colors flex-shrink-0">
            View →
          </Link>
        </div>
      )}

      {/* Recent Orders & Payments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center">
                <ShoppingBag size={16} className="text-blue-600" />
              </div>
              <h2 className="text-sm font-black text-gray-900">Recent Orders</h2>
            </div>
            <Link to="/dashboard/orders" className="text-xs font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1">
              View All <ArrowUpRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {stats?.recentOrders?.length ? stats.recentOrders.map((order) => (
              <div key={order._id} className="flex items-center gap-3 px-6 py-3.5 hover:bg-gray-50/50 transition-colors">
                <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-amber-700 text-[10px] font-black">#{order.orderNumber?.slice(-2)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-gray-900 truncate">{order.customer?.name || order.customerName || 'Guest'}</p>
                  <p className="text-xs text-gray-400">{formatDateTime(order.createdAt)}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-sm font-bold text-gray-900">{formatCurrency(order.totalAmount)}</span>
                  <Badge status={order.status} />
                </div>
              </div>
            )) : (
              <p className="px-6 py-8 text-center text-sm text-gray-400">No recent orders</p>
            )}
          </div>
        </div>

        {/* Recent Payments */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-green-50 rounded-xl flex items-center justify-center">
                <DollarSign size={16} className="text-green-600" />
              </div>
              <h2 className="text-sm font-black text-gray-900">Recent Payments</h2>
            </div>
            <Link to="/dashboard/payments" className="text-xs font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1">
              View All <ArrowUpRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {stats?.recentPayments?.length ? stats.recentPayments.map((p) => (
              <div key={p._id} className="flex items-center gap-3 px-6 py-3.5 hover:bg-gray-50/50 transition-colors">
                <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <CheckCircle size={15} className="text-green-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-gray-900">#{p.order?.orderNumber}</p>
                  <p className="text-xs text-gray-400">{p.processedBy?.name} · {formatDateTime(p.createdAt)}</p>
                </div>
                <span className="text-sm font-black text-green-600 flex-shrink-0">{formatCurrency(p.amount)}</span>
              </div>
            )) : (
              <p className="px-6 py-8 text-center text-sm text-gray-400">No recent payments</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
