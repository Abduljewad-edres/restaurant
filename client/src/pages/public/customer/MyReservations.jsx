import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { reservationAPI } from '../../../services/api';
import { formatDate } from '../../../utils/helpers';
import { CalendarDays, ArrowRight, X } from 'lucide-react';
import toast from 'react-hot-toast';

function Badge({ status }) {
  const map = {
    pending: 'bg-yellow-100 text-yellow-700', confirmed: 'bg-green-100 text-green-700',
    checked_in: 'bg-blue-100 text-blue-700', completed: 'bg-gray-100 text-gray-600',
    cancelled: 'bg-red-100 text-red-700', rejected: 'bg-red-100 text-red-700',
  };
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${map[status] || 'bg-gray-100 text-gray-600'}`}>{status?.replace(/_/g,' ')}</span>;
}

export default function MyReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reservationAPI.getMy().then((r) => setReservations(r.data.data)).finally(() => setLoading(false));
  }, []);

  const handleCancel = async (id) => {
    if (!confirm('Cancel this reservation?')) return;
    try {
      await reservationAPI.cancel(id);
      setReservations((p) => p.map((r) => r._id === id ? { ...r, status: 'cancelled' } : r));
      toast.success('Reservation cancelled');
    } catch { toast.error('Failed to cancel'); }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <h1 className="text-3xl font-black text-gray-900">My Reservations</h1>
          <p className="text-gray-500 mt-1">{reservations.length} reservations</p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6 animate-pulse">
                <div className="h-5 bg-gray-200 rounded w-1/3 mb-3" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : reservations.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-5">
              <CalendarDays size={32} className="text-gray-300" />
            </div>
            <h3 className="text-lg font-black text-gray-700 mb-2">No reservations yet</h3>
            <p className="text-gray-500 mb-7">Book a table for a perfect dining experience</p>
            <Link to="/reservations" className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-7 py-3.5 rounded-xl transition-colors inline-flex items-center gap-2">
              Make a Reservation <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {reservations.map((r) => (
              <div key={r._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="font-black text-amber-600 text-sm">{r.reservationNumber}</p>
                    <p className="text-lg font-black text-gray-900 mt-0.5">
                      {new Date(r.reservationDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                    <p className="text-sm text-gray-500 mt-0.5">at {r.reservationTime}</p>
                  </div>
                  <Badge status={r.status} />
                </div>

                <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-4">
                  <span className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-lg font-semibold">
                    👥 {r.guestCount} guests
                  </span>
                  {r.table?.tableNumber && (
                    <span className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-lg font-semibold">
                      🪑 Table {r.table.tableNumber}
                    </span>
                  )}
                </div>

                {r.specialRequests && (
                  <p className="text-xs text-gray-500 bg-gray-50 rounded-xl px-3 py-2 mb-4">
                    💬 "{r.specialRequests}"
                  </p>
                )}

                {['pending', 'confirmed'].includes(r.status) && (
                  <div className="pt-4 border-t border-gray-50">
                    <button onClick={() => handleCancel(r._id)}
                      className="flex items-center gap-1.5 text-sm font-bold text-red-500 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors">
                      <X size={14} /> Cancel Reservation
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
