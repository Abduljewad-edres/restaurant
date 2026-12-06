import { useEffect, useState } from 'react';
import { inventoryAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, AlertTriangle, ArrowUp, ArrowDown, X, Package } from 'lucide-react';

export default function Inventory() {
  const [ingredients, setIngredients] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [activeTab, setActiveTab] = useState('ingredients');
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({});
  const [txForm, setTxForm] = useState({ type: 'purchase', quantity: '', notes: '' });
  const [saving, setSaving] = useState(false);
  const [showLow, setShowLow] = useState(false);

  const load = () => {
    inventoryAPI.getIngredients().then((r) => setIngredients(r.data.data));
    inventoryAPI.getTransactions().then((r) => setTransactions(r.data.data));
  };

  useEffect(() => { load(); }, []);

  const displayed = showLow
    ? ingredients.filter((i) => i.currentQuantity <= i.minimumLevel)
    : ingredients;

  const lowCount = ingredients.filter((i) => i.currentQuantity <= i.minimumLevel).length;

  const openCreate = () => {
    setForm({ name: '', category: '', unit: 'kg', currentQuantity: 0, minimumLevel: 10, purchasePrice: 0, supplier: '' });
    setSelected(null); setModal('ingredient');
  };
  const openEdit = (ing) => { setForm({ ...ing }); setSelected(ing); setModal('ingredient'); };
  const openTx   = (ing) => { setSelected(ing); setTxForm({ type: 'purchase', quantity: '', notes: '' }); setModal('transaction'); };

  const saveIngredient = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (selected) {
        const { data } = await inventoryAPI.updateIngredient(selected._id, form);
        setIngredients((p) => p.map((i) => i._id === selected._id ? data.data : i));
      } else {
        const { data } = await inventoryAPI.createIngredient(form);
        setIngredients((p) => [...p, data.data]);
      }
      setModal(null); toast.success('Saved');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const saveTx = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const { data } = await inventoryAPI.recordTransaction({ ingredientId: selected._id, ...txForm });
      const newQty = data.data.quantityAfter;
      setIngredients((p) => p.map((i) => i._id === selected._id ? { ...i, currentQuantity: newQty } : i));
      setTransactions((p) => [data.data, ...p]);
      setModal(null); toast.success('Transaction recorded');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Inventory</h1>
          <p className="text-sm text-gray-500 mt-1">{ingredients.length} ingredients tracked</p>
        </div>
        {activeTab === 'ingredients' && (
          <button onClick={openCreate}
            className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl transition-colors shadow-sm">
            <Plus size={16} /> Add Ingredient
          </button>
        )}
      </div>

      {/* Low stock alert */}
      {lowCount > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <AlertTriangle size={20} className="text-red-600" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-red-800 text-sm">Low Stock Alert</p>
            <p className="text-red-600 text-sm">{lowCount} ingredient(s) below minimum level</p>
          </div>
          <button onClick={() => setShowLow(!showLow)}
            className="text-xs font-bold text-red-600 hover:text-red-700 bg-red-100 hover:bg-red-200 px-4 py-2 rounded-xl transition-colors flex-shrink-0">
            {showLow ? 'Show All' : 'Show Low Only'}
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200">
        {['ingredients', 'transactions'].map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-5 py-2.5 text-sm font-bold capitalize border-b-2 transition-colors ${
              activeTab === tab ? 'border-amber-600 text-amber-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}>
            {tab}
          </button>
        ))}
      </div>

      {/* Ingredients table */}
      {activeTab === 'ingredients' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Ingredient','Category','Stock','Min Level','Unit','Status','Actions'].map((h) => (
                    <th key={h} className="px-5 py-3.5 text-left text-xs font-black text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {displayed.length === 0 ? (
                  <tr><td colSpan={7} className="px-5 py-10 text-center text-gray-400">No ingredients found</td></tr>
                ) : displayed.map((ing) => {
                  const isLow = ing.currentQuantity <= ing.minimumLevel;
                  return (
                    <tr key={ing._id} className={`hover:bg-gray-50/50 transition-colors ${isLow ? 'bg-red-50/20' : ''}`}>
                      <td className="px-5 py-4 font-bold text-gray-900">{ing.name}</td>
                      <td className="px-5 py-4 text-gray-600">{ing.category || '—'}</td>
                      <td className="px-5 py-4">
                        <span className={`font-black text-lg ${isLow ? 'text-red-600' : 'text-gray-900'}`}>
                          {ing.currentQuantity}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-gray-500">{ing.minimumLevel}</td>
                      <td className="px-5 py-4 text-gray-600">{ing.unit}</td>
                      <td className="px-5 py-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${isLow ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                          {isLow ? '⚠ Low' : '✓ OK'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button onClick={() => openTx(ing)}
                            className="text-xs font-bold text-amber-600 hover:text-amber-700 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-lg transition-colors">
                            Record
                          </button>
                          <button onClick={() => openEdit(ing)}
                            className="text-xs font-bold text-gray-500 hover:text-gray-700 bg-gray-50 hover:bg-gray-100 px-3 py-1.5 rounded-lg transition-colors">
                            Edit
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Transactions table */}
      {activeTab === 'transactions' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Ingredient','Type','Qty Change','Before','After','Recorded By','Date'].map((h) => (
                    <th key={h} className="px-5 py-3.5 text-left text-xs font-black text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {transactions.length === 0 ? (
                  <tr><td colSpan={7} className="px-5 py-10 text-center text-gray-400">No transactions yet</td></tr>
                ) : transactions.map((tx) => (
                  <tr key={tx._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-4 font-bold text-gray-900">{tx.ingredient?.name}</td>
                    <td className="px-5 py-4">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-bold capitalize ${
                        tx.type === 'purchase' ? 'bg-green-100 text-green-700' :
                        tx.type === 'consumption' ? 'bg-blue-100 text-blue-700' :
                        'bg-red-100 text-red-700'
                      }`}>{tx.type}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`flex items-center gap-1 font-bold ${tx.quantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {tx.quantity > 0 ? <ArrowUp size={13} /> : <ArrowDown size={13} />}
                        {Math.abs(tx.quantity)} {tx.ingredient?.unit}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-gray-600">{tx.quantityBefore}</td>
                    <td className="px-5 py-4 text-gray-600">{tx.quantityAfter}</td>
                    <td className="px-5 py-4 text-gray-600">{tx.recordedBy?.name || '—'}</td>
                    <td className="px-5 py-4 text-gray-400 text-xs whitespace-nowrap">{new Date(tx.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Ingredient modal */}
      {modal === 'ingredient' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setModal(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-lg font-black text-gray-900">{selected ? 'Edit Ingredient' : 'Add Ingredient'}</h2>
              <button onClick={() => setModal(null)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors"><X size={18} className="text-gray-500" /></button>
            </div>
            <form onSubmit={saveIngredient} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Name *</label>
                  <input value={form.name || ''} required onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Category</label>
                  <input value={form.category || ''} placeholder="e.g. Spices"
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Unit *</label>
                  <select value={form.unit || 'kg'} onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors">
                    {['kg','g','L','ml','pcs','pack','box','bag'].map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
                {[['currentQuantity','Current Qty'],['minimumLevel','Min Level'],['purchasePrice','Price (ETB)']].map(([key, label]) => (
                  <div key={key}>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">{label}</label>
                    <input type="number" step="0.01" min={0} value={form[key] ?? 0}
                      onChange={(e) => setForm((f) => ({ ...f, [key]: Number(e.target.value) }))}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                  </div>
                ))}
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setModal(null)} className="px-5 py-2.5 text-sm font-semibold border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">Cancel</button>
                <button type="submit" disabled={saving} className="px-5 py-2.5 text-sm font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-xl transition-colors disabled:opacity-60">{saving ? 'Saving...' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Transaction modal */}
      {modal === 'transaction' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setModal(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <div>
                <h2 className="text-lg font-black text-gray-900">Record Transaction</h2>
                <p className="text-sm text-gray-500 mt-0.5">{selected?.name} — Current: {selected?.currentQuantity} {selected?.unit}</p>
              </div>
              <button onClick={() => setModal(null)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors"><X size={18} className="text-gray-500" /></button>
            </div>
            <form onSubmit={saveTx} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {['purchase','consumption','waste','adjustment'].map((t) => (
                    <label key={t}
                      className={`cursor-pointer border-2 rounded-xl px-3 py-2.5 text-center text-sm font-bold transition-all capitalize ${
                        txForm.type === t ? 'border-amber-500 bg-amber-50 text-amber-700' : 'border-gray-200 hover:border-gray-300 text-gray-600'
                      }`}>
                      <input type="radio" name="txType" value={t} checked={txForm.type === t}
                        onChange={(e) => setTxForm((f) => ({ ...f, type: e.target.value }))} className="sr-only" />
                      {t}
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Quantity ({selected?.unit}) *</label>
                <input type="number" step="0.01" min={0.01} value={txForm.quantity} required
                  onChange={(e) => setTxForm((f) => ({ ...f, quantity: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Notes</label>
                <input value={txForm.notes} onChange={(e) => setTxForm((f) => ({ ...f, notes: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setModal(null)} className="px-5 py-2.5 text-sm font-semibold border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">Cancel</button>
                <button type="submit" disabled={saving} className="px-5 py-2.5 text-sm font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-xl transition-colors disabled:opacity-60">{saving ? 'Recording...' : 'Record'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
