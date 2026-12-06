import { useEffect, useState, useCallback } from 'react';
import { paymentAPI } from '../../services/api';
import { formatCurrency, formatDateTime } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { CreditCard, X, Printer, RefreshCw, TrendingUp, DollarSign, Clock, AlertCircle } from 'lucide-react';

function Badge({ status }) {
  const map = {
    paid:     'bg-green-100 text-green-700',
    pending:  'bg-yellow-100 text-yellow-700',
    failed:   'bg-red-100 text-red-700',
    refunded: 'bg-gray-100 text-gray-600',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${map[status] || 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  );
}

const PAYMENT_METHODS = ['cash','bank_transfer','mobile_money','telebirr','cbe_birr','card','pay_on_delivery','other'];

export default function Payments() {
  const [payments, setPayments]       = useState([]);
  const [stats, setStats]             = useState(null);
  const [breakdown, setBreakdown]     = useState([]);
  const [unpaidOrders, setUnpaid]     = useState([]);
  const [total, setTotal]             = useState(0);
  const [loading, setLoading]         = useState(true);
  const [modal, setModal]             = useState(null);
  const [receipt, setReceipt]         = useState(null);
  const [saving, setSaving]           = useState(false);
  const [filters, setFilters]         = useState({ status: '', method: '', startDate: '', endDate: '' });
  const [page, setPage]               = useState(1);
  const [payForm, setPayForm]         = useState({ orderId: '', paymentMethod: 'cash', note: '' });

  const LIMIT = 20;

  const loadPayments = useCallback(() => {
    setLoading(true);
    const params = { page, limit: LIMIT };
    if (filters.status)    params.status    = filters.status;
    if (filters.method)    params.method    = filters.method;
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate)   params.endDate   = filters.endDate;

    paymentAPI.getAll(params)
      .then((r) => {
        setPayments(r.data.data);
        setStats(r.data.stats);
        setTotal(r.data.total);
      })
      .finally(() => setLoading(false));
  }, [page, filters]);

  const loadBreakdown = useCallback(() => {
    paymentAPI.getStats()
      .then((r) => setBreakdown(r.data.data.breakdown || []))
      .catch(() => {});
  }, []);

  const loadUnpaid = useCallback(() => {
    paymentAPI.getUnpaidOrders()
      .then((r) => setUnpaid(r.data.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadPayments();
    loadBreakdown();
    loadUnpaid();
  }, [loadPayments, loadBreakdown, loadUnpaid]);

  const handleFilterChange = (key, val) => {
    setFilters((f) => ({ ...f, [key]: val }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({ status: '', method: '', startDate: '', endDate: '' });
    setPage(1);
  };

  const processPayment = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await paymentAPI.process(payForm);
      setPayments((p) => [data.data, ...p]);
      setUnpaid((p) => p.filter((o) => o._id !== payForm.orderId));
      setModal(null);
      setPayForm({ orderId: '', paymentMethod: 'cash', note: '' });
      toast.success('Payment processed!');
      // Reload stats
      loadPayments();
      loadBreakdown();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to process payment');
    } finally {
      setSaving(false);
    }
  };

  const viewReceipt = async (id) => {
    try {
      const { data } = await paymentAPI.getReceipt(id);
      setReceipt(data.data);
      setModal('receipt');
    } catch {
      toast.error('Failed to load receipt');
    }
  };

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div className="space-y-6">

      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Payments</h1>
          <p className="text-sm text-gray-500 mt-1">
            {total} transaction{total !== 1 ? 's' : ''} · {stats?.ordersNeedPayment || 0} orders awaiting payment
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={loadPayments}
            className="flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-xl transition-colors">
            <RefreshCw size={14} /> Refresh
          </button>
          <button onClick={() => { loadUnpaid(); setModal('pay'); }}
            className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl transition-colors shadow-sm">
            <CreditCard size={16} /> Process Payment
          </button>
        </div>
      </div>

      {/* ── Stats cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Collected',
            value: formatCurrency(stats?.totalCollected ?? 0),
            icon:  <DollarSign size={22} className="text-green-600" />,
            bg:    'bg-green-50',
            color: 'text-green-600',
          },
          {
            label: 'Paid Transactions',
            value: stats?.paidCount ?? 0,
            icon:  <TrendingUp size={22} className="text-blue-600" />,
            bg:    'bg-blue-50',
            color: 'text-blue-600',
          },
          {
            label: 'Awaiting Payment',
            value: stats?.ordersNeedPayment ?? 0,
            icon:  <Clock size={22} className="text-amber-600" />,
            bg:    'bg-amber-50',
            color: 'text-amber-600',
          },
          {
            label: 'Refunded',
            value: formatCurrency(stats?.totalRefunded ?? 0),
            icon:  <AlertCircle size={22} className="text-red-500" />,
            bg:    'bg-red-50',
            color: 'text-red-500',
          },
        ].map((s) => (
          <div key={s.label} className={`${s.bg} rounded-2xl p-5 border border-white shadow-sm`}>
            <div className="flex items-start justify-between mb-3">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">{s.label}</p>
              <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center shadow-sm">
                {s.icon}
              </div>
            </div>
            <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* ── Payment method breakdown ── */}
      {breakdown.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-sm font-black text-gray-900 mb-4">Revenue by Payment Method</h2>
          <div className="space-y-3">
            {breakdown.map((b) => {
              const totalAmt = breakdown.reduce((s, x) => s + x.total, 0);
              const pct = totalAmt > 0 ? Math.round((b.total / totalAmt) * 100) : 0;
              return (
                <div key={b._id} className="flex items-center gap-4">
                  <div className="w-28 flex-shrink-0">
                    <span className="text-xs font-bold text-gray-700 capitalize">{b._id?.replace(/_/g, ' ')}</span>
                  </div>
                  <div className="flex-1 h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex items-center gap-3 w-36 flex-shrink-0 justify-end">
                    <span className="text-xs text-gray-400 font-semibold">{b.count} txn{b.count !== 1 ? 's' : ''}</span>
                    <span className="text-sm font-black text-gray-900">{formatCurrency(b.total)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Filters ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Status</label>
            <select value={filters.status} onChange={(e) => handleFilterChange('status', e.target.value)}
              className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors">
              <option value="">All Statuses</option>
              {['paid','pending','failed','refunded'].map((s) => (
                <option key={s} value={s} className="capitalize">{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Method</label>
            <select value={filters.method} onChange={(e) => handleFilterChange('method', e.target.value)}
              className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors">
              <option value="">All Methods</option>
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>{m.replace(/_/g, ' ')}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">From</label>
            <input type="date" value={filters.startDate}
              onChange={(e) => handleFilterChange('startDate', e.target.value)}
              className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">To</label>
            <input type="date" value={filters.endDate}
              onChange={(e) => handleFilterChange('endDate', e.target.value)}
              className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
          </div>
          <button onClick={clearFilters}
            className="text-sm font-semibold text-gray-500 hover:text-gray-700 border border-gray-200 hover:bg-gray-50 px-4 py-2.5 rounded-xl transition-colors">
            Clear
          </button>
        </div>
      </div>

      {/* ── Transactions table ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 border-2 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        ) : payments.length === 0 ? (
          <div className="p-12 text-center">
            <CreditCard size={40} className="text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500 font-semibold">No transactions found</p>
            <p className="text-gray-400 text-sm mt-1">Try adjusting your filters</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Transaction Ref','Order #','Customer','Amount','Method','Status','Processed By','Date',''].map((h) => (
                    <th key={h} className="px-4 py-3.5 text-left text-xs font-black text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {payments.map((p) => (
                  <tr key={p._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-4 font-mono text-xs text-gray-400 whitespace-nowrap">{p.transactionRef}</td>
                    <td className="px-4 py-4 font-black text-amber-600 whitespace-nowrap">
                      #{p.order?.orderNumber || '—'}
                    </td>
                    <td className="px-4 py-4 text-gray-700 font-medium">
                      {p.order?.customerName || '—'}
                    </td>
                    <td className="px-4 py-4 font-black text-green-600 whitespace-nowrap">
                      {formatCurrency(p.amount)}
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-xs bg-gray-50 border border-gray-200 text-gray-700 font-bold px-2.5 py-1 rounded-full capitalize whitespace-nowrap">
                        {p.paymentMethod?.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <Badge status={p.status} />
                    </td>
                    <td className="px-4 py-4 text-gray-600">{p.processedBy?.name || '—'}</td>
                    <td className="px-4 py-4 text-gray-400 text-xs whitespace-nowrap">{formatDateTime(p.createdAt)}</td>
                    <td className="px-4 py-4">
                      {p.receiptNumber && (
                        <button onClick={() => viewReceipt(p._id)}
                          className="text-xs font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1 transition-colors whitespace-nowrap">
                          <Printer size={12} /> Receipt
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-50 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Page {page} of {totalPages} · {total} total
            </p>
            <div className="flex gap-2">
              <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}
                className="px-4 py-2 text-sm font-semibold border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                ← Prev
              </button>
              <button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}
                className="px-4 py-2 text-sm font-semibold border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                Next →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ══ Process Payment Modal ══ */}
      {modal === 'pay' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setModal(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md flex flex-col overflow-hidden" style={{ maxHeight: '90vh' }}>
            <div className="flex items-center justify-between p-6 border-b border-gray-100 flex-shrink-0">
              <div>
                <h2 className="text-lg font-black text-gray-900">Process Payment</h2>
                <p className="text-sm text-gray-500 mt-0.5">{unpaidOrders.length} order{unpaidOrders.length !== 1 ? 's' : ''} awaiting payment</p>
              </div>
              <button onClick={() => setModal(null)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                <X size={18} className="text-gray-500" />
              </button>
            </div>

            <form onSubmit={processPayment} className="flex flex-col flex-1 overflow-hidden">
              {/* Scrollable content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Select Order *</label>
                  {unpaidOrders.length === 0 ? (
                    <div className="bg-gray-50 rounded-xl p-4 text-center text-sm text-gray-500">
                      ✅ All orders have been paid
                    </div>
                  ) : (
                    <select value={payForm.orderId} required onChange={(e) => setPayForm((f) => ({ ...f, orderId: e.target.value }))}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors">
                      <option value="">Choose an order...</option>
                      {unpaidOrders.map((o) => (
                        <option key={o._id} value={o._id}>
                          #{o.orderNumber} — {formatCurrency(o.totalAmount)} · {o.customerName || 'Guest'} · {o.orderType?.replace(/_/g, ' ')}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Order details preview */}
                {payForm.orderId && (() => {
                  const o = unpaidOrders.find((x) => x._id === payForm.orderId);
                  return o ? (
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm space-y-1">
                      <div className="flex justify-between">
                        <span className="text-amber-700">Order</span>
                        <span className="font-bold text-amber-900">#{o.orderNumber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-amber-700">Amount Due</span>
                        <span className="font-black text-amber-900">{formatCurrency(o.totalAmount)}</span>
                      </div>
                      {o.paymentMethod && (
                        <div className="flex justify-between">
                          <span className="text-amber-700">Customer chose</span>
                          <span className="font-bold text-amber-900 capitalize">{o.paymentMethod.replace(/_/g, ' ')}</span>
                        </div>
                      )}
                    </div>
                  ) : null;
                })()}

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Payment Method *</label>
                  <div className="grid grid-cols-2 gap-2">
                    {['cash','bank_transfer','telebirr','cbe_birr','mobile_money','card','other'].map((m) => (
                      <label key={m}
                        className={`cursor-pointer border-2 rounded-xl px-3 py-2.5 text-center text-xs font-bold transition-all capitalize ${
                          payForm.paymentMethod === m
                            ? 'border-amber-500 bg-amber-50 text-amber-700'
                            : 'border-gray-200 hover:border-gray-300 text-gray-600'
                        }`}>
                        <input type="radio" name="pm" value={m}
                          checked={payForm.paymentMethod === m}
                          onChange={(e) => setPayForm((f) => ({ ...f, paymentMethod: e.target.value }))}
                          className="sr-only" />
                        {m.replace(/_/g, ' ')}
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Note (optional)</label>
                  <input value={payForm.note}
                    placeholder="e.g. Telebirr transaction ID..."
                    onChange={(e) => setPayForm((f) => ({ ...f, note: e.target.value }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                </div>
              </div>

              {/* Fixed footer — always visible */}
              <div className="flex-shrink-0 px-6 py-4 border-t border-gray-100 bg-white flex justify-end gap-3">
                <button type="button" onClick={() => setModal(null)}
                  className="px-5 py-2.5 text-sm font-semibold border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={saving || !payForm.orderId}
                  className="px-6 py-2.5 text-sm font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-xl transition-colors disabled:opacity-60 flex items-center gap-2">
                  {saving && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                  {saving ? 'Processing...' : 'Confirm Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══ Receipt Modal ══ */}
      {modal === 'receipt' && receipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setModal(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-base font-black text-gray-900">Receipt</h2>
              <button onClick={() => setModal(null)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                <X size={18} className="text-gray-500" />
              </button>
            </div>
            <div className="p-6">
              {/* Restaurant header */}
              <div className="text-center border-b border-dashed border-gray-300 pb-5 mb-5">
                <div className="w-10 h-10 bg-amber-600 rounded-xl flex items-center justify-center mx-auto mb-2">
                  <span className="text-white font-black text-sm">R</span>
                </div>
                <p className="font-black text-lg text-gray-900">RestaurantPro</p>
                <p className="text-xs text-gray-500">Bole Road, Addis Ababa, Ethiopia</p>
                <p className="text-xs text-gray-500">+251 911 234 567</p>
              </div>

              {/* Details */}
              <div className="space-y-2 text-sm mb-5">
                {[
                  { l: 'Receipt #', v: receipt.receiptNumber },
                  { l: 'Order #',   v: receipt.order?.orderNumber ? `#${receipt.order.orderNumber}` : '—' },
                  { l: 'Date',      v: formatDateTime(receipt.createdAt) },
                  { l: 'Method',    v: receipt.paymentMethod?.replace(/_/g, ' ').toUpperCase() },
                  { l: 'Cashier',   v: receipt.processedBy?.name || '—' },
                ].map((r) => (
                  <div key={r.l} className="flex justify-between">
                    <span className="text-gray-500">{r.l}</span>
                    <span className="font-semibold text-gray-900">{r.v}</span>
                  </div>
                ))}
              </div>

              {/* Items */}
              {receipt.order?.items?.length > 0 && (
                <div className="border-t border-dashed border-gray-300 pt-4 mb-4 space-y-1.5 text-sm">
                  {receipt.order.items.map((item, i) => (
                    <div key={i} className="flex justify-between">
                      <span className="text-gray-600">{item.name} ×{item.quantity}</span>
                      <span className="font-semibold">{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Total */}
              <div className="border-t-2 border-gray-900 pt-3 flex justify-between font-black text-gray-900 text-base">
                <span>TOTAL PAID</span>
                <span>{formatCurrency(receipt.amount)}</span>
              </div>

              <p className="text-center text-xs text-gray-400 mt-5">Thank you for dining with us! 🌟</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
