import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { orderAPI } from '../../../services/api';
import { formatCurrency, formatDateTime } from '../../../utils/helpers';
import { ShoppingBag, ArrowRight, MapPin, Bed, Eye } from 'lucide-react';

function StatusBadge({ status }) {
  const map = {
    pending:          { cls: 'bg-yellow-100 text-yellow-700', dot: 'bg-yellow-400' },
    accepted:         { cls: 'bg-blue-100 text-blue-700',     dot: 'bg-blue-400' },
    preparing:        { cls: 'bg-orange-100 text-orange-700', dot: 'bg-orange-400' },
    ready:            { cls: 'bg-green-100 text-green-700',   dot: 'bg-green-400' },
    out_for_delivery: { cls: 'bg-purple-100 text-purple-700', dot: 'bg-purple-400' },
    completed:        { cls: 'bg-gray-100 text-gray-600',     dot: 'bg-gray-400' },
    cancelled:        { cls: 'bg-red-100 text-red-700',       dot: 'bg-red-400' },
  };
  const s = map[status] || map.pending;
  const isActive = !['completed','cancelled'].includes(status);
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold capitalize ${s.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot} ${isActive ? 'animate-pulse' : ''}`} />
      {status?.replace(/_/g, ' ')}
    </span>
  );
}

const ACTIVE_STATUSES = ['pending','accepted','preparing','ready','out_for_delivery'];

export default function MyOrders() {
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab]         = useState('active'); // 'active' | 'all'

  useEffect(() => {
    orderAPI.getMy().then((r) => setOrders(r.data.data)).finally(() => setLoading(false));
  }, []);

  const activeOrders    = orders.filter((o) => ACTIVE_STATUSES.includes(o.status));
  const completedOrders = orders.filter((o) => !ACTIVE_STATUSES.includes(o.status));
  const displayed       = tab === 'active' ? activeOrders : orders;

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">

        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black text-gray-900">My Orders</h1>
            <p className="text-gray-500 mt-1">
              {activeOrders.length > 0
                ? `${activeOrders.length} active order${activeOrders.length !== 1 ? 's' : ''}`
                : 'No active orders'
              }
            </p>
          </div>
          <Link to="/menu"
            className="text-sm font-bold text-amber-600 hover:text-amber-700 bg-amber-50 hover:bg-amber-100 px-4 py-2 rounded-xl transition-colors flex items-center gap-1.5">
            + New Order
          </Link>
        </div>

        {/* Active order banner */}
        {activeOrders.length > 0 && (
          <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl p-5 mb-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-amber-100 uppercase tracking-wider mb-1">
                  {activeOrders.length} Active Order{activeOrders.length !== 1 ? 's' : ''}
                </p>
                <p className="font-black text-lg">Your food is being prepared!</p>
                <p className="text-amber-100 text-sm mt-0.5">Track live updates below</p>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center text-3xl">
                👨‍🍳
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 border-b border-gray-200 mb-6">
          {[
            { key: 'active',    label: `Active (${activeOrders.length})` },
            { key: 'all',       label: `All Orders (${orders.length})` },
          ].map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`px-5 py-2.5 text-sm font-bold border-b-2 transition-colors ${
                tab === t.key ? 'border-amber-600 text-amber-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}>
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6 animate-pulse">
                <div className="flex justify-between mb-3">
                  <div className="h-5 bg-gray-200 rounded w-1/3" />
                  <div className="h-5 bg-gray-200 rounded w-20" />
                </div>
                <div className="h-3 bg-gray-100 rounded w-2/3 mb-2" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : displayed.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-5">
              <ShoppingBag size={32} className="text-gray-300" />
            </div>
            <h3 className="text-lg font-black text-gray-700 mb-2">
              {tab === 'active' ? 'No active orders' : 'No orders yet'}
            </h3>
            <p className="text-gray-500 mb-7">
              {tab === 'active' ? 'All your orders are completed' : 'Start ordering delicious food'}
            </p>
            <Link to="/menu"
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-7 py-3.5 rounded-xl transition-colors inline-flex items-center gap-2">
              Browse Menu <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {displayed.map((order) => {
              const isActive = ACTIVE_STATUSES.includes(order.status);
              return (
                <div key={order._id}
                  className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition-all hover:shadow-md ${
                    isActive ? 'border-amber-200' : 'border-gray-100'
                  }`}>
                  {/* Active indicator strip */}
                  {isActive && (
                    <div className="h-1 bg-gradient-to-r from-amber-400 to-orange-400" />
                  )}

                  <div className="p-6">
                    {/* Top row */}
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-black text-gray-900">#{order.orderNumber}</span>
                          <StatusBadge status={order.status} />
                        </div>
                        <p className="text-xs text-gray-400">{formatDateTime(order.createdAt)}</p>
                      </div>
                      <span className="text-lg font-black text-gray-900">{formatCurrency(order.totalAmount)}</span>
                    </div>

                    {/* Items summary */}
                    <p className="text-sm text-gray-600 mb-3 line-clamp-1">
                      {order.items?.slice(0, 3).map((i) => i.name).join(', ')}
                      {order.items?.length > 3 && ` +${order.items.length - 3} more`}
                    </p>

                    {/* Location info */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      <span className="text-xs bg-gray-50 text-gray-600 font-semibold px-2.5 py-1 rounded-full capitalize">
                        {order.orderType?.replace(/_/g, ' ')}
                      </span>
                      {order.paymentMethod && (
                        <span className="text-xs bg-gray-50 text-gray-600 font-semibold px-2.5 py-1 rounded-full capitalize">
                          💳 {order.paymentMethod?.replace(/_/g, ' ')}
                        </span>
                      )}
                      {order.tableNumber && (
                        <span className="text-xs bg-blue-50 text-blue-700 font-semibold px-2.5 py-1 rounded-full">
                          Table {order.tableNumber}
                        </span>
                      )}
                      {order.roomNumber && (
                        <span className="text-xs bg-purple-50 text-purple-700 font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                          <Bed size={10} /> {order.roomNumber}
                        </span>
                      )}
                      {order.deliveryAddress && (
                        <span className="text-xs bg-green-50 text-green-700 font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 max-w-[160px] truncate">
                          <MapPin size={10} /> {order.deliveryAddress}
                        </span>
                      )}
                    </div>

                    {/* Footer actions */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                      <span className={`text-xs font-bold capitalize ${order.paymentStatus === 'paid' ? 'text-green-600' : 'text-amber-600'}`}>
                        {order.paymentStatus}
                      </span>
                      <Link to={`/order-tracking/${order._id}`}
                        className={`flex items-center gap-1.5 text-sm font-bold transition-colors px-4 py-2 rounded-xl ${
                          isActive
                            ? 'bg-amber-600 hover:bg-amber-700 text-white'
                            : 'text-amber-600 hover:text-amber-700 hover:bg-amber-50'
                        }`}>
                        {isActive ? (
                          <><Eye size={14} /> Track Order</>
                        ) : (
                          <>View Details <ArrowRight size={14} /></>
                        )}
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
