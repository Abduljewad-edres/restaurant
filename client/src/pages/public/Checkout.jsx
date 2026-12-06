import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { orderAPI } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../utils/helpers';
import {
  ArrowRight, ShoppingBag, CheckCircle, Package,
  MapPin, Bed, CreditCard, ChefHat, Clock, Upload, Image, X,
} from 'lucide-react';
import toast from 'react-hot-toast';

// ─── Payment method options ───────────────────────────────────
const PAYMENT_METHODS = [
  { value: 'cash',           label: 'Cash',           emoji: '💵', desc: 'Pay at counter / on delivery' },
  { value: 'telebirr',       label: 'Telebirr',       emoji: '📱', desc: 'Ethiopian mobile money' },
  { value: 'cbe_birr',       label: 'CBE Birr',       emoji: '🏦', desc: 'Commercial Bank of Ethiopia' },
  { value: 'bank_transfer',  label: 'Bank Transfer',  emoji: '🔄', desc: 'Direct bank transfer' },
  { value: 'mobile_money',   label: 'Mobile Money',   emoji: '📲', desc: 'Other mobile money apps' },
  { value: 'card',           label: 'Debit / Credit', emoji: '💳', desc: 'Visa, Mastercard' },
  { value: 'pay_on_delivery',label: 'Pay on Delivery', emoji: '🚚', desc: 'Pay when order arrives' },
];

// ─── Order type options ───────────────────────────────────────
const ORDER_TYPES = [
  { value: 'dine_in',      label: 'Dine In',       emoji: '🍽️', desc: 'Eat at our restaurant' },
  { value: 'takeaway',     label: 'Takeaway',      emoji: '📦', desc: 'Pick up your order' },
  { value: 'delivery',     label: 'Delivery',      emoji: '🚗', desc: 'Delivered to your address' },
  { value: 'room_service', label: 'Room Service',  emoji: '🛏️', desc: 'Delivered to your room' },
];

