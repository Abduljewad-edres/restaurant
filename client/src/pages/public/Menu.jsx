import { useState, useEffect } from 'react';
import { Search, ShoppingCart, Clock, Flame, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { menuAPI } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/helpers';
import toast from 'react-hot-toast';

// ─── Image Gallery Modal ──────────────────────────────────────
function GalleryModal({ item, onClose }) {
  const allImages = [item.image, ...(item.images || [])].filter(Boolean);
  const [current, setCurrent] = useState(0);

  if (allImages.length === 0) return null;

  const prev = () => setCurrent((c) => (c === 0 ? allImages.length - 1 : c - 1));
  const next = () => setCurrent((c) => (c === allImages.length - 1 ? 0 : c + 1));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/90 backdrop-blur-sm" />
      <div className="relative z-10 max-w-3xl w-full" onClick={(e) => e.stopPropagation()}>
        {/* Close */}
        <button onClick={onClose}
          className="absolute -top-10 right-0 text-white/70 hover:text-white transition-colors p-2">
          <X size={24} />
        </button>

        {/* Main image */}
        <div className="relative bg-black rounded-2xl overflow-hidden" style={{ aspectRatio: '4/3' }}>
          <img src={allImages[current]} alt={`${item.name} ${current + 1}`}
            className="w-full h-full object-contain" />

          {/* Nav arrows */}
          {allImages.length > 1 && (
            <>
              <button onClick={prev}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 hover:bg-black/80 text-white rounded-full flex items-center justify-center transition-colors">
                <ChevronLeft size={20} />
              </button>
              <button onClick={next}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 hover:bg-black/80 text-white rounded-full flex items-center justify-center transition-colors">
                <ChevronRight size={20} />
              </button>
            </>
          )}

          {/* Counter */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/60 text-white text-xs font-bold px-3 py-1 rounded-full">
            {current + 1} / {allImages.length}
          </div>
        </div>

        {/* Thumbnail strip */}
        {allImages.length > 1 && (
          <div className="flex gap-2 mt-3 justify-center">
            {allImages.map((src, i) => (
              <button key={i} onClick={() => setCurrent(i)}
                className={`w-14 h-14 rounded-xl overflow-hidden border-2 transition-all ${
                  i === current ? 'border-amber-400 scale-110' : 'border-white/20 opacity-60 hover:opacity-100'
                }`}>
                <img src={src} alt={`thumb ${i}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}

        {/* Item info */}
        <div className="mt-4 text-center text-white">
          <p className="font-black text-lg">{item.name}</p>
          <p className="text-amber-400 font-bold">{formatCurrency(item.price)}</p>
        </div>
      </div>
    </div>
  );
}

// ─── Menu Card ────────────────────────────────────────────────
function MenuCard({ item, onAddToCart }) {
  const [showGallery, setShowGallery] = useState(false);
  const allImages = [item.image, ...(item.images || [])].filter(Boolean);
  const photoCount = allImages.length;
  const inCart = false; // simplified for public

  return (
    <>
      <div className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col">
        {/* Image */}
        <div className="relative h-48 bg-gray-100 overflow-hidden flex-shrink-0 cursor-pointer"
          onClick={() => photoCount > 0 && setShowGallery(true)}>
          {item.image
            ? <img src={item.image} alt={item.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            : <div className="w-full h-full flex items-center justify-center">
                <span className="text-5xl opacity-20">🍽️</span>
              </div>
          }
          {/* Gradient overlay on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {item.isPopular && (
              <span className="bg-amber-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                <Flame size={9} /> Popular
              </span>
            )}
            {item.isFeatured && (
              <span className="bg-blue-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                Featured
              </span>
            )}
          </div>

          {/* Photo count badge */}
          {photoCount > 1 && (
            <div className="absolute bottom-2 right-2 bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
              🖼 {photoCount} photos
            </div>
          )}

          {/* View gallery hint */}
          {photoCount > 0 && (
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <span className="bg-white/90 text-gray-900 text-xs font-bold px-3 py-1.5 rounded-full">
                {photoCount > 1 ? `View ${photoCount} Photos` : 'View Photo'}
              </span>
            </div>
          )}

          {!item.isAvailable && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
              <span className="bg-white text-gray-900 font-bold text-xs px-3 py-1.5 rounded-full">Unavailable</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4 flex flex-col flex-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-black text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full uppercase tracking-wide">
              {item.category?.name}
            </span>
            {item.preparationTime && (
              <span className="flex items-center gap-1 text-[10px] text-gray-400 font-semibold">
                <Clock size={10} /> {item.preparationTime}m
              </span>
            )}
          </div>
          <h3 className="font-bold text-gray-900 text-sm mb-1">{item.name}</h3>
          {item.description && (
            <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed flex-1">{item.description}</p>
          )}

          <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-50">
            <span className="text-base font-black text-gray-900">{formatCurrency(item.price)}</span>
            <button
              disabled={!item.isAvailable}
              onClick={() => onAddToCart(item)}
              className="flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-xl transition-colors bg-amber-600 hover:bg-amber-700 text-white disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed">
              <ShoppingCart size={12} /> Add
            </button>
          </div>
        </div>
      </div>

      {/* Gallery Modal */}
      {showGallery && (
        <GalleryModal item={item} onClose={() => setShowGallery(false)} />
      )}
    </>
  );
}

// ─── Main Menu Page ───────────────────────────────────────────
export default function Menu() {
  const [categories, setCategories] = useState([]);
  const [items, setItems]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch]         = useState('');
  const { addToCart }               = useCart();

  useEffect(() => {
    Promise.all([
      menuAPI.getCategories(),
      menuAPI.getItems({ available: 'true', limit: 100 }),
    ]).then(([catRes, itemRes]) => {
      setCategories(catRes.data.data);
      setItems(itemRes.data.data);
    }).finally(() => setLoading(false));
  }, []);

  const filtered = items.filter((item) => {
    const matchCat    = activeCategory === 'all' || item.category?._id === activeCategory;
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.description?.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleAdd = (item) => {
    addToCart(item);
    toast.success(`${item.name} added!`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-gray-900 to-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-500 mb-3">Explore</p>
          <h1 className="text-4xl sm:text-5xl font-black text-white mb-3">
            Our <span className="text-amber-400">Menu</span>
          </h1>
          <p className="text-gray-400 text-lg mb-8 max-w-lg">
            {items.length}+ freshly crafted dishes. Click any dish to see all photos.
          </p>
          <div className="relative max-w-lg">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search dishes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-10 py-3.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-amber-400 focus:bg-white/15 transition-all text-sm"
            />
            {search && (
              <button onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors p-1">
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Category tabs */}
        <div className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex gap-2 overflow-x-auto py-3 no-scrollbar">
              <button
                onClick={() => setActiveCategory('all')}
                className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-bold transition-colors ${
                  activeCategory === 'all'
                    ? 'bg-amber-500 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-white/10'
                }`}
              >
                All ({items.length})
              </button>
              {categories.map((cat) => {
                const count = items.filter((i) => i.category?._id === cat._id).length;
                return (
                  <button key={cat._id} onClick={() => setActiveCategory(cat._id)}
                    className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-bold transition-colors ${
                      activeCategory === cat._id
                        ? 'bg-amber-500 text-white'
                        : 'text-gray-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {cat.name} ({count})
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm font-semibold text-gray-600">
            {loading ? 'Loading...' : `${filtered.length} ${filtered.length === 1 ? 'dish' : 'dishes'} found`}
          </p>
          {(search || activeCategory !== 'all') && (
            <button onClick={() => { setSearch(''); setActiveCategory('all'); }}
              className="text-xs font-semibold text-amber-600 hover:text-amber-700 transition-colors">
              Clear filters
            </button>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden border border-gray-100">
                <div className="h-48 bg-gray-200 animate-pulse" />
                <div className="p-5 space-y-3">
                  <div className="h-3 bg-gray-200 rounded w-1/3 animate-pulse" />
                  <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse" />
                  <div className="h-3 bg-gray-100 rounded w-full animate-pulse" />
                  <div className="flex justify-between pt-2">
                    <div className="h-5 bg-gray-200 rounded w-20 animate-pulse" />
                    <div className="h-8 bg-gray-200 rounded w-20 animate-pulse" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-5">
              <Search size={28} className="text-gray-300" />
            </div>
            <h3 className="text-xl font-bold text-gray-700 mb-2">No dishes found</h3>
            <p className="text-gray-500 mb-6">Try adjusting your search or category</p>
            <button onClick={() => { setSearch(''); setActiveCategory('all'); }}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-6 py-3 rounded-xl transition-colors">
              Show All Dishes
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((item) => (
              <MenuCard key={item._id} item={item} onAddToCart={handleAdd} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
