import { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { reservationAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatDate } from '../../utils/helpers';
import {
  CalendarDays, Clock, Users, ArrowRight,
  CheckCircle, Upload, Image, X, Printer,
  MapPin, Star,
} from 'lucide-react';
import toast from 'react-hot-toast';

const PAYMENT_METHODS = [
  { value: 'cash',         label: 'Cash',         emoji: '💵' },
  { value: 'telebirr',     label: 'Telebirr',     emoji: '📱' },
  { value: 'cbe_birr',     label: 'CBE Birr',     emoji: '🏦' },
  { value: 'bank_transfer',label: 'Bank Transfer', emoji: '🔄' },
  { value: 'mobile_money', label: 'Mobile Money', emoji: '📲' },
  { value: 'card',         label: 'Debit/Credit',  emoji: '💳' },
];

// ─── Printable Confirmation Receipt ───────────────────────────
function ConfirmationReceipt({ reservation, onClose }) {
  const handlePrint = () => window.print();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[95vh]">
        {/* Actions */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 no-print">
          <h2 className="text-lg font-black text-gray-900">Reservation Confirmed!</h2>
          <div className="flex items-center gap-2">
            <button onClick={handlePrint}
              className="flex items-center gap-1.5 text-sm font-bold text-amber-600 hover:text-amber-700 bg-amber-50 hover:bg-amber-100 px-4 py-2 rounded-xl transition-colors">
              <Printer size={15} /> Print / Save
            </button>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
              <X size={18} className="text-gray-500" />
            </button>
          </div>
        </div>

        {/* Receipt content (printable) */}
        <div className="overflow-y-auto flex-1 p-6" id="reservation-receipt">
          {/* Header */}
          <div className="text-center border-b border-dashed border-gray-300 pb-6 mb-6">
            <div className="w-14 h-14 bg-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <span className="text-white font-black text-2xl">R</span>
            </div>
            <p className="font-black text-xl text-gray-900">RestaurantPro</p>
            <p className="text-sm text-gray-500">Bole Road, Addis Ababa, Ethiopia</p>
            <p className="text-sm text-gray-500">+251 911 234 567</p>
            <div className="mt-3 inline-block bg-green-100 text-green-700 text-xs font-black px-3 py-1 rounded-full">
              ✓ RESERVATION CONFIRMED
            </div>
          </div>

          {/* Reference */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center mb-5">
            <p className="text-xs text-amber-700 font-bold uppercase tracking-wider mb-1">Reservation Reference</p>
            <p className="text-2xl font-black text-amber-800 tracking-widest">{reservation.reservationNumber}</p>
            <p className="text-xs text-amber-600 mt-1">Show this to the restaurant staff upon arrival</p>
          </div>

          {/* Details */}
          <div className="space-y-3 mb-6">
            {[
              { label: 'Guest Name',   value: reservation.customerName },
              { label: 'Phone',        value: reservation.customerPhone },
              { label: 'Date',         value: new Date(reservation.reservationDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) },
              { label: 'Time',         value: reservation.reservationTime },
              { label: 'Guests',       value: `${reservation.guestCount} person${reservation.guestCount > 1 ? 's' : ''}` },
              reservation.table?.tableNumber && { label: 'Table',  value: `Table ${reservation.table.tableNumber}` },
              reservation.table?.location    && { label: 'Section', value: reservation.table.location },
              reservation.tablePrice > 0     && { label: 'Table Fee', value: formatCurrency(reservation.tablePrice) },
              { label: 'Payment',      value: reservation.paymentMethod === 'none' ? 'Pay at restaurant' : reservation.paymentMethod.replace(/_/g, ' ').toUpperCase() },
              { label: 'Status',       value: reservation.status.toUpperCase(), badge: true },
            ].filter(Boolean).map((r) => (
              <div key={r.label} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                <span className="text-sm text-gray-500 font-semibold">{r.label}</span>
                {r.badge
                  ? <span className="text-xs bg-yellow-100 text-yellow-700 font-black px-2.5 py-1 rounded-full">{r.value}</span>
                  : <span className="text-sm font-bold text-gray-900 text-right max-w-[180px]">{r.value}</span>
                }
              </div>
            ))}
          </div>

          {/* Special requests */}
          {reservation.specialRequests && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-5">
              <p className="text-xs font-black text-blue-700 mb-1">Special Requests</p>
              <p className="text-sm text-blue-800">"{reservation.specialRequests}"</p>
            </div>
          )}

          {/* Instructions */}
          <div className="bg-gray-50 rounded-xl p-4 text-center">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Important</p>
            <p className="text-xs text-gray-600 leading-relaxed">
              Please arrive 10 minutes before your reservation time.
              Show this receipt to our staff at the entrance.
              Reservations are held for 15 minutes past the booked time.
            </p>
          </div>

          {/* Footer */}
          <div className="text-center mt-6 pt-4 border-t border-dashed border-gray-300">
            <p className="text-xs text-gray-400">Thank you for choosing RestaurantPro</p>
            <p className="text-xs text-gray-400 mt-0.5">Issued: {new Date().toLocaleString()}</p>
          </div>
        </div>

        {/* Bottom actions */}
        <div className="px-6 py-4 border-t border-gray-100 no-print space-y-2">
          <button onClick={handlePrint}
            className="w-full flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-black py-3.5 rounded-xl transition-colors">
            <Printer size={17} /> Print / Save as PDF
          </button>
          <button onClick={onClose}
            className="w-full text-sm font-semibold text-gray-500 hover:text-gray-700 py-2 transition-colors">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Reservation Page ────────────────────────────────────
export default function Reservation() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const receiptRef = useRef(null);

  const [step, setStep] = useState(1); // 1=date/time, 2=table, 3=details+payment
  const [loading, setLoading]     = useState(false);
  const [searching, setSearching] = useState(false);
  const [tables, setTables]       = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [submitted, setSubmitted] = useState(null);
  const [receiptFile, setReceiptFile]     = useState(null);
  const [receiptPreview, setReceiptPreview] = useState(null);

  const [form, setForm] = useState({
    customerName:    user?.name  || '',
    customerPhone:   user?.phone || '',
    customerEmail:   user?.email || '',
    guestCount:      2,
    reservationDate: '',
    reservationTime: '19:00',
    specialRequests: '',
    paymentMethod:   'none',
  });

  const handleChange = (e) => {
    const val = e.target.type === 'number' ? Number(e.target.value) : e.target.value;
    setForm((f) => ({ ...f, [e.target.name]: val }));
  };

  // Step 1 → fetch available tables
  const searchTables = async (e) => {
    e?.preventDefault();
    if (!form.reservationDate || !form.reservationTime || !form.guestCount) {
      toast.error('Please fill date, time, and guest count'); return;
    }
    const today = new Date(); today.setHours(0,0,0,0);
    if (new Date(form.reservationDate) < today) {
      toast.error('Please select a future date'); return;
    }
    setSearching(true);
    try {
      const { data } = await reservationAPI.getAvailableTables({
        date:       form.reservationDate,
        time:       form.reservationTime,
        guestCount: form.guestCount,
      });
      setTables(data.data);
      setSelectedTable(null);
      setStep(2);
    } catch {
      toast.error('Failed to fetch tables');
    } finally { setSearching(false); }
  };

  // Step 3 — submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (selectedTable) fd.append('tableId', selectedTable._id);
      if (receiptFile)   fd.append('receiptImage', receiptFile);

      const { data } = await reservationAPI.create(fd);
      setSubmitted(data.data);
      toast.success('Reservation submitted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit reservation');
    } finally { setLoading(false); }
  };

  // ── Step indicators ──
  const steps = ['Date & Time', 'Choose Table', 'Your Details'];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 py-14">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-500 mb-3">Book Now</p>
          <h1 className="text-4xl sm:text-5xl font-black text-white mb-4">Reserve a Table</h1>
          <p className="text-gray-400 text-lg">Select your date, pick your table, and confirm your booking.</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        {/* Step progress */}
        <div className="flex items-center justify-center mb-8">
          {steps.map((label, i) => {
            const num = i + 1;
            const done   = step > num;
            const active = step === num;
            return (
              <div key={label} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 font-black text-sm transition-all ${
                    done   ? 'bg-green-500 border-green-500 text-white' :
                    active ? 'bg-amber-500 border-amber-500 text-white' :
                             'bg-white border-gray-300 text-gray-400'
                  }`}>
                    {done ? <CheckCircle size={18} /> : num}
                  </div>
                  <span className={`text-xs font-bold mt-1 whitespace-nowrap hidden sm:block ${active ? 'text-amber-600' : done ? 'text-green-600' : 'text-gray-400'}`}>
                    {label}
                  </span>
                </div>
                {i < steps.length - 1 && (
                  <div className={`h-0.5 w-16 sm:w-24 mx-1 ${step > i + 1 ? 'bg-green-400' : 'bg-gray-200'}`} />
                )}
              </div>
            );
          })}
        </div>

        {/* ══ STEP 1: Date, Time, Guests ══ */}
        {step === 1 && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
            <h2 className="text-lg font-black text-gray-900 mb-6">When would you like to visit?</h2>
            <form onSubmit={searchTables} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-bold text-gray-700 mb-1.5">
                    <CalendarDays size={14} className="text-amber-600" /> Date *
                  </label>
                  <input name="reservationDate" type="date" value={form.reservationDate} onChange={handleChange} required
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-bold text-gray-700 mb-1.5">
                    <Clock size={14} className="text-amber-600" /> Time *
                  </label>
                  <input name="reservationTime" type="time" value={form.reservationTime} onChange={handleChange} required
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-bold text-gray-700 mb-1.5">
                    <Users size={14} className="text-amber-600" /> Guests *
                  </label>
                  <input name="guestCount" type="number" value={form.guestCount} onChange={handleChange} required min={1} max={50}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                </div>
              </div>
              <button type="submit" disabled={searching}
                className="w-full flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 disabled:bg-gray-300 text-white font-black py-4 rounded-xl transition-colors shadow-sm">
                {searching
                  ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : <><span>Check Available Tables</span><ArrowRight size={17} /></>
                }
              </button>
            </form>
          </div>
        )}

        {/* ══ STEP 2: Table Selection ══ */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-lg font-black text-gray-900">Choose Your Table</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    {new Date(form.reservationDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} at {form.reservationTime} · {form.guestCount} guest{form.guestCount > 1 ? 's' : ''}
                  </p>
                </div>
                <button onClick={() => setStep(1)} className="text-sm font-semibold text-amber-600 hover:text-amber-700 transition-colors">
                  ← Change
                </button>
              </div>

              {tables.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-5xl mb-3">😔</div>
                  <p className="font-bold text-gray-700">No tables available</p>
                  <p className="text-gray-500 text-sm mt-1">Try a different date or time</p>
                  <button onClick={() => setStep(1)} className="mt-4 text-amber-600 font-bold hover:underline text-sm">
                    Change date/time
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {tables.map((table) => (
                    <button
                      key={table._id}
                      disabled={!table.isAvailable}
                      onClick={() => { setSelectedTable(table); }}
                      className={`text-left p-5 rounded-2xl border-2 transition-all ${
                        !table.isAvailable
                          ? 'border-gray-100 bg-gray-50 opacity-50 cursor-not-allowed'
                          : selectedTable?._id === table._id
                            ? 'border-amber-500 bg-amber-50 shadow-md'
                            : 'border-gray-200 bg-white hover:border-amber-300 hover:shadow-sm'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="text-xl font-black text-gray-900">{table.tableNumber}</p>
                          {table.location && (
                            <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                              <MapPin size={10} /> {table.location}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-1.5">
                          {table.isAvailable
                            ? <span className="text-xs bg-green-100 text-green-700 font-bold px-2 py-0.5 rounded-full">Available</span>
                            : <span className="text-xs bg-red-100 text-red-700 font-bold px-2 py-0.5 rounded-full">Reserved</span>
                          }
                          {selectedTable?._id === table._id && (
                            <CheckCircle size={18} className="text-amber-500" />
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-sm text-gray-600 font-semibold">
                          <Users size={14} /> {table.capacity} seats
                        </span>
                        {table.price > 0 && (
                          <span className="text-sm font-black text-amber-600">{formatCurrency(table.price)}</span>
                        )}
                      </div>
                      {table.notes && (
                        <p className="text-xs text-gray-400 mt-2">{table.notes}</p>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {tables.length > 0 && (
              <div className="flex gap-3">
                <button onClick={() => setStep(1)}
                  className="flex-1 py-3.5 border-2 border-gray-200 hover:border-gray-300 font-bold text-gray-700 rounded-xl transition-colors text-sm">
                  ← Back
                </button>
                <button
                  disabled={!selectedTable}
                  onClick={() => setStep(3)}
                  className="flex-1 flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-black py-3.5 rounded-xl transition-colors text-sm">
                  {selectedTable ? `Continue with Table ${selectedTable.tableNumber}` : 'Select a Table'} <ArrowRight size={16} />
                </button>
              </div>
            )}
          </div>
        )}

        {/* ══ STEP 3: Details + Payment ══ */}
        {step === 3 && (
          <div className="space-y-5">
            {/* Selected table summary */}
            {selectedTable && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                    <Star size={22} className="text-amber-600" />
                  </div>
                  <div>
                    <p className="font-black text-amber-900">Table {selectedTable.tableNumber}</p>
                    <p className="text-sm text-amber-700">{selectedTable.capacity} seats · {selectedTable.location || 'Restaurant'}</p>
                    {selectedTable.price > 0 && (
                      <p className="text-sm font-black text-amber-800">Fee: {formatCurrency(selectedTable.price)}</p>
                    )}
                  </div>
                </div>
                <button onClick={() => setStep(2)} className="text-xs font-bold text-amber-600 hover:text-amber-700 transition-colors">
                  Change
                </button>
              </div>
            )}

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="text-lg font-black text-gray-900 mb-5">Your Details</h2>
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Contact */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Full Name *</label>
                    <input name="customerName" value={form.customerName} onChange={handleChange} required
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Phone *</label>
                    <input name="customerPhone" value={form.customerPhone} onChange={handleChange} required placeholder="+251 9XX XXX XXX"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Email <span className="text-gray-400 font-normal">(optional)</span></label>
                    <input name="customerEmail" type="email" value={form.customerEmail} onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Special Requests</label>
                  <textarea name="specialRequests" value={form.specialRequests} onChange={handleChange} rows={2}
                    placeholder="Allergies, occasion, seating preferences..."
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors resize-none" />
                </div>

                {/* Payment — only shown if table has a price */}
                {selectedTable?.price > 0 && (
                  <div className="border-t border-gray-100 pt-5 space-y-4">
                    <div>
                      <p className="text-sm font-black text-gray-900 mb-1">Payment for Table Reservation</p>
                      <p className="text-xs text-gray-500">
                        Table fee: <span className="font-bold text-amber-600">{formatCurrency(selectedTable.price)}</span>
                      </p>
                    </div>

                    {/* Payment method */}
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Payment Method</label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {[{ value: 'none', label: 'Pay at Restaurant', emoji: '🏠' }, ...PAYMENT_METHODS].map((pm) => (
                          <label key={pm.value}
                            className={`cursor-pointer border-2 rounded-xl px-3 py-2.5 text-center transition-all ${
                              form.paymentMethod === pm.value
                                ? 'border-amber-500 bg-amber-50'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}>
                            <input type="radio" name="paymentMethod" value={pm.value}
                              checked={form.paymentMethod === pm.value} onChange={handleChange} className="sr-only" />
                            <div className="text-lg mb-0.5">{pm.emoji}</div>
                            <div className={`text-[11px] font-bold leading-tight ${form.paymentMethod === pm.value ? 'text-amber-700' : 'text-gray-600'}`}>
                              {pm.label}
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Receipt upload — only for digital payment */}
                    {form.paymentMethod !== 'none' && form.paymentMethod !== 'cash' && (
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                        <p className="text-sm font-black text-blue-800 mb-1 flex items-center gap-1.5">
                          <Upload size={14} /> Upload Payment Receipt
                        </p>
                        <p className="text-xs text-blue-600 mb-3">
                          After paying via {form.paymentMethod.replace(/_/g, ' ')}, upload your receipt photo for verification.
                        </p>
                        {receiptPreview ? (
                          <div className="flex items-start gap-3 mb-3">
                            <div className="relative">
                              <img src={receiptPreview} alt="Receipt"
                                className="h-20 w-auto rounded-xl border-2 border-blue-300 object-contain bg-white" />
                              <button type="button"
                                onClick={() => { setReceiptFile(null); setReceiptPreview(null); }}
                                className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center shadow-sm">
                                <X size={12} />
                              </button>
                            </div>
                            <div>
                              <p className="text-xs font-bold text-green-700 flex items-center gap-1"><CheckCircle size={12} /> Receipt selected</p>
                              <p className="text-xs text-gray-500 mt-0.5">{receiptFile?.name}</p>
                            </div>
                          </div>
                        ) : (
                          <button type="button" onClick={() => receiptRef.current?.click()}
                            className="flex items-center gap-2 text-sm font-bold text-blue-700 bg-white border-2 border-blue-200 hover:border-blue-400 px-4 py-2.5 rounded-xl w-full justify-center transition-all">
                            <Image size={16} /> Choose Receipt Photo <span className="text-xs text-blue-400 font-normal">(optional)</span>
                          </button>
                        )}
                        <input ref={receiptRef} type="file" accept="image/*" className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) { setReceiptFile(f); setReceiptPreview(URL.createObjectURL(f)); }
                            e.target.value = '';
                          }} />
                      </div>
                    )}
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setStep(2)}
                    className="flex-1 py-4 border-2 border-gray-200 hover:border-gray-300 font-bold text-gray-700 rounded-xl transition-colors text-sm">
                    ← Back
                  </button>
                  <button type="submit" disabled={loading}
                    className="flex-1 flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 disabled:bg-gray-300 text-white font-black py-4 rounded-xl transition-colors shadow-sm">
                    {loading
                      ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      : <><span>Confirm Reservation</span><ArrowRight size={17} /></>
                    }
                  </button>
                </div>

                {!user && (
                  <p className="text-sm text-center text-gray-500">
                    You need to <Link to="/login" className="text-amber-600 font-bold hover:underline">sign in</Link> to make a reservation
                  </p>
                )}
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Receipt Modal */}
      {submitted && (
        <ConfirmationReceipt reservation={submitted} onClose={() => navigate('/my-reservations')} />
      )}

      {/* Print styles */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body > * { display: none !important; }
          #reservation-receipt { display: block !important; }
          .fixed { position: static !important; }
          .bg-black\\/60 { background: none !important; }
        }
      `}</style>
    </div>
  );
}