// ─── Success Screen ───────────────────────────────────────────
function OrderSuccess({ order, onTrack }) {
  const steps = [
    { key: 'pending',   label: 'Order Placed',  icon: <Package size={18} />, done: true },
    { key: 'accepted',  label: 'Accepted',       icon: <CheckCircle size={18} />, done: false },
    { key: 'preparing', label: 'Preparing',      icon: <ChefHat size={18} />, done: false },
    { key: 'ready',     label: 'Ready',          icon: <Clock size={18} />, done: false },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 w-full max-w-lg overflow-hidden">
        {/* Green header */}
        <div className="bg-gradient-to-r from-green-500 to-emerald-500 px-8 py-10 text-center text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full translate-x-1/2 -translate-y-1/2 pointer-events-none" />
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={40} className="text-white" />
          </div>
          <h1 className="text-2xl font-black mb-1">Order Placed!</h1>
          <p className="text-green-100 text-sm">Your order has been received successfully</p>
          <div className="mt-4 inline-block bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl px-4 py-2">
            <span className="text-xs font-semibold text-green-100">Order Reference</span>
            <p className="text-xl font-black tracking-wider">#{order.orderNumber}</p>
          </div>
        </div>

        <div className="p-7">
          {/* Order details */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {[
              { label: 'Type',     value: order.orderType?.replace(/_/g, ' '), cap: true },
              { label: 'Payment',  value: order.paymentMethod?.replace(/_/g, ' '), cap: true },
              order.tableNumber  && { label: 'Table',    value: `Table ${order.tableNumber}` },
              order.roomNumber   && { label: 'Room',     value: `Room ${order.roomNumber}` },
              { label: 'Total',    value: formatCurrency(order.totalAmount), bold: true },
              { label: 'Status',   value: 'Pending', badge: true },
            ].filter(Boolean).map((r) => (
              <div key={r.label} className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-400 mb-0.5">{r.label}</p>
                {r.badge
                  ? <span className="text-xs bg-yellow-100 text-yellow-700 px-2.5 py-0.5 rounded-full font-bold">{r.value}</span>
                  : <p className={`text-sm font-bold text-gray-900 ${r.cap ? 'capitalize' : ''}`}>{r.value}</p>
                }
              </div>
            ))}
          </div>

          {/* Mini progress bar */}
          <div className="mb-6">
            <p className="text-xs font-black text-gray-500 uppercase tracking-wider mb-3">Order Progress</p>
            <div className="relative flex items-center justify-between">
              {steps.map((step, i) => (
                <div key={step.key} className="flex flex-col items-center flex-1 relative z-10">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 ${
                    step.done
                      ? 'bg-green-500 border-green-500 text-white'
                      : 'bg-white border-gray-200 text-gray-400'
                  }`}>
                    {step.done ? <CheckCircle size={16} /> : step.icon}
                  </div>
                  <p className="text-[9px] font-bold mt-1 text-center text-gray-500 hidden sm:block">{step.label}</p>
                </div>
              ))}
              {/* Progress line */}
              <div className="absolute top-4 left-4 right-4 h-0.5 bg-gray-200 -z-0">
                <div className="h-full bg-green-500 w-0 transition-all" />
              </div>
            </div>
          </div>

          {/* Items summary */}
          <div className="bg-gray-50 rounded-2xl p-4 mb-6 max-h-36 overflow-y-auto">
            <p className="text-xs font-black text-gray-500 uppercase tracking-wider mb-2">Items Ordered</p>
            <div className="space-y-1.5">
              {order.items?.map((item, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span className="text-gray-700">{item.name} <span className="text-gray-400">×{item.quantity}</span></span>
                  <span className="font-semibold">{formatCurrency(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* CTA buttons */}
          <div className="space-y-3">
            <button onClick={() => onTrack(order._id)}
              className="w-full flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-black py-4 rounded-2xl transition-colors shadow-md shadow-amber-200">
              Track Your Order <ArrowRight size={18} />
            </button>
            <Link to="/menu"
              className="w-full flex items-center justify-center gap-2 border-2 border-gray-200 hover:border-gray-300 text-gray-700 font-bold py-3 rounded-2xl transition-colors text-sm">
              Continue Shopping
            </Link>
          </div>

          <p className="text-xs text-center text-gray-400 mt-4">
            💡 You'll get real-time updates as your order progresses
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Main Checkout Page ───────────────────────────────────────
export default function Checkout() {
  const { cart, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [successOrder, setSuccessOrder] = useState(null);
  const [receiptFile, setReceiptFile] = useState(null);
  const [receiptPreview, setReceiptPreview] = useState(null);
  const receiptInputRef = useRef(null);
  const [form, setForm] = useState({
    orderType:     'dine_in',
    customerName:  user?.name  || '',
    customerPhone: user?.phone || '',
    tableNumber:   '',
    roomNumber:    '',
    deliveryAddress: '',
    paymentMethod: 'cash',
    notes:         '',
  });

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    if (cart.length === 0) { toast.error('Your cart is empty'); return; }
    if (form.orderType === 'delivery' && !form.deliveryAddress.trim()) {
      toast.error('Please enter a delivery address'); return;
    }
    if (form.orderType === 'room_service' && !form.roomNumber.trim()) {
      toast.error('Please enter your room/sleep number'); return;
    }

    setLoading(true);
    try {
      const { data } = await orderAPI.create({
        items: cart.map((i) => ({
          menuItemId: i._id,
          quantity: i.quantity,
          specialInstructions: i.specialInstructions,
        })),
        orderType:       form.orderType,
        customerName:    form.customerName,
        customerPhone:   form.customerPhone,
        tableNumber:     form.tableNumber,
        roomNumber:      form.roomNumber,
        deliveryAddress: form.deliveryAddress,
        paymentMethod:   form.paymentMethod,
        notes:           form.notes,
      });

      // Upload receipt if one was provided
      if (receiptFile && data.data._id) {
        try {
          await orderAPI.uploadReceipt(data.data._id, receiptFile);
        } catch {
          // Non-fatal — order still created
          toast('Receipt upload failed. You can upload it from the tracking page.', { icon: '⚠️' });
        }
      }

      clearCart();
      setSuccessOrder(data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  // Show success screen after order
  if (successOrder) {
    return <OrderSuccess order={successOrder} onTrack={(id) => navigate(`/order-tracking/${id}`)} />;
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <ShoppingBag size={48} className="text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-black text-gray-700 mb-2">Your cart is empty</h2>
          <Link to="/menu" className="text-amber-600 font-bold hover:underline">Browse Menu →</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-gray-900">Checkout</h1>
          <p className="text-gray-500 mt-1">Review your order and complete your details</p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {/* ── Left column ── */}
          <div className="lg:col-span-2 space-y-6">

            {/* Order Type */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="text-base font-black text-gray-900 mb-4">Order Type</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {ORDER_TYPES.map((opt) => (
                  <label key={opt.value}
                    className={`cursor-pointer border-2 rounded-xl p-4 text-center transition-all ${
                      form.orderType === opt.value
                        ? 'border-amber-500 bg-amber-50'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}>
                    <input type="radio" name="orderType" value={opt.value}
                      checked={form.orderType === opt.value} onChange={handleChange} className="sr-only" />
                    <div className="text-2xl mb-1">{opt.emoji}</div>
                    <div className={`text-xs font-black leading-tight ${form.orderType === opt.value ? 'text-amber-700' : 'text-gray-700'}`}>
                      {opt.label}
                    </div>
                    <div className="text-[10px] text-gray-400 mt-0.5 hidden sm:block">{opt.desc}</div>
                  </label>
                ))}
              </div>
            </div>

            {/* Contact + location details */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="text-base font-black text-gray-900 mb-4">Your Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Full Name *</label>
                  <input name="customerName" value={form.customerName} required onChange={handleChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Phone Number *</label>
                  <input name="customerPhone" value={form.customerPhone} required onChange={handleChange}
                    placeholder="+251 9XX XXX XXX"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                </div>
              </div>

              {/* Dine-in: Table number */}
              {form.orderType === 'dine_in' && (
                <div className="mt-4">
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">
                    Table Number <span className="text-gray-400 font-normal">(optional)</span>
                  </label>
                  <input name="tableNumber" value={form.tableNumber} onChange={handleChange}
                    placeholder="e.g. T-01"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                </div>
              )}

              {/* Room service: Room / sleep number */}
              {form.orderType === 'room_service' && (
                <div className="mt-4">
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">
                    <span className="flex items-center gap-1.5">
                      <Bed size={15} className="text-amber-600" />
                      Room / Sleep Number *
                    </span>
                  </label>
                  <input name="roomNumber" value={form.roomNumber} required onChange={handleChange}
                    placeholder="e.g. Room 204 or Floor 3 Bed B"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                  <p className="text-xs text-gray-400 mt-1">We'll bring your order directly to your room/sleep location</p>
                </div>
              )}

              {/* Delivery: Address */}
              {form.orderType === 'delivery' && (
                <div className="mt-4">
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">
                    <span className="flex items-center gap-1.5">
                      <MapPin size={15} className="text-amber-600" />
                      Delivery Address *
                    </span>
                  </label>
                  <textarea name="deliveryAddress" value={form.deliveryAddress} required rows={3}
                    placeholder="Enter your full delivery address including street, landmark..."
                    onChange={handleChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors resize-none" />
                </div>
              )}

              {/* Notes */}
              <div className="mt-4">
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Special Notes</label>
                <textarea name="notes" value={form.notes} rows={2} onChange={handleChange}
                  placeholder="Allergies, preferences, or any special instructions..."
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors resize-none" />
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="text-base font-black text-gray-900 mb-1">Payment Method</h2>
              <p className="text-xs text-gray-500 mb-4">Choose how you'll pay for this order</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PAYMENT_METHODS.map((pm) => (
                  <label key={pm.value}
                    className={`cursor-pointer border-2 rounded-xl px-4 py-3 flex items-center gap-3 transition-all ${
                      form.paymentMethod === pm.value
                        ? 'border-amber-500 bg-amber-50'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}>
                    <input type="radio" name="paymentMethod" value={pm.value}
                      checked={form.paymentMethod === pm.value} onChange={handleChange} className="sr-only" />
                    <span className="text-xl flex-shrink-0">{pm.emoji}</span>
                    <div>
                      <p className={`text-sm font-bold ${form.paymentMethod === pm.value ? 'text-amber-700' : 'text-gray-800'}`}>
                        {pm.label}
                      </p>
                      <p className="text-[11px] text-gray-400">{pm.desc}</p>
                    </div>
                    {form.paymentMethod === pm.value && (
                      <CheckCircle size={16} className="text-amber-500 ml-auto flex-shrink-0" />
                    )}
                  </label>
                ))}
              </div>
            </div>

            {/* ── Receipt upload (shown for non-cash payments) ── */}
            {form.paymentMethod !== 'cash' && (
              <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-5">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-9 h-9 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Upload size={17} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-black text-blue-800">Upload Payment Receipt</p>
                    <p className="text-xs text-blue-600 mt-0.5">
                      After paying via <span className="font-bold capitalize">{form.paymentMethod.replace(/_/g, ' ')}</span>,
                      upload a screenshot or photo of your receipt for faster verification.
                    </p>
                  </div>
                </div>

                {receiptPreview ? (
                  <div className="flex items-start gap-3 mb-3">
                    <div className="relative">
                      <img src={receiptPreview} alt="Receipt preview"
                        className="h-24 w-auto rounded-xl border-2 border-blue-300 object-contain bg-white" />
                      <button type="button"
                        onClick={() => { setReceiptFile(null); setReceiptPreview(null); }}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-sm transition-colors">
                        <X size={12} />
                      </button>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-green-700 flex items-center gap-1">
                        <CheckCircle size={12} /> Receipt selected
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">{receiptFile?.name}</p>
                      <button type="button"
                        onClick={() => receiptInputRef.current?.click()}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-700 mt-1 transition-colors">
                        Replace receipt
                      </button>
                    </div>
                  </div>
                ) : (
                  <button type="button"
                    onClick={() => receiptInputRef.current?.click()}
                    className="flex items-center gap-2 text-sm font-bold text-blue-700 hover:text-blue-800 bg-white border-2 border-blue-200 hover:border-blue-400 px-4 py-2.5 rounded-xl transition-all w-full justify-center">
                    <Image size={16} />
                    Choose Receipt Photo
                    <span className="text-xs text-blue-400 font-normal">(optional)</span>
                  </button>
                )}

                <input ref={receiptInputRef} type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) { setReceiptFile(file); setReceiptPreview(URL.createObjectURL(file)); }
                    e.target.value = '';
                  }}
                />
                <p className="text-[10px] text-blue-400 mt-2 text-center">
                  You can also upload the receipt later from the order tracking page
                </p>
              </div>
            )}

          </div>

          {/* ── Right column: Order Summary ── */}
          <div>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden sticky top-24">
              <div className="p-5 border-b border-gray-50 flex items-center gap-3">
                <div className="w-9 h-9 bg-amber-50 rounded-xl flex items-center justify-center">
                  <ShoppingBag size={17} className="text-amber-600" />
                </div>
                <div>
                  <h2 className="text-sm font-black text-gray-900">Order Summary</h2>
                  <p className="text-xs text-gray-400">{cart.length} item{cart.length !== 1 ? 's' : ''}</p>
                </div>
              </div>

              <div className="p-5">
                {/* Items */}
                <div className="space-y-2 max-h-48 overflow-y-auto mb-4 pr-1">
                  {cart.map((item) => (
                    <div key={item._id} className="flex justify-between text-sm">
                      <span className="text-gray-600 truncate mr-2">{item.name}
                        <span className="text-gray-400"> ×{item.quantity}</span>
                      </span>
                      <span className="font-semibold flex-shrink-0">{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>

                {/* Totals */}
                <div className="border-t border-dashed border-gray-200 pt-4 mb-5 space-y-2">
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>Subtotal</span><span>{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-400">
                    <span>Tax &amp; charges</span><span>Calculated at cashier</span>
                  </div>
                  <div className="flex justify-between font-black text-gray-900 text-base pt-1 border-t border-gray-100">
                    <span>Estimated Total</span><span>{formatCurrency(subtotal)}</span>
                  </div>
                </div>

                {/* Selected options summary */}
                <div className="bg-gray-50 rounded-xl p-3 mb-4 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Order type</span>
                    <span className="font-bold text-gray-700 capitalize">{form.orderType.replace(/_/g, ' ')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Payment</span>
                    <span className="font-bold text-gray-700 capitalize">{form.paymentMethod.replace(/_/g, ' ')}</span>
                  </div>
                  {form.tableNumber && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Table</span>
                      <span className="font-bold text-gray-700">{form.tableNumber}</span>
                    </div>
                  )}
                  {form.roomNumber && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Room / Sleep</span>
                      <span className="font-bold text-gray-700">{form.roomNumber}</span>
                    </div>
                  )}
                </div>

                <button type="submit" disabled={loading}
                  className="w-full flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-black py-4 rounded-xl transition-colors shadow-sm">
                  {loading
                    ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    : <><span>Place Order</span><ArrowRight size={17} /></>
                  }
                </button>

                <p className="text-xs text-gray-400 text-center mt-3">
                  By placing your order you agree to our terms
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
