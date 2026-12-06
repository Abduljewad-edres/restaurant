import { useEffect, useState } from 'react';
import { employeeAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, KeyRound, Pencil, X, Users } from 'lucide-react';

const ROLES = ['manager','cashier','waiter','chef','inventory_manager'];
const ROLE_STYLES = {
  admin:             'bg-purple-100 text-purple-700',
  manager:           'bg-blue-100 text-blue-700',
  cashier:           'bg-green-100 text-green-700',
  waiter:            'bg-amber-100 text-amber-700',
  chef:              'bg-orange-100 text-orange-700',
  inventory_manager: 'bg-cyan-100 text-cyan-700',
};

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [modal, setModal]         = useState(null);
  const [selected, setSelected]   = useState(null);
  const [form, setForm]           = useState({ name:'', email:'', password:'', phone:'', role:'waiter', isActive: true });
  const [pwForm, setPwForm]       = useState({ newPassword:'' });
  const [saving, setSaving]       = useState(false);

  useEffect(() => {
    employeeAPI.getAll().then((r) => setEmployees(r.data.data)).finally(() => setLoading(false));
  }, []);

  const openCreate = () => { setForm({ name:'', email:'', password:'', phone:'', role:'waiter', isActive:true }); setSelected(null); setModal('emp'); };
  const openEdit   = (e) => { setForm({ name:e.name, email:e.email, phone:e.phone||'', role:e.role, isActive:e.isActive }); setSelected(e); setModal('emp'); };
  const openPw     = (e) => { setSelected(e); setPwForm({ newPassword:'' }); setModal('pw'); };

  const saveEmployee = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (selected) {
        const { data } = await employeeAPI.update(selected._id, form);
        setEmployees((p) => p.map((emp) => emp._id === selected._id ? data.data : emp));
        toast.success('Employee updated');
      } else {
        const { data } = await employeeAPI.create(form);
        setEmployees((p) => [...p, data.data]);
        toast.success('Employee created');
      }
      setModal(null);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const resetPassword = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await employeeAPI.resetPassword(selected._id, pwForm);
      toast.success('Password reset');
      setModal(null);
    } catch { toast.error('Failed'); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Employees</h1>
          <p className="text-sm text-gray-500 mt-1">{employees.length} team members</p>
        </div>
        <button onClick={openCreate}
          className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl transition-colors shadow-sm">
          <Plus size={16} /> Add Employee
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6 animate-pulse">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-gray-200 rounded-full" />
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                  <div className="h-3 bg-gray-100 rounded w-1/2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : employees.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <Users size={40} className="text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500 font-semibold">No employees yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {employees.map((emp) => (
            <div key={emp._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-black text-lg">{emp.name?.[0]?.toUpperCase()}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-900 truncate">{emp.name}</h3>
                  <p className="text-sm text-gray-500 truncate">{emp.email}</p>
                  {emp.phone && <p className="text-xs text-gray-400">{emp.phone}</p>}
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-bold capitalize ${ROLE_STYLES[emp.role] || 'bg-gray-100 text-gray-600'}`}>
                      {emp.role?.replace('_', ' ')}
                    </span>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${emp.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {emp.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2 pt-4 border-t border-gray-50">
                <button onClick={() => openEdit(emp)}
                  className="flex-1 flex items-center justify-center gap-1.5 text-sm font-semibold text-gray-600 border border-gray-200 hover:bg-gray-50 py-2 rounded-xl transition-colors">
                  <Pencil size={13} /> Edit
                </button>
                <button onClick={() => openPw(emp)}
                  className="flex items-center justify-center gap-1.5 text-sm font-semibold text-gray-600 border border-gray-200 hover:bg-gray-50 px-3 py-2 rounded-xl transition-colors">
                  <KeyRound size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Employee modal */}
      {modal === 'emp' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setModal(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-lg font-black text-gray-900">{selected ? 'Edit Employee' : 'Add Employee'}</h2>
              <button onClick={() => setModal(null)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors"><X size={18} className="text-gray-500" /></button>
            </div>
            <form onSubmit={saveEmployee} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Full Name *</label>
                  <input value={form.name} required onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Email *</label>
                  <input type="email" value={form.email} required onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Phone</label>
                  <input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Role *</label>
                  <select value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors">
                    {ROLES.map((r) => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Status</label>
                  <select value={String(form.isActive)} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.value === 'true' }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors">
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </div>
                {!selected && (
                  <div className="col-span-2">
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Password *</label>
                    <input type="password" value={form.password} required minLength={6}
                      onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                  </div>
                )}
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setModal(null)} className="px-5 py-2.5 text-sm font-semibold border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">Cancel</button>
                <button type="submit" disabled={saving} className="px-5 py-2.5 text-sm font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-xl transition-colors disabled:opacity-60">{saving ? 'Saving...' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Password modal */}
      {modal === 'pw' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setModal(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <div>
                <h2 className="text-lg font-black text-gray-900">Reset Password</h2>
                <p className="text-sm text-gray-500 mt-0.5">{selected?.name}</p>
              </div>
              <button onClick={() => setModal(null)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors"><X size={18} className="text-gray-500" /></button>
            </div>
            <form onSubmit={resetPassword} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">New Password *</label>
                <input type="password" value={pwForm.newPassword} required minLength={6}
                  onChange={(e) => setPwForm({ newPassword: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setModal(null)} className="px-5 py-2.5 text-sm font-semibold border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">Cancel</button>
                <button type="submit" disabled={saving} className="px-5 py-2.5 text-sm font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-xl transition-colors disabled:opacity-60">{saving ? 'Resetting...' : 'Reset'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
