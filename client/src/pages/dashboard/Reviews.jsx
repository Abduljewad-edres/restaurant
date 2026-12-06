import { useEffect, useState } from 'react';
import { reviewAPI } from '../../services/api';
import { formatDate } from '../../utils/helpers';
import { Star, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Reviews() {
  const [reviews, setReviews]   = useState([]);
  const [avgRating, setAvg]     = useState(0);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    reviewAPI.getAll().then((r) => { setReviews(r.data.data); setAvg(r.data.averageRating); }).finally(() => setLoading(false));
  }, []);

  const moderate = async (id, payload) => {
    try {
      await reviewAPI.moderate(id, payload);
      setReviews((p) => p.map((r) => r._id === id ? { ...r, ...payload } : r));
      toast.success('Review updated');
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black text-gray-900">Customer Reviews</h1>

      {/* Rating summary */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
          <div className="text-center sm:border-r sm:border-gray-100 sm:pr-8">
            <p className="text-6xl font-black text-amber-600">{avgRating}</p>
            <div className="flex justify-center gap-0.5 my-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={16} className={i < Math.round(avgRating) ? 'fill-amber-400 text-amber-400' : 'text-gray-200 fill-gray-200'} />
              ))}
            </div>
            <p className="text-sm text-gray-500 font-semibold">{reviews.length} reviews</p>
          </div>
          <div className="flex-1 w-full">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = reviews.filter((r) => r.rating === star).length;
              const pct = reviews.length ? Math.round((count / reviews.length) * 100) : 0;
              return (
                <div key={star} className="flex items-center gap-3 mb-2">
                  <div className="flex items-center gap-1 w-12 flex-shrink-0">
                    <span className="text-xs font-bold text-gray-600">{star}</span>
                    <Star size={11} className="fill-amber-400 text-amber-400" />
                  </div>
                  <div className="flex-1 h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-400 rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-xs text-gray-400 w-8 text-right font-semibold">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-8 h-8 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" /></div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <Star size={40} className="text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500 font-semibold">No reviews yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => (
            <div key={r._id}
              className={`bg-white rounded-2xl border shadow-sm p-6 transition-all ${r.isHidden ? 'opacity-60 border-gray-200' : 'border-gray-100'}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-sm font-black">{r.customerName?.[0]?.toUpperCase()}</span>
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-sm">{r.customerName}</p>
                    <p className="text-xs text-gray-400">{formatDate(r.createdAt)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} className={i < r.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-200 fill-gray-200'} />
                  ))}
                </div>
              </div>

              {r.comment && (
                <p className="text-sm text-gray-600 leading-relaxed mb-4 pl-13">{r.comment}</p>
              )}

              <div className="flex items-center gap-3 pt-3 border-t border-gray-50">
                {r.isHidden ? (
                  <button onClick={() => moderate(r._id, { isHidden: false })}
                    className="flex items-center gap-1.5 text-xs font-bold text-green-600 hover:text-green-700 bg-green-50 hover:bg-green-100 px-3 py-1.5 rounded-lg transition-colors">
                    <Eye size={12} /> Show Review
                  </button>
                ) : (
                  <button onClick={() => moderate(r._id, { isHidden: true })}
                    className="flex items-center gap-1.5 text-xs font-bold text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors">
                    <EyeOff size={12} /> Hide Review
                  </button>
                )}
                {r.isHidden && <span className="text-xs text-gray-400 italic">Hidden from public</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
