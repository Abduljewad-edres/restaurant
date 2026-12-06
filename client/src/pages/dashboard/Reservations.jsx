import { useEffect, useState } from 'react';
import { reservationAPI } from '../../services/api';
import { formatDate, formatDateTime } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { X, CalendarDays } from 'lucide-react';

function Badge({ status }) {
  const map = {
    pending:    'bg-yellow-100 text-yellow-700',
    confirmed:  'bg-green-100 text-green-700',
    checked_in: 'bg-blue-100 text-blue-700',
    completed:  'bg-gray-100 text-gray-600',
    cancelled:  'bg-red-100 text-red-700',
    rejected:   'bg-red-100 text-red-700',
    no_show:    'bg-orange-100 text-orange-700',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${map[status] || 'bg-gray-100 text-gray-600'}`}>
      {status?.replace(/_/g, ' ')}
    </span>
  );
}

const STATUSES = ['pending','confirmed','checked_in','completed','cancelled','rejected','no_show'];

export default function Reservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [filterStatus, setFilter]       = useState('');
  const [selected, setSelected]         = useState(null);
  const [updating, setUpdating]         = useState(false);

  const load = () => {
    setLoading(true);
    const params = filterStatus ? { status: filterStatus } : {};
    reservationAPI.getAll(params).then((r) => setReservations(r.data.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filterStatus]);

  const updateStatus = async (id, status) => {
    setUpdating(true);
    try {
      await reservationAPI.updateStatus(id, { status });
      setReservations((p) => p.map((r) => r._id === id ? { ...r, status } : r));
      if (selected?._id === id) setSelected((r) => r ? { ...r, status } : r);
      toast.success('Status updated');
    } catch { toast.error('Failed'); }
    finally { setUpdating(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Reservations</h1>
          <p className="text-sm text-gray-500 mt-1">{reservations.length} reservations</p>
        </div>
        <button onClick={load}
          className="text-sm font-semibold text-amber-600 hover:text-amber-700 bg-amber-50 hover:bg-amber-100 px-4 py-2 rounded-xl transition-colors">
          ↻ Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {['', 'pending', 'confirmed', 'checked_in', 'completed', 'cancelled'].map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors capitalize ${
              filterStatus === s ? 'bg-amber-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}>
            {s ? s.replace(/_/g, ' ') : 'All'}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 border-2 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        ) : reservations.length === 0 ? (
          <div className="p-12 text-center">
            <CalendarDays size={40} className="text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500 font-semibold">No reservations found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Ref #','Customer','Date','Time','Guests','Table','Status',''].map((h) => (
                    <th key={h} className="px-5 py-3.5 text-left text-xs font-black text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {reservations.map((r) => (
                  <tr key={r._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-4 font-black text-amber-600 whitespace-nowrap">{r.reservationNumber}</td>
                    <td className="px-5 py-4">
                      <p className="font-bold text-gray-900">{r.customerName}</p>
                      <p className="text-xs text-gray-400">{r.customerPhone}</p>
                    </td>
                    <td className="px-5 py-4 font-semibold text-gray-700 whitespace-nowrap">{formatDate(r.reservationDate)}</td>
                    <td className="px-5 py-4 font-semibold text-gray-700">{r.reservationTime}</td>
                    <td className="px-5 py-4 text-gray-700">{r.guestCount}</td>
                    <td className="px-5 py-4 text-gray-600">{r.table?.tableNumber || '—'}</td>
                    <td className="px-5 py-4"><Badge status={r.status} /></td>
                    <td className="px-5 py-4">
                      <button onClick={() => setSelected(r)} className="text-xs font-bold text-amber-600 hover:text-amber-700 transition-colors">
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSelected(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-100 flex-shrink-0">
              <div>
                <h2 className="text-lg font-black text-gray-900">Reservation {selected.reservationNumber}</h2>
                <p className="text-xs text-gray-400 mt-0.5">{formatDateTime(selected.createdAt)}</p>
              </div>
              <button onClick={() => setSelected(null)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                <X size={18} className="text-gray-500" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 p-6 space-y-5">
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  { l: 'Customer',  v: selected.customerName },
                  { l: 'Phone',     v: selected.customerPhone },
                  { l: 'Date',      v: formatDate(selected.reservationDate) },
                  { l: 'Time',      v: selected.reservationTime },
                  { l: 'Guests',    v: `${selected.guestCount} guests` },
                  { l: 'Table',     v: selected.table?.tableNumber || 'Not assigned' },
                ].map((r) => (
                  <div key={r.l} className="bg-gray-50 rounded-xl p-3">
                    <p className="text-xs text-gray-400 mb-0.5">{r.l}</p>
                    <p className="font-bold text-gray-900">{r.v}</p>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-500 font-semibold">Current Status:</span>
                <Badge status={selected.status} />
              </div>

              {selected.specialRequests && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm">
                  <p className="text-xs font-black text-amber-700 uppercase mb-1">Special Requests</p>
                  <p className="text-amber-800">{selected.specialRequests}</p>
                </div>
              )}

              <div>
                <p className="text-xs font-black text-gray-500 uppercase tracking-wider mb-2">Update Status</p>
                <div className="flex flex-wrap gap-2">
                  {STATUSES.filter((s) => s !== selected.status).map((s) => (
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
