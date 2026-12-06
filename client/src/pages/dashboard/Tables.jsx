import { useEffect, useState } from 'react';
import { tableAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, X } from 'lucide-react';

const STATUS_STYLES = {
  available:   { dot: 'bg-green-500',  badge: 'bg-green-50 text-green-700 border-green-200',  card: 'border-green-200 bg-green-50/30' },
  occupied:    { dot: 'bg-red-500',    badge: 'bg-red-50 text-red-700 border-red-200',          card: 'border-red-200 bg-red-50/30' },
  reserved:    { dot: 'bg-blue-500',   badge: 'bg-blue-50 text-blue-700 border-blue-200',       card: 'border-blue-200 bg-blue-50/30' },
  cleaning:    { dot: 'bg-purple-500', badge: 'bg-purple-50 text-purple-700 border-purple-200', card: 'border-purple-200 bg-purple-50/30' },
  unavailable: { dot: 'bg-gray-400',   badge: 'bg-gray-50 text-gray-600 border-gray-200',       card: 'border-gray-200 bg-gray-50/30' },
};

export default function Tables() {
  const [tables, setTables]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal]     = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm]       = useState({ tableNumber: '', capacity: 4, location: '', notes: '' });
  const [saving, setSaving]   = useState(false);

  useEffect(() => {
    tableAPI.getAll().then((r) => setTables(r.data.data)).finally(() => setLoading(false));
  }, []);

  const openCreate = () => { setForm({ tableNumber: '', capacity: 4, location: '', price: 0, notes: '' }); setSelected(null); setModal('form'); };
  const openEdit   = (t)  => { setSelected(t); setForm({ tableNumber: t.tableNumber, capacity: t.capacity, location: t.location, price: t.price || 0, notes: t.notes }); setModal('form'); };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (selected) {
        const { data } = await tableAPI.update(selected._id, form);
        setTables((p) => p.map((t) => t._id === selected._id ? data.data : t));
        toast.success('Table updated');
      } else {
        const { data } = await tableAPI.create(form);
        setTables((p) => [...p, data.data]);
        toast.success('Table created');
      }
      setModal(null);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this table?')) return;
    try { await tableAPI.delete(id); setTables((p) => p.filter((t) => t._id !== id)); toast.success('Deleted'); }
    catch { toast.error('Failed'); }
  };

  const changeStatus = async (id, status) => {
    try {
      const { data } = await tableAPI.updateStatus(id, status);
      setTables((p) => p.map((t) => t._id === id ? data.data : t));
    } catch { toast.error('Failed'); }
  };

  const summary = Object.keys(STATUS_STYLES).map((s) => ({
    status: s,
    count: tables.filter((t) => t.status === s).length,
    ...STATUS_STYLES[s],
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Tables</h1>
          <p className="text-sm text-gray-500 mt-1">{tables.length} tables total</p>
        </div>
        <button onClick={openCreate}
          className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl transition-colors shadow-sm">
          <Plus size={16} /> Add Table
        </button>
      </div>

      {/* Status summary */}
      <div className="flex gap-3 flex-wrap">
        {summary.map((s) => (
          <div key={s.status} className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm font-bold ${s.badge}`}>
            <div className={`w-2 h-2 rounded-full ${s.dot}`} />
            <span className="capitalize">{s.status}</span>
            <span className="font-black">{s.count}</span>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-4 h-36 animate-pulse">
              <div className="h-5 bg-gray-200 rounded w-1/2 mb-2" />
              <div className="h-3 bg-gray-100 rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {tables.map((table) => {
            const style = STATUS_STYLES[table.status] || STATUS_STYLES.unavailable;
            return (
              <div key={table._id} className={`rounded-2xl border-2 p-4 ${style.card} hover:shadow-md transition-shadow`}>
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="text-xl font-black text-gray-900">{table.tableNumber}</p>
                    <p className="text-xs text-gray-500 font-semibold">{table.capacity} seats</p>
                    {table.location && <p className="text-xs text-gray-400">{table.location}</p>}
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(table)} className="p-1 hover:bg-white/60 rounded-lg transition-colors">
                      <Pencil size={12} className="text-gray-500" />
                    </button>
                    <button onClick={() => handleDelete(table._id)} className="p-1 hover:bg-white/60 rounded-lg transition-colors">
                      <Trash2 size={12} className="text-red-500" />
                    </button>
                  </div>
                </div>
                <span className={`inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full border ${style.badge}`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                  {table.status}
                </span>
                <select value={table.status} onChange={(e) => changeStatus(table._id, e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full text-xs border border-gray-200 rounded-lg px-2 py-1.5 mt-2 bg-white focus:outline-none focus:border-amber-400">
                  {Object.keys(STATUS_STYLES).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
      )}

      {/* Form Modal */}
      {modal === 'form' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setModal(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-lg font-black text-gray-900">{selected ? 'Edit Table' : 'Add Table'}</h2>
              <button onClick={() => setModal(null)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                <X size={18} className="text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Table Number *</label>
                  <input value={form.tableNumber} required placeholder="T-01"
                    onChange={(e) => setForm((f) => ({ ...f, tableNumber: e.target.value }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Capacity *</label>
                  <input type="number" value={form.capacity} min={1} required
                    onChange={(e) => setForm((f) => ({ ...f, capacity: Number(e.target.value) }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Location</label>
                <input value={form.location} placeholder="Indoor, Outdoor, VIP..."
                  onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">
                  Reservation Fee (ETB)
                  <span className="text-gray-400 font-normal ml-1">— charged when customer books this table</span>
                </label>
                <input type="number" step="0.01" min={0} value={form.price || 0}
                  placeholder="0 = free"
                  onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) }))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
              </div>              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setModal(null)}
                  className="px-5 py-2.5 text-sm font-semibold border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  className="px-5 py-2.5 text-sm font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-xl transition-colors disabled:opacity-60">
                  {saving ? 'Saving...' : 'Save Table'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
