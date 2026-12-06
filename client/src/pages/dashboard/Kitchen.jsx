import { useEffect, useState } from 'react';
import { orderAPI } from '../../services/api';
import { useSocket } from '../../context/SocketContext';
import toast from 'react-hot-toast';
import { ChefHat, Clock, Flame, MapPin, Bed } from 'lucide-react';

function elapsed(createdAt) {
  const m = Math.floor((Date.now() - new Date(createdAt)) / 60000);
  if (m < 1)  return 'just now';
  if (m < 60) return `${m}m ago`;
  return `${Math.floor(m / 60)}h ${m % 60}m ago`;
}

// Colour-code how urgent an order is
function urgencyColor(createdAt) {
  const m = Math.floor((Date.now() - new Date(createdAt)) / 60000);
  if (m >= 20) return 'bg-red-500';
  if (m >= 10) return 'bg-orange-400';
  return 'bg-green-400';
}

export default function Kitchen() {
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState({});
  const { socket } = useSocket();

  const load = () => {
    setLoading(true);
    orderAPI.getKitchen()
      .then((r) => setOrders(r.data.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  // Auto-refresh every 60 seconds
  useEffect(() => {
    const interval = setInterval(load, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!socket) return;
    socket.on('newOrder', (order) => {
      if (['pending', 'accepted'].includes(order.status)) {
        setOrders((p) => [order, ...p]);
        toast.success(`🍳 New order #${order.orderNumber}!`, { duration: 5000 });
      }
    });
    socket.on('orderStatusUpdated', ({ orderId, status }) => {
      if (['completed', 'cancelled'].includes(status)) {
        setOrders((p) => p.filter((o) => o._id !== orderId));
      } else {
        setOrders((p) => p.map((o) => o._id === orderId ? { ...o, status } : o));
      }
    });
    return () => {
      socket.off('newOrder');
      socket.off('orderStatusUpdated');
    };
  }, [socket]);

  const updateStatus = async (orderId, status) => {
    setUpdating((u) => ({ ...u, [orderId]: true }));
    try {
      await orderAPI.updateStatus(orderId, { status });
      if (status === 'ready') {
        setOrders((p) => p.filter((o) => o._id !== orderId));
        toast.success('✅ Order marked as ready! Waiter has been notified.');
      } else {
        setOrders((p) => p.map((o) => o._id === orderId ? { ...o, status } : o));
        toast.success('Status updated');
      }
    } catch {
      toast.error('Update failed');
    } finally {
      setUpdating((u) => ({ ...u, [orderId]: false }));
    }
  };

  // Delivery location label helper
  const locationLabel = (order) => {
    if (order.roomNumber)     return { icon: <Bed size={12} />,    text: `Room / Sleep: ${order.roomNumber}`,    cls: 'bg-purple-100 text-purple-800 border-purple-200' };
    if (order.deliveryAddress) return { icon: <MapPin size={12} />, text: order.deliveryAddress,                 cls: 'bg-green-100 text-green-800 border-green-200' };
    if (order.table?.tableNumber || order.tableNumber)
      return { icon: null, text: `Table ${order.table?.tableNumber || order.tableNumber}`, cls: 'bg-blue-100 text-blue-800 border-blue-200' };
    return null;
  };

  return (
    <div className="space-y-6">

      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-orange-100 rounded-2xl flex items-center justify-center">
            <ChefHat size={22} className="text-orange-600" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-gray-900">Kitchen Display</h1>
            <p className="text-sm text-gray-500">
              {orders.length} active order{orders.length !== 1 ? 's' : ''}
              {orders.filter((o) => o.status === 'preparing').length > 0 &&
                ` · ${orders.filter((o) => o.status === 'preparing').length} cooking`
              }
            </p>
          </div>
        </div>
        <button onClick={load}
          className="text-sm font-semibold text-amber-600 hover:text-amber-700 bg-amber-50 hover:bg-amber-100 px-4 py-2 rounded-xl transition-colors">
          ↻ Refresh
        </button>
      </div>

      {/* ── Legend ── */}
      <div className="flex gap-4 text-xs font-semibold flex-wrap">
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-green-400" /> &lt;10m — Fresh</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-orange-400" /> 10-20m — Getting late</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-red-500" /> &gt;20m — Urgent!</span>
      </div>

      {/* ── Loading ── */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 animate-pulse">
              <div className="h-5 bg-gray-200 rounded w-1/2 mb-3" />
              <div className="h-3 bg-gray-100 rounded w-1/3 mb-5" />
              <div className="space-y-2">
                {[...Array(3)].map((__, j) => (
                  <div key={j} className="h-10 bg-gray-100 rounded-xl" />
                ))}
              </div>
            </div>
          ))}
        </div>

      ) : orders.length === 0 ? (
        <div className="text-center py-24 bg-white rounded-2xl border border-gray-100">
          <div className="text-6xl mb-4">🍳</div>
          <h3 className="text-lg font-black text-gray-700 mb-2">No Active Orders</h3>
          <p className="text-gray-400">New orders will appear here in real-time</p>
        </div>

      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {orders.map((order) => {
            const isPreparing = order.status === 'preparing';
            const isBusy      = updating[order._id];
            const loc         = locationLabel(order);
            const urgency     = urgencyColor(order.createdAt);

            return (
              <div key={order._id}
                className={`bg-white rounded-2xl border-2 shadow-sm overflow-hidden flex flex-col ${
                  isPreparing ? 'border-orange-300' : 'border-blue-200'
                }`}>

                {/* Urgency stripe */}
                <div className={`h-1.5 w-full ${urgency}`} />

                {/* Card header */}
                <div className={`px-5 py-4 ${isPreparing ? 'bg-orange-50' : 'bg-blue-50'}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className={`text-xs font-black px-2.5 py-1 rounded-full inline-block ${
                        isPreparing ? 'bg-orange-200 text-orange-800' : 'bg-blue-200 text-blue-800'
                      }`}>
                        {order.status.replace(/_/g, ' ').toUpperCase()}
                      </span>
                      <h3 className="text-xl font-black text-gray-900 mt-2">#{order.orderNumber}</h3>

                      {/* Location — table / room / delivery address */}
                      {loc && (
                        <div className={`mt-1.5 inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border ${loc.cls} max-w-full`}>
                          {loc.icon}
                          <span className="truncate">{loc.text}</span>
                        </div>
                      )}

                      {/* Order type badge */}
                      <div className="mt-1.5">
                        <span className="text-[10px] font-bold text-gray-400 capitalize">
                          {order.orderType?.replace(/_/g, ' ')}
                        </span>
                      </div>
                    </div>

                    {/* Timer */}
                    <div className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-full flex-shrink-0 ${
                      isPreparing ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                      <Clock size={11} />
                      {elapsed(order.createdAt)}
                    </div>
                  </div>
                </div>

                {/* Items list */}
                <div className="p-5 space-y-2 flex-1 min-h-[100px]">
                  {order.items?.map((item, i) => (
                    <div key={i} className="flex items-start justify-between bg-gray-50 rounded-xl px-3 py-2.5">
                      <div className="min-w-0 flex-1">
                        <span className="font-bold text-gray-900 text-sm">{item.name}</span>
                        {item.specialInstructions && (
                          <p className="text-xs text-orange-600 mt-0.5 flex items-center gap-1">
                            <Flame size={9} /> {item.specialInstructions}
                          </p>
                        )}
                      </div>
                      <span className="bg-amber-100 text-amber-700 text-xs font-black px-2 py-0.5 rounded-full ml-2 flex-shrink-0">
                        ×{item.quantity}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Notes */}
                {order.notes && (
                  <div className="mx-5 mb-3 bg-yellow-50 border border-yellow-200 rounded-xl p-3 text-xs text-yellow-800">
                    💬 {order.notes}
                  </div>
                )}

                {/* Delivery note for room/delivery orders */}
                {(order.roomNumber || order.deliveryAddress) && (
                  <div className={`mx-5 mb-3 rounded-xl p-3 text-xs font-bold ${
                    order.roomNumber
                      ? 'bg-purple-50 text-purple-800 border border-purple-200'
                      : 'bg-green-50 text-green-800 border border-green-200'
                  }`}>
                    {order.roomNumber
                      ? `🛏️ DELIVER TO: Room/Sleep ${order.roomNumber}`
                      : `🚗 DELIVER TO: ${order.deliveryAddress}`
                    }
                  </div>
                )}

                {/* Action buttons */}
                <div className="px-5 pb-5">
                  {order.status === 'accepted' && (
                    <button
                      disabled={isBusy}
                      onClick={() => updateStatus(order._id, 'preparing')}
                      className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-gray-200 disabled:cursor-not-allowed text-white font-black py-3 rounded-xl transition-colors flex items-center justify-center gap-2">
                      {isBusy
                        ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        : <>🔥 Start Cooking</>
                      }
                    </button>
                  )}
                  {order.status === 'preparing' && (
                    <button
                      disabled={isBusy}
                      onClick={() => updateStatus(order._id, 'ready')}
                      className="w-full bg-green-500 hover:bg-green-600 disabled:bg-gray-200 disabled:cursor-not-allowed text-white font-black py-3 rounded-xl transition-colors flex items-center justify-center gap-2">
                      {isBusy
                        ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        : <>✓ Mark as Ready</>
                      }
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
