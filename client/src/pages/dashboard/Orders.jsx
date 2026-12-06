import { useEffect, useState } from 'react';
import { orderAPI } from '../../services/api';
import { formatCurrency, formatDateTime } from '../../utils/helpers';
import { useSocket } from '../../context/SocketContext';
import toast from 'react-hot-toast';
import { X, MapPin, Bed, CreditCard, Phone, User } from 'lucide-react';

function Badge({ status }) {
  const map = {
    pending:          'bg-yellow-100 text-yellow-700',
    accepted:         'bg-blue-100 text-blue-700',
    preparing:        'bg-orange-100 text-orange-700',
    ready:            'bg-green-100 text-green-700',
    out_for_delivery: 'bg-purple-100 text-purple-700',
    completed:        'bg-gray-100 text-gray-600',
    cancelled:        'bg-red-100 text-red-700',
    paid:             'bg-green-100 text-green-700',
    unpaid:           'bg-red-100 text-red-700',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${map[status] || 'bg-gray-100 text-gray-600'}`}>
      {status?.replace(/_/g, ' ')}
    </span>
  );
}

const ALL_STATUSES = ['pending','accepted','preparing','ready','out_for_delivery','completed','cancelled'];

export default function Orders() {
  const [orders, setOrders]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [filterStatus, setFilter] = useState('');
  const [selected, setSelected]   = useState(null);
  const [updating, setUpdating]   = useState(false);
  const { socket }                = useSocket();

  const load = () => {
    setLoading(true);
    const params = filterStatus ? { status: filterStatus } : {};
    orderAPI.getAll(params).then((r) => setOrders(r.data.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filterStatus]);

  useEffect(() => {
    if (!socket) return;
    socket.on('newOrder', (o) => {
      setOrders((p) => [o, ...p]);
      toast.success(`New order #${o.orderNumber}!`);
    });
    socket.on('orderStatusUpdated', ({ orderId, status }) => {
      setOrders((p) => p.map((o) => o._id === orderId ? { ...o, status } : o));
      if (selected?._id === orderId) setSelected((o) => o ? { ...o, status } : o);
    });
    return () => { socket.off('newOrder'); socket.off('orderStatusUpdated'); };
  }, [socket, selected]);

  const updateStatus = async (orderId, status) => {
    setUpdating(true);
    try {
      await orderAPI.updateStatus(orderId, { status });
      setOrders((p) => p.map((o) => o._id === orderId ? { ...o, status } : o));
      if (selected?._id === orderId) setSelected((o) => o ? { ...o, status } : o);
      toast.success('Status updated');
    } catch { toast.error('Failed to update'); }
    finally { setUpdating(false); }
  };

  // Open detail and fetch full order data
  const openDetail = async (order) => {
    setSelected(order);
    try {
      const { data } = await orderAPI.get(order._id);
      setSelected(data.data);
    } catch {}
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Orders</h1>
          <p className="text-sm text-gray-500 mt-1">{orders.length} orders found</p>
        </div>
        <button onClick={load}
          className="text-sm font-semibold text-amber-600 hover:text-amber-700 bg-amber-50 hover:bg-amber-100 px-4 py-2 rounded-xl transition-colors">
          ↻ Refresh
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {['', ...ALL_STATUSES].map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors capitalize ${
              filterStatus === s ? 'bg-amber-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}>
            {s ? s.replace(/_/g, ' ') : 'All'}
          </button>
        ))}
      </div>

      {/* Orders table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 border-2 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        ) : orders.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl mb-3">📋</div>
            <p className="text-gray-500 font-semibold">No orders found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Order #','Customer','Type','Location','Payment','Receipt','Total','Status','Time',''].map((h) => (
                    <th key={h} className="px-4 py-3.5 text-left text-xs font-black text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-4 font-black text-amber-600 whitespace-nowrap">#{order.orderNumber}</td>
                    <td className="px-4 py-4">
                      <p className="font-bold text-gray-900 text-xs">{order.customer?.name || order.customerName || '—'}</p>
                      {order.customerPhone && <p className="text-xs text-gray-400">{order.customerPhone}</p>}
                    </td>
                    <td className="px-4 py-4 text-gray-600 capitalize whitespace-nowrap text-xs">{order.orderType?.replace(/_/g, ' ')}</td>
                    <td className="px-4 py-4">
                      {order.tableNumber && (
                        <span className="text-xs bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded-full">
                          Table {order.tableNumber}
                        </span>
                      )}
                      {order.roomNumber && (
                        <span className="text-xs bg-purple-50 text-purple-700 font-bold px-2 py-0.5 rounded-full flex items-center gap-1 w-fit">
                          <Bed size={10} /> {order.roomNumber}
                        </span>
                      )}
                      {order.deliveryAddress && (
                        <span className="text-xs bg-green-50 text-green-700 font-bold px-2 py-0.5 rounded-full flex items-center gap-1 w-fit max-w-[120px] truncate">
                          <MapPin size={10} /> {order.deliveryAddress}
                        </span>
                      )}
                      {!order.tableNumber && !order.roomNumber && !order.deliveryAddress && (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-xs bg-gray-50 text-gray-700 font-bold px-2 py-0.5 rounded-full capitalize whitespace-nowrap">
                        {order.paymentMethod?.replace(/_/g, ' ') || 'cash'}
                      </span>
                    </td>
                    {/* Receipt indicator */}
                    <td className="px-4 py-4">
                      {order.receiptImage
                        ? <span className="text-xs bg-green-100 text-green-700 font-bold px-2 py-0.5 rounded-full flex items-center gap-1 w-fit">
                            📸 Yes
                          </span>
                        : <span className="text-xs text-gray-300">—</span>
                      }
                    </td>
                    <td className="px-4 py-4 font-bold text-gray-900 whitespace-nowrap">{formatCurrency(order.totalAmount)}</td>
                    <td className="px-4 py-4"><Badge status={order.status} /></td>
                    <td className="px-4 py-4 text-gray-400 text-xs whitespace-nowrap">{formatDateTime(order.createdAt)}</td>
                    <td className="px-4 py-4">
                      <button onClick={() => openDetail(order)}
                        className="text-xs font-bold text-amber-600 hover:text-amber-700 transition-colors">
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Detail drawer ── */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSelected(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100 flex-shrink-0">
              <div>
                <h2 className="text-lg font-black text-gray-900">Order #{selected.orderNumber}</h2>
                <p className="text-xs text-gray-400 mt-0.5">{formatDateTime(selected.createdAt)}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge status={selected.status} />
                <button onClick={() => setSelected(null)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                  <X size={18} className="text-gray-500" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto flex-1 p-6 space-y-5">
              {/* Customer & order info grid */}
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-gray-50 rounded-xl p-3">
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1"><User size={11} /> Customer</div>
                  <p className="font-bold text-gray-900">{selected.customer?.name || selected.customerName || '—'}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3">
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1"><Phone size={11} /> Phone</div>
                  <p className="font-bold text-gray-900">{selected.customerPhone || '—'}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs text-gray-400 mb-1">Order Type</p>
                  <p className="font-bold text-gray-900 capitalize">{selected.orderType?.replace(/_/g, ' ')}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3">
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1"><CreditCard size={11} /> Payment</div>
                  <p className="font-bold text-gray-900 capitalize">{selected.paymentMethod?.replace(/_/g, ' ') || 'Cash'}</p>
                </div>
                {selected.tableNumber && (
                  <div className="bg-blue-50 rounded-xl p-3">
                    <p className="text-xs text-blue-500 mb-1">Table</p>
                    <p className="font-bold text-blue-800">Table {selected.tableNumber}</p>
                  </div>
                )}
                {selected.roomNumber && (
                  <div className="bg-purple-50 rounded-xl p-3">
                    <div className="flex items-center gap-1.5 text-xs text-purple-500 mb-1"><Bed size={11} /> Room / Sleep</div>
                    <p className="font-bold text-purple-800">{selected.roomNumber}</p>
                  </div>
                )}
              </div>

              {/* Delivery address — prominent display */}
              {selected.deliveryAddress && (
                <div className="bg-green-50 border border-green-200 rounded-2xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin size={16} className="text-green-600 flex-shrink-0" />
                    <p className="text-xs font-black text-green-700 uppercase tracking-wider">Delivery Address</p>
                  </div>
                  <p className="text-sm text-green-800 font-semibold leading-relaxed">{selected.deliveryAddress}</p>
                </div>
              )}

              {/* Room address — prominent display */}
              {selected.roomNumber && (
                <div className="bg-purple-50 border border-purple-200 rounded-2xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Bed size={16} className="text-purple-600 flex-shrink-0" />
                    <p className="text-xs font-black text-purple-700 uppercase tracking-wider">Room / Sleep Location</p>
                  </div>
                  <p className="text-sm text-purple-800 font-semibold">{selected.roomNumber}</p>
                </div>
              )}

              {/* Items */}
              <div>
                <p className="text-xs font-black text-gray-500 uppercase tracking-wider mb-3">Items</p>
                <div className="space-y-2">
                  {selected.items?.map((item, i) => (
                    <div key={i} className="flex items-start justify-between p-3 bg-gray-50 rounded-xl text-sm">
                      <div>
                        <span className="font-bold text-gray-900">{item.name}</span>
                        <span className="text-gray-400 ml-2">×{item.quantity}</span>
                        {item.specialInstructions && (
                          <p className="text-xs text-amber-600 mt-0.5">📝 {item.specialInstructions}</p>
                        )}
                      </div>
                      <span className="font-bold flex-shrink-0 ml-2">{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals */}
              <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
                <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>{formatCurrency(selected.subtotal)}</span></div>
                {selected.taxAmount > 0 && <div className="flex justify-between text-gray-500"><span>Tax</span><span>{formatCurrency(selected.taxAmount)}</span></div>}
                {selected.serviceCharge > 0 && <div className="flex justify-between text-gray-500"><span>Service Charge</span><span>{formatCurrency(selected.serviceCharge)}</span></div>}
                <div className="flex justify-between font-black text-gray-900 pt-2 border-t border-gray-200">
                  <span>Total</span><span>{formatCurrency(selected.totalAmount)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500">Payment Status</span>
                  <Badge status={selected.paymentStatus} />
                </div>
              </div>

              {/* Notes */}
              {selected.notes && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm">
                  <span className="font-bold text-amber-800">Note: </span>
                  <span className="text-amber-700">{selected.notes}</span>
                </div>
              )}

              {/* Payment receipt */}
              {selected.receiptImage && (
                <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                  <p className="text-xs font-black text-green-700 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <span>📸</span> Customer Payment Receipt
                  </p>
                  <a href={selected.receiptImage} target="_blank" rel="noopener noreferrer"
                    className="block">
                    <img src={selected.receiptImage} alt="Payment receipt"
                      className="max-h-56 w-auto rounded-xl border-2 border-green-200 object-contain bg-white hover:opacity-90 transition-opacity cursor-zoom-in"
                    />
                  </a>
                  <p className="text-xs text-green-600 mt-2">Click to open full size</p>
                </div>
              )}

              {/* Status actions */}
              <div>
                <p className="text-xs font-black text-gray-500 uppercase tracking-wider mb-2">Update Status</p>
                <div className="flex flex-wrap gap-2">
                  {ALL_STATUSES.filter((s) => s !== selected.status).map((s) => (
                    <button key={s} disabled={updating} onClick={() => updateStatus(selected._id, s)}
                      className="px-3 py-1.5 text-xs font-bold border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 capitalize transition-colors disabled:opacity-50">
                      → {s.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
