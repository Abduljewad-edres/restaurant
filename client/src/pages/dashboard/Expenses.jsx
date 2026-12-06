import { useEffect, useState } from 'react';
import { expenseAPI } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { Plus, Trash2, X } from 'lucide-react';

const CATEGORIES = ['ingredients','electricity','water','rent','salary','transport','equipment','maintenance','other'];

export default function Expenses() {
  const [expenses, setExpenses]       = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [loading, setLoading]         = useState(true);
  const [modal, setModal]             = useState(false);
  const [saving, setSaving]           = useState(false);
  const [filters, setFilters]         = useState({ category: '', startDate: '', endDate: '' });
  const [form, setForm]               = useState({
    category: 'ingredients', description: '', amount: '',
    date: new Date().toISOString().split('T')[0], paymentMethod: 'cash', notes: '',
  });

  const load = () => {
    const params = {};
    if (filters.category)  params.category  = filters.category;
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate)   params.endDate   = filters.endDate;
    expenseAPI.getAll(params)
      .then((r) => { setExpenses(r.data.data); setTotalAmount(r.data.totalAmount); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filters]);

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const { data } = await expenseAPI.create(form);
      setExpenses((p) => [data.data, ...p]);
      setModal(false); toast.success('Expense recorded');
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this expense?')) return;
    try { await expenseAPI.delete(id); setExpenses((p) => p.filter((e) => e._id !== id)); toast.success('Deleted'); load(); }
    catch { toast.error('Failed'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Expenses</h1>
          <p className="text-sm text-gray-500 mt-1">{expenses.length} records</p>
        </div>
        <button onClick={() => setModal(true)}
          className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl transition-colors shadow-sm">
          <Plus size={16} /> Add Expense
        </button>
      </div>

      {/* Total banner */}
      <div className="bg-gradient-to-r from-red-500 to-red-600 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full translate-x-1/2 -translate-y-1/2 pointer-events-none" />
        <p className="text-xs font-black uppercase tracking-widest text-red-100 mb-2">Total Expenses</p>
        <p className="text-4xl font-black">{formatCurrency(totalAmount)}</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Category</label>
            <select value={filters.category} onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
              className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors">
              <option value="">All Categories</option>
              {CATEGORIES.map((c) => <option key={c} value={c} className="capitalize">{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">From</label>
            <input type="date" value={filters.startDate} onChange={(e) => setFilters((f) => ({ ...f, startDate: e.target.value }))}
              className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">To</label>
            <input type="date" value={filters.endDate} onChange={(e) => setFilters((f) => ({ ...f, endDate: e.target.value }))}
              className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
          </div>
          <button onClick={() => setFilters({ category: '', startDate: '', endDate: '' })}
            className="text-sm font-semibold text-gray-500 hover:text-gray-700 border border-gray-200 hover:bg-gray-50 px-4 py-2.5 rounded-xl transition-colors">
            Clear Filters
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center"><div className="w-8 h-8 border-2 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto" /></div>
        ) : expenses.length === 0 ? (
          <div className="p-12 text-center"><p className="text-gray-500 font-semibold">No expenses found</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Category','Description','Amount','Date','Method','Recorded By',''].map((h) => (
                    <th key={h} className="px-5 py-3.5 text-left text-xs font-black text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {expenses.map((exp) => (
                  <tr key={exp._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <span className="text-xs bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full font-bold capitalize">{exp.category}</span>
                    </td>
                    <td className="px-5 py-4 text-gray-700 font-medium">{exp.description}</td>
                    <td className="px-5 py-4 font-black text-red-600 whitespace-nowrap">{formatCurrency(exp.amount)}</td>
                    <td className="px-5 py-4 text-gray-500 whitespace-nowrap">{formatDate(exp.date)}</td>
                    <td className="px-5 py-4 text-gray-600 capitalize whitespace-nowrap">{exp.paymentMethod?.replace('_', ' ')}</td>
                    <td className="px-5 py-4 text-gray-600">{exp.recordedBy?.name || '—'}</td>
                    <td className="px-5 py-4">
                      <button onClick={() => handleDelete(exp._id)} className="p-2 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 size={14} className="text-red-500" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-lg font-black text-gray-900">Record Expense</h2>
              <button onClick={() => setModal(false)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors"><X size={18} className="text-gray-500" /></button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Category *</label>
                  <select value={form.category} required onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors">
                    {CATEGORIES.map((c) => <option key={c} value={c} className="capitalize">{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Amount (ETB) *</label>
                  <input type="number" step="0.01" min={0} value={form.amount} required
                    onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Description *</label>
                <input value={form.description} required onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Date *</label>
                  <input type="date" value={form.date} required onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Payment Method</label>
                  <select value={form.paymentMethod} onChange={(e) => setForm((f) => ({ ...f, paymentMethod: e.target.value }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors">
                    {['cash','bank_transfer','mobile_money','other'].map((m) => <option key={m} value={m}>{m.replace('_',' ').toUpperCase()}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setModal(false)} className="px-5 py-2.5 text-sm font-semibold border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">Cancel</button>
                <button type="submit" disabled={saving} className="px-5 py-2.5 text-sm font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-xl transition-colors disabled:opacity-60">{saving ? 'Saving...' : 'Save Expense'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
