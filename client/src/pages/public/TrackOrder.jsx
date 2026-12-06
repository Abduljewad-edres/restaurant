import { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { orderAPI } from '../../services/api';
import { formatCurrency, formatDateTime } from '../../utils/helpers';
import {
  Search, Package, CheckCircle, ChefHat, Bell,
  Truck, XCircle, MapPin, Bed, Clock, ArrowRight,
  RefreshCw, Upload, Image,
} from 'lucide-react';
import toast from 'react-hot-toast';

// ─── Status steps ─────────────────────────────────────────────
const STEPS = [
  { key: 'pending',          label: 'Order Placed',    icon: <Package size={16} /> },
  { key: 'accepted',         label: 'Accepted',         icon: <CheckCircle size={16} /> },
  { key: 'preparing',        label: 'Preparing',        icon: <ChefHat size={16} /> },
  { key: 'ready',            label: 'Ready',            icon: <Bell size={16} /> },
  { key: 'out_for_delivery', label: 'On the Way',       icon: <Truck size={16} /> },
  { key: 'completed',        label: 'Completed',        icon: <CheckCircle size={16} /> },
];

const STATUS_MSG = {
  pending:          '⏳ Your order has been received. Waiting for confirmation.',
  accepted:         '✅ Your order has been accepted by our team.',
  preparing:        '👨‍🍳 Our chefs are preparing your order right now.',
  ready:            '🎉 Your order is ready! A staff member will bring it to you.',
  out_for_delivery: '🚗 Your order is on its way. Almost there!',
  completed:        '🌟 Order completed. Hope you enjoyed your meal!',
  cancelled:        '❌ This order has been cancelled.',
};

// ─── Receipt uploader ─────────────────────────────────────────
function ReceiptUploader({ orderId, currentReceipt, onUploaded }) {
  const inputRef   = useRef(null);
  const [preview, setPreview] = useState(currentReceipt || null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (file) => {
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    setPreview(previewUrl);
    setUploading(true);
    try {
      const { data } = await orderAPI.uploadReceipt(orderId, file);
      toast.success('Receipt uploaded! Admin will verify payment.');
      if (onUploaded) onUploaded(data.data.receiptImage);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
      setPreview(currentReceipt || null);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5">
      <p className="text-xs font-black text-blue-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
        <Upload size={13} /> Payment Receipt
      </p>
      <p className="text-xs text-blue-600 mb-4">
        Upload a screenshot or photo of your payment receipt so we can confirm your payment.
      </p>

      {/* Preview */}
      {preview && (
        <div className="mb-3">
          <div className="relative inline-block">
            <img src={preview} alt="Receipt" className="h-28 w-auto rounded-xl border-2 border-blue-300 object-contain bg-white" />
            {uploading && (
              <div className="absolute inset-0 bg-white/70 rounded-xl flex items-center justify-center">
                <span className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>
          <p className="text-[10px] text-blue-500 mt-1 font-semibold">
            {uploading ? 'Uploading...' : '✓ Receipt uploaded'}
          </p>
        </div>
      )}

      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="flex items-center gap-2 text-sm font-bold text-blue-700 hover:text-blue-800 bg-white border-2 border-blue-200 hover:border-blue-400 px-4 py-2.5 rounded-xl transition-all disabled:opacity-50">
        <Image size={15} />
        {preview ? 'Replace Receipt' : 'Upload Receipt Photo'}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = ''; }}
      />
    </div>
  );
}

// ─── Order Result Card ────────────────────────────────────────
function OrderResult({ order, onRefresh }) {
  const isCancelled = order.status === 'cancelled';
  const isDelivery  = ['delivery', 'room_service'].includes(order.orderType);
  const visibleSteps = STEPS.filter((s) => !(s.key === 'out_for_delivery' && !isDelivery));
  const currentIdx   = visibleSteps.findIndex((s) => s.key === order.status);
  const progressPct  = isCancelled ? 0 : currentIdx <= 0 ? 0 : Math.min(100, (currentIdx / (visibleSteps.length - 1)) * 100);
  const [receiptSaved, setReceiptSaved] = useState(order.receiptImage);

  // Determine if receipt upload is relevant
  const needsReceipt = !['cash'].includes(order.paymentMethod) && order.paymentStatus !== 'paid';

  return (
    <div className="space-y-5 mt-6">
      {/* Status banner */}
      <div className={`rounded-2xl p-6 text-white relative overflow-hidden ${
        isCancelled ? 'bg-gradient-to-r from-red-500 to-red-600' :
        order.status === 'completed' ? 'bg-gradient-to-r from-green-500 to-emerald-600' :
        'bg-gradient-to-r from-amber-500 to-orange-500'
      }`}>
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full translate-x-1/2 -translate-y-1/2 pointer-events-none" />
        <div className="relative flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold opacity-80 uppercase tracking-widest">Order</p>
            <h2 className="text-3xl font-black tracking-wide">#{order.orderNumber}</h2>
            <p className="text-sm opacity-80 mt-1">{formatDateTime(order.createdAt)}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className="bg-white/20 border border-white/30 text-white text-xs font-black px-3 py-1 rounded-full uppercase">
              {order.status?.replace(/_/g, ' ')}
            </span>
            <button onClick={onRefresh}
              className="flex items-center gap-1 text-xs text-white/70 hover:text-white transition-colors">
              <RefreshCw size={12} /> Refresh
            </button>
          </div>
        </div>
        <p className="relative text-sm font-semibold opacity-90 mt-3">
          {STATUS_MSG[order.status] || 'Processing...'}
        </p>
      </div>

      {/* Progress bar */}
      {!isCancelled && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <p className="text-xs font-black text-gray-500 uppercase tracking-wider mb-4">Live Progress</p>
          <div className="relative flex items-start justify-between">
            {visibleSteps.map((step, i) => {
              const done   = i < currentIdx;
              const active = i === currentIdx;
              return (
                <div key={step.key} className="flex flex-col items-center flex-1 relative z-10">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all ${
                    done   ? 'bg-green-500 border-green-500 text-white shadow-lg shadow-green-200' :
                    active ? 'bg-amber-500 border-amber-500 text-white shadow-lg shadow-amber-200' :
                             'bg-white border-gray-200 text-gray-400'
                  }`}>
                    {done ? <CheckCircle size={16} /> : step.icon}
                  </div>
                  <p className={`text-[10px] font-bold mt-1.5 text-center hidden sm:block ${
                    done || active ? 'text-gray-700' : 'text-gray-400'
                  }`}>{step.label}</p>
                </div>
              );
            })}
            {/* Line */}
            <div className="absolute top-4 left-4 right-4 h-0.5 bg-gray-200 -z-0 pointer-events-none">
              <div className="h-full bg-gradient-to-r from-green-400 to-amber-400 rounded-full transition-all duration-1000"
                style={{ width: `${progressPct}%` }} />
            </div>
          </div>
        </div>
      )}

      {/* Order details */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <p className="text-xs font-black text-gray-500 uppercase tracking-wider mb-4">Order Details</p>
        <div className="grid grid-cols-2 gap-3 mb-4">
          {[
            { l: 'Order Type', v: order.orderType?.replace(/_/g, ' '), cap: true },
            { l: 'Payment',    v: order.paymentMethod?.replace(/_/g, ' '), cap: true },
            { l: 'Payment Status', v: order.paymentStatus, badge: true },
            { l: 'Est. Time', v: `~${order.estimatedTime || 30} mins` },
            order.tableNumber && { l: 'Table', v: `Table ${order.tableNumber}` },
            order.roomNumber  && { l: 'Room / Sleep', v: order.roomNumber },
          ].filter(Boolean).map((r) => (
            <div key={r.l} className="bg-gray-50 rounded-xl p-3">
              <p className="text-xs text-gray-400 mb-0.5">{r.l}</p>
              {r.badge ? (
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold capitalize ${
                  r.v === 'paid'    ? 'bg-green-100 text-green-700' :
                  r.v === 'pending' ? 'bg-blue-100 text-blue-700' :
                  'bg-amber-100 text-amber-700'}`}>
                  {r.v}
                </span>
              ) : (
                <p className={`text-sm font-bold text-gray-900 ${r.cap ? 'capitalize' : ''}`}>{r.v}</p>
              )}
            </div>
          ))}
        </div>

        {/* Address */}
        {(order.deliveryAddress || order.roomNumber) && (
          <div className={`flex items-start gap-3 p-3 rounded-xl mb-4 ${
            order.orderType === 'room_service' ? 'bg-purple-50 border border-purple-100' : 'bg-green-50 border border-green-100'
          }`}>
            {order.orderType === 'room_service' ? <Bed size={15} className="text-purple-500 mt-0.5 flex-shrink-0" /> : <MapPin size={15} className="text-green-500 mt-0.5 flex-shrink-0" />}
            <div>
              <p className={`text-xs font-black uppercase tracking-wider mb-0.5 ${order.orderType === 'room_service' ? 'text-purple-600' : 'text-green-600'}`}>
                {order.orderType === 'room_service' ? 'Room / Sleep Location' : 'Delivery Address'}
              </p>
              <p className="text-sm font-semibold">{order.roomNumber || order.deliveryAddress}</p>
            </div>
          </div>
        )}

        {/* Items */}
        <p className="text-xs font-black text-gray-500 uppercase tracking-wider mb-2">Items</p>
        <div className="space-y-1.5 mb-4">
          {order.items?.map((item, i) => (
            <div key={i} className="flex justify-between text-sm py-1.5 border-b border-gray-50 last:border-0">
              <span className="text-gray-700">
                {item.name}
                <span className="text-gray-400 ml-1">×{item.quantity}</span>
              </span>
              <span className="font-semibold">{formatCurrency(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="bg-gray-50 rounded-xl p-3 space-y-1.5 text-sm">
          <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span></div>
          {order.taxAmount > 0 && <div className="flex justify-between text-gray-500"><span>Tax</span><span>{formatCurrency(order.taxAmount)}</span></div>}
          {order.serviceCharge > 0 && <div className="flex justify-between text-gray-500"><span>Service Charge</span><span>{formatCurrency(order.serviceCharge)}</span></div>}
          <div className="flex justify-between font-black text-gray-900 pt-1 border-t border-gray-200">
            <span>Total</span><span>{formatCurrency(order.totalAmount)}</span>
          </div>
        </div>
      </div>

      {/* Receipt upload — shown if paid via non-cash method and not yet confirmed */}
      {needsReceipt && (
        <ReceiptUploader
          orderId={order._id}
          currentReceipt={receiptSaved}
          onUploaded={(url) => setReceiptSaved(url)}
        />
      )}

      {/* Existing receipt */}
      {receiptSaved && !needsReceipt && (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
          <CheckCircle size={18} className="text-green-500 flex-shrink-0" />
          <p className="text-sm font-semibold text-green-800">Payment receipt has been uploaded.</p>
        </div>
      )}

      {/* Notes */}
      {order.notes && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
          <p className="text-xs font-black text-amber-700 uppercase tracking-wider mb-1">Your Notes</p>
          <p className="text-sm text-amber-800">"{order.notes}"</p>
        </div>
      )}
    </div>
  );
}

// ─── Main Track Order Page ────────────────────────────────────
export default function TrackOrder() {
  const navigate = useNavigate();
  const [input, setInput]   = useState('');
  const [order, setOrder]   = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState('');
  const [searched, setSearched] = useState('');

  const handleSearch = async (e) => {
    e?.preventDefault();
    const q = input.trim();
    if (!q) { setError('Please enter an order number'); return; }
    setLoading(true);
    setError('');
    setOrder(null);
    try {
      const { data } = await orderAPI.track(q);
      setOrder(data.data);
      setSearched(q);
    } catch (err) {
      setError(err.response?.data?.message || 'Order not found. Please check the number and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    if (!searched) return;
    setLoading(true);
    try {
      const { data } = await orderAPI.track(searched);
      setOrder(data.data);
      toast.success('Status refreshed');
    } catch {
      toast.error('Could not refresh');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-gray-900 to-gray-800">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center">
          <div className="w-16 h-16 bg-amber-500/20 border border-amber-500/30 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <Package size={28} className="text-amber-400" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-white mb-3">Track Your Order</h1>
          <p className="text-gray-400 text-lg mb-8">
            Enter your order number to see real-time status updates
          </p>

          {/* Search form */}
          <form onSubmit={handleSearch} className="flex gap-3 max-w-lg mx-auto">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type="text"
                value={input}
                onChange={(e) => { setInput(e.target.value); setError(''); }}
                placeholder="Enter order number e.g. ORD-000001"
                className="w-full pl-12 pr-4 py-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-amber-400 focus:bg-white/15 transition-all text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="bg-amber-500 hover:bg-amber-600 disabled:bg-amber-500/50 disabled:cursor-not-allowed text-white font-black px-6 py-4 rounded-xl transition-colors flex items-center gap-2 flex-shrink-0">
              {loading
                ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <><Search size={16} /> Track</>
              }
            </button>
          </form>

          {/* Error */}
          {error && (
            <div className="mt-4 bg-red-500/20 border border-red-500/40 text-red-300 text-sm font-semibold px-4 py-3 rounded-xl max-w-lg mx-auto">
              {error}
            </div>
          )}

          {/* Hint */}
          <p className="text-xs text-gray-600 mt-4">
            Your order number was shown after placing your order (e.g. ORD-000001)
          </p>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 pb-16">
        {order ? (
          <OrderResult order={order} onRefresh={handleRefresh} />
        ) : !loading && !error && (
          /* How it works info */
          <div className="mt-10">
            <p className="text-xs font-black text-gray-500 uppercase tracking-wider text-center mb-6">How it works</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { icon: '🧾', title: 'Enter Order Number', desc: 'Find the order number from your confirmation screen or SMS' },
                { icon: '🔍', title: 'See Live Status',    desc: 'View real-time updates as your order is prepared' },
                { icon: '📸', title: 'Upload Receipt',     desc: 'For digital payments, upload your receipt for quick verification' },
              ].map((s) => (
                <div key={s.title} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center">
                  <div className="text-3xl mb-3">{s.icon}</div>
                  <p className="font-bold text-gray-900 text-sm mb-1">{s.title}</p>
                  <p className="text-xs text-gray-500 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>

            {/* Quick links */}
            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/menu"
                className="flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-bold px-6 py-3 rounded-xl transition-colors text-sm">
                Order Food <ArrowRight size={15} />
              </Link>
              <Link to="/my-orders"
                className="flex items-center justify-center gap-2 border border-gray-200 hover:border-gray-300 text-gray-700 font-bold px-6 py-3 rounded-xl transition-colors text-sm">
                My Order History
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
