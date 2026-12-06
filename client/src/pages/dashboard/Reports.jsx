import { useEffect, useState } from 'react';
import { analyticsAPI } from '../../services/api';
import { formatCurrency } from '../../utils/helpers';
import { TrendingUp, TrendingDown, DollarSign, ShoppingBag } from 'lucide-react';

export default function Reports() {
  const [salesData, setSalesData]   = useState(null);
  const [orderData, setOrderData]   = useState(null);
  const [loading, setLoading]       = useState(false);
  const [params, setParams]         = useState({
    period: 'daily',
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });

  const generate = () => {
    setLoading(true);
    Promise.all([analyticsAPI.getSales(params), analyticsAPI.getOrders(params)])
      .then(([sRes, oRes]) => { setSalesData(sRes.data.data); setOrderData(oRes.data.data); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { generate(); }, []);

  const summaryCards = salesData ? [
    { label: 'Total Revenue',    value: formatCurrency(salesData.totalRevenue),    icon: <DollarSign size={22} />,  color: 'text-green-600', bg: 'bg-green-50',  border: 'border-green-100' },
    { label: 'Total Expenses',   value: formatCurrency(salesData.totalExpenses),   icon: <TrendingDown size={22} />, color: 'text-red-600',   bg: 'bg-red-50',    border: 'border-red-100' },
    { label: 'Estimated Profit', value: formatCurrency(salesData.estimatedProfit), icon: <TrendingUp size={22} />,  color: salesData.estimatedProfit >= 0 ? 'text-blue-600' : 'text-orange-600', bg: salesData.estimatedProfit >= 0 ? 'bg-blue-50' : 'bg-orange-50', border: salesData.estimatedProfit >= 0 ? 'border-blue-100' : 'border-orange-100' },
  ] : [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black text-gray-900">Financial Reports</h1>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Period</label>
            <select value={params.period} onChange={(e) => setParams((p) => ({ ...p, period: e.target.value }))}
              className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors">
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">From</label>
            <input type="date" value={params.startDate} onChange={(e) => setParams((p) => ({ ...p, startDate: e.target.value }))}
              className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">To</label>
            <input type="date" value={params.endDate} onChange={(e) => setParams((p) => ({ ...p, endDate: e.target.value }))}
              className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
          </div>
          <button onClick={generate} disabled={loading}
            className="bg-amber-600 hover:bg-amber-700 disabled:bg-gray-300 text-white text-sm font-bold px-5 py-2.5 rounded-xl transition-colors">
            {loading ? 'Generating...' : 'Generate Report'}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-10 h-10 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <>
          {/* Summary */}
          {salesData && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {summaryCards.map((s) => (
                <div key={s.label} className={`bg-white rounded-2xl border ${s.border} shadow-sm p-6`}>
                  <div className={`w-12 h-12 ${s.bg} rounded-xl flex items-center justify-center ${s.color} mb-4`}>
                    {s.icon}
                  </div>
                  <p className="text-sm font-semibold text-gray-500 mb-1">{s.label}</p>
                  <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
                </div>
              ))}
            </div>
          )}

          {/* Top selling items */}
          {orderData?.topItems?.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 bg-amber-50 rounded-xl flex items-center justify-center">
                  <ShoppingBag size={17} className="text-amber-600" />
                </div>
                <h3 className="text-base font-black text-gray-900">Top Selling Items</h3>
              </div>
              <div className="space-y-3">
                {orderData.topItems.map((item, i) => (
                  <div key={item._id} className="flex items-center gap-4">
                    <span className="w-7 h-7 bg-gray-100 rounded-lg flex items-center justify-center text-xs font-black text-gray-500 flex-shrink-0">
                      {i + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm font-bold text-gray-900 truncate">{item._id}</span>
                        <span className="text-xs text-gray-500 ml-2 flex-shrink-0">{item.count} sold</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2">
                        <div className="bg-amber-500 h-2 rounded-full transition-all"
                          style={{ width: `${(item.count / orderData.topItems[0].count) * 100}%` }} />
                      </div>
                    </div>
                    <span className="text-sm font-black text-green-600 flex-shrink-0 ml-2">{formatCurrency(item.revenue)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Orders by type */}
          {orderData?.byType?.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h3 className="text-base font-black text-gray-900 mb-5">Orders by Type</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {orderData.byType.map((type) => (
                  <div key={type._id} className="text-center p-5 bg-gray-50 rounded-2xl border border-gray-100">
                    <p className="text-xs text-gray-500 font-bold uppercase tracking-wider capitalize mb-2">{type._id?.replace('_', ' ')}</p>
                    <p className="text-3xl font-black text-gray-900">{type.count}</p>
                    <p className="text-xs font-bold text-green-600 mt-1">{formatCurrency(type.revenue)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Revenue table */}
          {salesData?.salesData?.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-50">
                <h3 className="text-base font-black text-gray-900">Revenue Breakdown</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      {['Period','Revenue','Transactions'].map((h) => (
                        <th key={h} className="px-5 py-3.5 text-left text-xs font-black text-gray-500 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {salesData.salesData.map((row, i) => (
                      <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-5 py-4 font-semibold text-gray-700">
                          {row._id.day
                            ? `${row._id.day}/${row._id.month}/${row._id.year}`
                            : row._id.week
                              ? `Week ${row._id.week}, ${row._id.year}`
                              : `${row._id.month}/${row._id.year}`
                          }
                        </td>
                        <td className="px-5 py-4 font-black text-green-600">{formatCurrency(row.revenue)}</td>
                        <td className="px-5 py-4 text-gray-600">{row.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
