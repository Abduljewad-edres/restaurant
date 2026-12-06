import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { orderAPI } from '../../services/api';
import { formatCurrency, formatDateTime } from '../../utils/helpers';
import { useSocket } from '../../context/SocketContext';
import {
  CheckCircle, Clock, ChefHat, Package, Truck,
  XCircle, ArrowLeft, MapPin, Bed, RefreshCw, Bell,
} from 'lucide-react';

// ─── Progress steps ───────────────────────────────────────────
const STEPS = [
  { key: 'pending',          label: 'Order Placed',    icon: <Package size={18} />,     color: 'amber' },
  { key: 'accepted',         label: 'Accepted',         icon: <CheckCircle size={18} />, color: 'blue' },
  { key: 'preparing',        label: 'Being Prepared',   icon: <ChefHat size={18} />,    color: 'orange' },
  { key: 'ready',            label: 'Ready',            icon: <Bell size={18} />,        color: 'green' },
  { key: 'out_for_delivery', label: 'On the Way',       icon: <Truck size={18} />,      color: 'purple' },
  { key: 'completed',        label: 'Completed',        icon: <CheckCircle size={18} />, color: 'green' },
];

const STATUS_MESSAGES = {
  pending:          '⏳ Your order has been received. We\'ll accept it shortly.',
  accepted:         '✅ Great! Your order has been accepted by our team.',
  preparing:        '👨‍🍳 Our chefs are preparing your food. Sit tight!',
  ready:            '🎉 Your order is ready! A staff member will bring it to you.',
  out_for_delivery: '🚗 Your order is on its way. Almost there!',
  completed:        '🌟 Order completed! Hope you enjoyed your meal.',
  cancelled:        '❌ This order has been cancelled.',
};

function StepDot({ step, status, isCurrent, isDone, isDelivery }) {
  if (step.key === 'out_for_delivery' && !isDelivery) return null;

  const baseClass = 'w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500 flex-shrink-0';
  const cls = isDone
    ? `${baseClass} bg-green-500 border-green-500 text-white shadow-lg shadow-green-200`
    : isCurrent
      ? `${baseClass} bg-amber-500 border-amber-500 text-white shadow-lg shadow-amber-200 animate-pulse`
      : `${baseClass} bg-white border-gray-200 text-gray-400`;

  return (
    <div className="flex flex-col items-center flex-1">
      <div className={cls}>
        {isDone ? <CheckCircle size={18} /> : step.icon}
      </div>
      <p className={`text-[10px] font-bold mt-1.5 text-center hidden sm:block ${
        isDone || isCurrent ? 'text-gray-700' : 'text-gray-400'
      }`}>{step.label}</p>
    </div>
  );
}

