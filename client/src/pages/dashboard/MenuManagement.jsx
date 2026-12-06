import { useEffect, useState, useRef } from 'react';
import { menuAPI } from '../../services/api';
import { formatCurrency } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, X, Tag, UtensilsCrossed, ImagePlus, Image } from 'lucide-react';

// ─── Image Gallery Preview Component ─────────────────────────
function ImagePreviewGrid({ mainFile, galleryFiles, existingMain, existingGallery, onRemoveExisting }) {
  const allPreviews = [];

  // 1. Existing main image
  if (existingMain) {
    allPreviews.push({ src: existingMain, label: 'Main', existing: true, key: existingMain });
  }
  // 2. New main file preview
  if (mainFile) {
    allPreviews.push({ src: URL.createObjectURL(mainFile), label: 'Main (new)', existing: false, key: 'mainFile' });
  }
  // 3. Existing gallery images
  existingGallery?.forEach((src) => {
    allPreviews.push({ src, label: 'Gallery', existing: true, key: src });
  });
  // 4. New gallery file previews
  galleryFiles?.forEach((f, i) => {
    allPreviews.push({ src: URL.createObjectURL(f), label: 'Gallery (new)', existing: false, key: `gf-${i}` });
  });

  if (allPreviews.length === 0) return null;

  return (
    <div className="mt-3">
      <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
        Image Preview ({allPreviews.length})
      </p>
      <div className="flex gap-3 flex-wrap">
        {allPreviews.map((p) => (
          <div key={p.key} className="relative group">
            <div className="w-20 h-20 rounded-xl overflow-hidden border-2 border-gray-200 bg-gray-100">
              <img src={p.src} alt={p.label} className="w-full h-full object-cover" />
            </div>
            <span className="absolute -bottom-1 left-0 right-0 text-center text-[9px] font-bold text-gray-500 bg-white/90 py-0.5 rounded-b-lg">
              {p.label}
            </span>
            {/* Remove existing gallery image */}
            {p.existing && p.label === 'Gallery' && onRemoveExisting && (
              <button type="button"
                onClick={() => onRemoveExisting(p.src)}
                className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
                <X size={10} />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MenuManagement() {
  const [categories, setCategories] = useState([]);
  const [items, setItems]           = useState([]);
  const [activeTab, setActiveTab]   = useState('items');
  const [catFilter, setCatFilter]   = useState('');
  const [modal, setModal]           = useState(null);
  const [selected, setSelected]     = useState(null);
  const [form, setForm]             = useState({});
  const [mainImageFile, setMainImageFile]       = useState(null);
  const [galleryImageFiles, setGalleryImageFiles] = useState([]);
  const [removedImages, setRemovedImages]       = useState([]);
  const [saving, setSaving]         = useState(false);
  const mainInputRef    = useRef(null);
  const galleryInputRef = useRef(null);

  useEffect(() => {
    menuAPI.getCategories({ all: 'true' }).then((r) => setCategories(r.data.data));
    menuAPI.getItems({ limit: 200 }).then((r) => setItems(r.data.data));
  }, []);

  const filteredItems = catFilter ? items.filter((i) => i.category?._id === catFilter) : items;

  /* ── Close and reset modal ── */
  const closeModal = () => {
    setModal(null);
    setSelected(null);
    setMainImageFile(null);
    setGalleryImageFiles([]);
    setRemovedImages([]);
  };

  /* ── Categories ── */
  const openCatCreate = () => { setForm({ name: '', description: '' }); setSelected(null); setModal('category'); };
  const openCatEdit   = (c) => { setForm({ name: c.name, description: c.description }); setSelected(c); setModal('category'); };

  const saveCategory = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (selected) {
        const { data } = await menuAPI.updateCategory(selected._id, form);
        setCategories((p) => p.map((c) => c._id === selected._id ? data.data : c));
      } else {
        const { data } = await menuAPI.createCategory(form);
        setCategories((p) => [...p, data.data]);
      }
      closeModal(); toast.success('Category saved');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const deleteCategory = async (id) => {
    if (!confirm('Delete this category?')) return;
    try {
      await menuAPI.deleteCategory(id);
      setCategories((p) => p.filter((c) => c._id !== id));
      toast.success('Deleted');
    } catch (err) { toast.error(err.response?.data?.message || 'Cannot delete'); }
  };

  /* ── Items ── */
  const openItemCreate = () => {
    setForm({
      name: '', description: '', category: categories[0]?._id || '',
      price: '', preparationTime: 15,
      isAvailable: true, isPopular: false, isFeatured: false,
    });
    setMainImageFile(null);
    setGalleryImageFiles([]);
    setRemovedImages([]);
    setSelected(null);
    setModal('item');
  };

  const openItemEdit = (item) => {
    setForm({
      name: item.name,
      description: item.description,
      category: item.category?._id,
      price: item.price,
      preparationTime: item.preparationTime,
      isAvailable: item.isAvailable,
      isPopular: item.isPopular,
      isFeatured: item.isFeatured,
    });
    setMainImageFile(null);
    setGalleryImageFiles([]);
    setRemovedImages([]);
    setSelected(item);
    setModal('item');
  };

  const handleGallerySelect = (e) => {
    const files = Array.from(e.target.files);
    const existing = selected?.images?.length || 0;
    const current  = galleryImageFiles.length;
    const remaining = 5 - existing + removedImages.length - current;
    if (files.length > remaining) {
      toast.error(`You can add at most ${remaining} more gallery image(s)`);
      return;
    }
    setGalleryImageFiles((prev) => [...prev, ...files]);
  };

  const removeGalleryFile = (index) => {
    setGalleryImageFiles((p) => p.filter((_, i) => i !== index));
  };

  const removeExistingImage = (src) => {
    setRemovedImages((p) => [...p, src]);
  };

  const saveItem = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Build FormData — NEVER put image in body fields
      const fd = new FormData();

      // Text/boolean fields only
      fd.append('name',            form.name);
      fd.append('description',     form.description || '');
      fd.append('category',        form.category);
      fd.append('price',           form.price);
      fd.append('preparationTime', form.preparationTime || 15);
      fd.append('isAvailable',     String(form.isAvailable));
      fd.append('isPopular',       String(form.isPopular));
      fd.append('isFeatured',      String(form.isFeatured));

      // Main image file (field name: mainImage)
      if (mainImageFile) {
        fd.append('mainImage', mainImageFile);
      }

      // Gallery image files (field name: galleryImages)
      galleryImageFiles.forEach((file) => {
        fd.append('galleryImages', file);
      });

      // Images to remove
      if (removedImages.length > 0) {
        fd.append('removeImages', JSON.stringify(removedImages));
      }

      if (selected) {
        const { data } = await menuAPI.updateItem(selected._id, fd);
        setItems((p) => p.map((i) => i._id === selected._id ? data.data : i));
        toast.success('Item updated');
      } else {
        const { data } = await menuAPI.createItem(fd);
        setItems((p) => [...p, data.data]);
        toast.success('Item created');
      }
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save item');
    } finally { setSaving(false); }
  };

  const deleteItem = async (id) => {
    if (!confirm('Delete this menu item?')) return;
    try {
      await menuAPI.deleteItem(id);
      setItems((p) => p.filter((i) => i._id !== id));
      toast.success('Deleted');
    } catch { toast.error('Failed to delete'); }
  };

  // Currently visible existing gallery (minus removed)
  const visibleExistingGallery = selected?.images?.filter((src) => !removedImages.includes(src)) || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Menu Management</h1>
          <p className="text-sm text-gray-500 mt-1">{items.length} items · {categories.length} categories</p>
        </div>
        <button onClick={activeTab === 'categories' ? openCatCreate : openItemCreate}
          className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl transition-colors shadow-sm">
          <Plus size={16} /> {activeTab === 'categories' ? 'Add Category' : 'Add Item'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200">
        {['items', 'categories'].map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-5 py-2.5 text-sm font-bold capitalize border-b-2 transition-colors ${
              activeTab === tab ? 'border-amber-600 text-amber-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}>
            {tab} ({tab === 'items' ? items.length : categories.length})
          </button>
        ))}
      </div>

      {/* ── Categories tab ── */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <div key={cat._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center">
                    <Tag size={14} className="text-amber-600" />
                  </div>
                  <h3 className="font-bold text-gray-900">{cat.name}</h3>
                </div>
                {cat.description && <p className="text-xs text-gray-500 ml-10">{cat.description}</p>}
                <span className={`ml-10 mt-1.5 inline-block text-xs px-2 py-0.5 rounded-full font-bold ${cat.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {cat.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="flex gap-1 flex-shrink-0">
                <button onClick={() => openCatEdit(cat)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors"><Pencil size={14} className="text-gray-500" /></button>
                <button onClick={() => deleteCategory(cat._id)} className="p-2 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={14} className="text-red-500" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Items tab ── */}
      {activeTab === 'items' && (
        <>
          {/* Category filter chips */}
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => setCatFilter('')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${!catFilter ? 'bg-amber-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              All
            </button>
            {categories.map((c) => (
              <button key={c._id} onClick={() => setCatFilter(c._id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${catFilter === c._id ? 'bg-amber-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                {c.name}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['Item', 'Category', 'Price', 'Photos', 'Available', 'Popular', 'Actions'].map((h) => (
                      <th key={h} className="px-5 py-3.5 text-left text-xs font-black text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredItems.length === 0 ? (
                    <tr><td colSpan={7} className="px-5 py-10 text-center text-gray-400">No items found</td></tr>
                  ) : filteredItems.map((item) => (
                    <tr key={item._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0 relative">
                            {item.image
                              ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                              : <div className="w-full h-full flex items-center justify-center"><UtensilsCrossed size={16} className="text-gray-300" /></div>
                            }
                          </div>
                          <div>
                            <p className="font-bold text-gray-900">{item.name}</p>
                            {item.description && <p className="text-xs text-gray-400 truncate max-w-[180px]">{item.description}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-gray-600">{item.category?.name}</td>
                      <td className="px-5 py-4 font-bold text-gray-900 whitespace-nowrap">{formatCurrency(item.price)}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1">
                          <Image size={13} className="text-gray-400" />
                          <span className="text-xs font-bold text-gray-600">
                            {(item.image ? 1 : 0) + (item.images?.length || 0)}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${item.isAvailable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {item.isAvailable ? 'Yes' : 'No'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${item.isPopular ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-500'}`}>
                          {item.isPopular ? '⭐ Yes' : 'No'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex gap-2">
                          <button onClick={() => openItemEdit(item)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors"><Pencil size={14} className="text-gray-500" /></button>
                          <button onClick={() => deleteItem(item._id)} className="p-2 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={14} className="text-red-500" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ══════════ Category Modal ══════════ */}
      {modal === 'category' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={closeModal} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-lg font-black text-gray-900">{selected ? 'Edit Category' : 'Add Category'}</h2>
              <button onClick={closeModal} className="p-2 hover:bg-gray-100 rounded-xl transition-colors"><X size={18} className="text-gray-500" /></button>
            </div>
            <form onSubmit={saveCategory} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Name *</label>
                <input value={form.name || ''} required onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Description</label>
                <textarea value={form.description || ''} rows={3} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors resize-none" />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={closeModal} className="px-5 py-2.5 text-sm font-semibold border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">Cancel</button>
                <button type="submit" disabled={saving} className="px-5 py-2.5 text-sm font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-xl transition-colors disabled:opacity-60">{saving ? 'Saving...' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══════════ Item Modal ══════════ */}
      {modal === 'item' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={closeModal} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-100 flex-shrink-0">
              <h2 className="text-lg font-black text-gray-900">{selected ? 'Edit Menu Item' : 'Add Menu Item'}</h2>
              <button onClick={closeModal} className="p-2 hover:bg-gray-100 rounded-xl transition-colors"><X size={18} className="text-gray-500" /></button>
            </div>

            <form onSubmit={saveItem} className="overflow-y-auto flex-1 p-6 space-y-5">
              {/* Basic info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Item Name *</label>
                  <input value={form.name || ''} required onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Category *</label>
                  <select value={form.category || ''} required onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors">
                    {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Price (ETB) *</label>
                  <input type="number" step="0.01" min={0} value={form.price || ''} required
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Prep Time (min)</label>
                  <input type="number" min={0} value={form.preparationTime || 15}
                    onChange={(e) => setForm((f) => ({ ...f, preparationTime: e.target.value }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Description</label>
                <textarea value={form.description || ''} rows={3}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors resize-none" />
              </div>

              {/* ── Images section ── */}
              <div className="border-2 border-dashed border-gray-200 rounded-2xl p-5 space-y-4">
                <p className="text-sm font-black text-gray-700 flex items-center gap-2">
                  <ImagePlus size={17} className="text-amber-600" /> Photos
                </p>

                {/* Main image */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                    Main Photo {selected?.image && '(replace)'}
                  </label>
                  <div className="flex items-center gap-4">
                    {/* Current main image preview */}
                    {selected?.image && !mainImageFile && (
                      <div className="w-16 h-16 rounded-xl overflow-hidden border-2 border-amber-300 flex-shrink-0">
                        <img src={selected.image} alt="current main" className="w-full h-full object-cover" />
                      </div>
                    )}
                    {mainImageFile && (
                      <div className="w-16 h-16 rounded-xl overflow-hidden border-2 border-green-300 flex-shrink-0 relative">
                        <img src={URL.createObjectURL(mainImageFile)} alt="new main" className="w-full h-full object-cover" />
                        <button type="button" onClick={() => { setMainImageFile(null); if (mainInputRef.current) mainInputRef.current.value = ''; }}
                          className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center shadow-sm">
                          <X size={10} />
                        </button>
                      </div>
                    )}
                    <button type="button" onClick={() => mainInputRef.current?.click()}
                      className="flex items-center gap-2 text-sm font-semibold text-amber-600 hover:text-amber-700 bg-amber-50 hover:bg-amber-100 px-4 py-2 rounded-xl transition-colors">
                      <ImagePlus size={15} />
                      {selected?.image ? 'Replace Main Photo' : 'Upload Main Photo'}
                    </button>
                    <input ref={mainInputRef} type="file" accept="image/jpeg,image/jpg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) setMainImageFile(file);
                        e.target.value = '';
                      }} />
                  </div>
                </div>

                {/* Gallery images */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                    Gallery Photos (up to 5) — helps customers see the dish clearly
                  </label>

                  {/* Existing gallery images */}
                  {visibleExistingGallery.length > 0 && (
                    <div className="flex gap-2 flex-wrap mb-3">
                      {visibleExistingGallery.map((src) => (
                        <div key={src} className="relative group">
                          <div className="w-16 h-16 rounded-xl overflow-hidden border-2 border-blue-200">
                            <img src={src} alt="gallery" className="w-full h-full object-cover" />
                          </div>
                          <button type="button"
                            onClick={() => removeExistingImage(src)}
                            className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
                            <X size={10} />
                          </button>
                          <span className="absolute -bottom-1 left-0 right-0 text-center text-[9px] font-bold text-blue-600 bg-white/90 py-0.5 rounded-b-lg">
                            Existing
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* New gallery images */}
                  {galleryImageFiles.length > 0 && (
                    <div className="flex gap-2 flex-wrap mb-3">
                      {galleryImageFiles.map((file, i) => (
                        <div key={i} className="relative group">
                          <div className="w-16 h-16 rounded-xl overflow-hidden border-2 border-green-200">
                            <img src={URL.createObjectURL(file)} alt={`new ${i}`} className="w-full h-full object-cover" />
                          </div>
                          <button type="button" onClick={() => removeGalleryFile(i)}
                            className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
                            <X size={10} />
                          </button>
                          <span className="absolute -bottom-1 left-0 right-0 text-center text-[9px] font-bold text-green-600 bg-white/90 py-0.5 rounded-b-lg">
                            New
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Upload button */}
                  {(visibleExistingGallery.length + galleryImageFiles.length) < 5 && (
                    <button type="button" onClick={() => galleryInputRef.current?.click()}
                      className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-xl transition-colors">
                      <Plus size={15} />
                      Add Gallery Photos ({5 - visibleExistingGallery.length - galleryImageFiles.length} remaining)
                    </button>
                  )}
                  <input ref={galleryInputRef} type="file" accept="image/jpeg,image/jpg,image/png,image/webp"
                    multiple className="hidden"
                    onChange={handleGallerySelect} />

                  <p className="text-xs text-gray-400 mt-2">
                    JPG, PNG, WebP · Max 5MB each · Gallery helps customers see different angles
                  </p>
                </div>
              </div>

              {/* Flags */}
              <div className="flex gap-6 flex-wrap">
                {[
                  ['isAvailable', 'Available for Order'],
                  ['isPopular',   '⭐ Mark as Popular'],
                  ['isFeatured',  '✦ Mark as Featured'],
                ].map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={!!form[key]}
                      onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.checked }))}
                      className="w-4 h-4 text-amber-600 rounded border-gray-300 focus:ring-amber-500" />
                    <span className="text-sm font-semibold text-gray-700">{label}</span>
                  </label>
                ))}
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
                <button type="button" onClick={closeModal}
                  className="px-5 py-2.5 text-sm font-semibold border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  className="px-6 py-2.5 text-sm font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-xl transition-colors disabled:opacity-60 flex items-center gap-2">
                  {saving && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                  {saving ? 'Saving...' : selected ? 'Update Item' : 'Create Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