export default function OrderTracking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { socket } = useSocket();
  const [order, setOrder]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const load = () => {
    setLoading(true);
    orderAPI.get(id)
      .then((r) => { setOrder(r.data.data); setLastUpdated(new Date()); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  // Real-time status updates
  useEffect(() => {
    if (!socket) return;
    socket.on('orderStatusUpdated', (data) => {
      if (data.orderId === id || data.orderId === order?._id) {
        setOrder((o) => o ? { ...o, status: data.status } : o);
        setLastUpdated(new Date());
      }
    });
    return () => socket.off('orderStatusUpdated');
  }, [socket, id, order?._id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 text-sm">Loading your order...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <XCircle size={56} className="text-gray-200 mx-auto mb-4" />
          <h2 className="text-xl font-black text-gray-700 mb-2">Order Not Found</h2>
          <p className="text-gray-500 mb-6">We couldn't find this order. It may have been removed.</p>
          <Link to="/my-orders"
            className="inline-flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-bold px-6 py-3 rounded-xl transition-colors">
            <ArrowLeft size={16} /> My Orders
          </Link>
        </div>
      </div>
    );
  }

  const isCancelled = order.status === 'cancelled';
  const isDelivery  = order.orderType === 'delivery' || order.orderType === 'room_service';

  // Build visible steps (exclude out_for_delivery if not delivery)
  const visibleSteps = STEPS.filter((s) => !(s.key === 'out_for_delivery' && !isDelivery));
  const currentIdx   = visibleSteps.findIndex((s) => s.key === order.status);
  const progressPct  = isCancelled ? 0 : currentIdx <= 0 ? 0 : Math.min(100, (currentIdx / (visibleSteps.length - 1)) * 100);

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">

        {/* Back link */}
        <Link to="/my-orders"
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-amber-600 transition-colors mb-6">
          <ArrowLeft size={16} /> Back to My Orders
        </Link>

        {/* Header card */}
        <div className={`rounded-3xl p-7 mb-5 text-white relative overflow-hidden ${
          isCancelled
            ? 'bg-gradient-to-r from-red-500 to-red-600'
            : order.status === 'completed'
              ? 'bg-gradient-to-r from-green-500 to-emerald-600'
              : 'bg-gradient-to-r from-amber-500 to-orange-500'
        }`}>
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full translate-x-1/2 -translate-y-1/2 pointer-events-none" />
          <div className="relative">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-xs font-bold opacity-80 uppercase tracking-widest">Order Reference</p>
                <h1 className="text-3xl font-black tracking-wide">#{order.orderNumber}</h1>
                <p className="text-sm opacity-70 mt-1">{formatDateTime(order.createdAt)}</p>
              </div>
              <span className="bg-white/20 backdrop-blur-sm border border-white/30 text-white text-xs font-black px-3 py-1.5 rounded-full uppercase">
                {order.status?.replace(/_/g, ' ')}
              </span>
            </div>
            <p className="text-sm font-semibold opacity-90">
              {STATUS_MESSAGES[order.status] || 'Processing your order...'}
            </p>
          </div>
        </div>

        {/* Progress tracker */}
        {!isCancelled && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-5">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-sm font-black text-gray-900">Live Order Progress</h2>
              <div className="flex items-center gap-2">
                {lastUpdated && (
                  <span className="text-[10px] text-gray-400">
                    Updated {new Date(lastUpdated).toLocaleTimeString()}
                  </span>
                )}
                <button onClick={load}
                  className="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors">
                  <RefreshCw size={14} />
                </button>
              </div>
            </div>

            {/* Step dots */}
            <div className="relative flex items-start justify-between mb-4">
              {visibleSteps.map((step, i) => (
                <StepDot
                  key={step.key}
                  step={step}
                  status={order.status}
                  isCurrent={i === currentIdx}
                  isDone={i < currentIdx}
                  isDelivery={isDelivery}
                />
              ))}
              {/* Progress line behind dots */}
              <div className="absolute top-5 left-5 right-5 h-0.5 bg-gray-200 -z-0 pointer-events-none">
                <div
                  className="h-full bg-gradient-to-r from-green-400 to-amber-400 rounded-full transition-all duration-1000"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Current status description */}
            <div className={`rounded-xl p-3 text-sm font-semibold text-center ${
              order.status === 'completed' ? 'bg-green-50 text-green-700' :
              order.status === 'ready' ? 'bg-green-50 text-green-700' :
              'bg-amber-50 text-amber-700'
            }`}>
              {STATUS_MESSAGES[order.status]}
            </div>
          </div>
        )}

        {/* Cancelled reason */}
        {isCancelled && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-5 mb-5 flex items-start gap-3">
            <XCircle size={20} className="text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-red-800">Order Cancelled</p>
              {order.cancelReason && (
                <p className="text-sm text-red-600 mt-1">{order.cancelReason}</p>
              )}
            </div>
          </div>
        )}

        {/* Order details */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-5">
          <h2 className="text-sm font-black text-gray-900 mb-4">Order Details</h2>
          <div className="grid grid-cols-2 gap-3 mb-5">
            {[
              { label: 'Order Type',    value: order.orderType?.replace(/_/g, ' '), cap: true },
              { label: 'Payment',       value: order.paymentMethod?.replace(/_/g, ' '), cap: true },
              { label: 'Payment Status', value: order.paymentStatus, badge: true },
              { label: 'Estimated Time', value: `~${order.estimatedTime || 30} mins` },
              order.tableNumber  && { label: 'Table',  value: `Table ${order.tableNumber}` },
              order.roomNumber   && { label: 'Room / Sleep', value: order.roomNumber },
            ].filter(Boolean).map((r) => (
              <div key={r.label} className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-400 mb-0.5">{r.label}</p>
                {r.badge
                  ? <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold capitalize ${
                      r.value === 'paid' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                    }`}>{r.value}</span>
                  : <p className={`text-sm font-bold text-gray-900 ${r.cap ? 'capitalize' : ''}`}>{r.value}</p>
                }
              </div>
            ))}
          </div>

          {/* Delivery address / room */}
          {(order.deliveryAddress || order.roomNumber) && (
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-4 flex items-start gap-3">
              {order.orderType === 'room_service'
                ? <Bed size={16} className="text-blue-500 flex-shrink-0 mt-0.5" />
                : <MapPin size={16} className="text-blue-500 flex-shrink-0 mt-0.5" />
              }
              <div>
                <p className="text-xs font-black text-blue-600 uppercase tracking-wider mb-1">
                  {order.orderType === 'room_service' ? 'Room / Sleep Location' : 'Delivery Address'}
                </p>
                <p className="text-sm text-blue-800 font-semibold">
                  {order.roomNumber || order.deliveryAddress}
                </p>
              </div>
            </div>
          )}

          {/* Items */}
          <div>
            <p className="text-xs font-black text-gray-500 uppercase tracking-wider mb-3">Items Ordered</p>
            <div className="space-y-2">
              {order.items?.map((item, i) => (
                <div key={i} className="flex items-start justify-between py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{item.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      ×{item.quantity} · {formatCurrency(item.price)} each
                      {item.specialInstructions && ` · "${item.specialInstructions}"`}
                    </p>
                  </div>
                  <span className="font-bold text-gray-900 text-sm flex-shrink-0 ml-3">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Totals */}
          <div className="mt-4 pt-4 border-t border-gray-100 space-y-2 text-sm">
            <div className="flex justify-between text-gray-500">
              <span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span>
            </div>
            {order.taxAmount > 0 && (
              <div className="flex justify-between text-gray-500">
                <span>Tax</span><span>{formatCurrency(order.taxAmount)}</span>
              </div>
            )}
            {order.serviceCharge > 0 && (
              <div className="flex justify-between text-gray-500">
                <span>Service Charge</span><span>{formatCurrency(order.serviceCharge)}</span>
              </div>
            )}
            <div className="flex justify-between font-black text-gray-900 text-base pt-2 border-t border-gray-100">
              <span>Total</span><span>{formatCurrency(order.totalAmount)}</span>
            </div>
          </div>
        </div>

        {/* Notes */}
        {order.notes && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 mb-5">
            <p className="text-xs font-black text-amber-700 uppercase tracking-wider mb-1">Your Notes</p>
            <p className="text-sm text-amber-800">"{order.notes}"</p>
          </div>
        )}

        {/* Quick actions */}
        <div className="flex gap-3">
          <Link to="/my-orders"
            className="flex-1 flex items-center justify-center gap-2 border-2 border-gray-200 hover:border-gray-300 text-gray-700 font-bold py-3.5 rounded-2xl transition-colors text-sm">
            <ArrowLeft size={16} /> My Orders
          </Link>
          <Link to="/menu"
            className="flex-1 flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-bold py-3.5 rounded-2xl transition-colors text-sm">
            Order Again
          </Link>
        </div>
      </div>
    </div>
  );
}
