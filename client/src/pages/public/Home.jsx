import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Clock, Phone, MapPin, ArrowRight, ChevronRight, Flame } from 'lucide-react';
import { menuAPI, reviewAPI } from '../../services/api';
import { formatCurrency } from '../../utils/helpers';
import { useCart } from '../../context/CartContext';
import { useRestaurantSettings } from '../../hooks/useRestaurantSettings';
import SocialLinks from '../../components/ui/SocialLinks';
import toast from 'react-hot-toast';

export default function Home() {
  const [popularItems, setPopularItems] = useState([]);
  const [reviews, setReviews] = useState([]);
  const { addToCart } = useCart();
  const { settings } = useRestaurantSettings();

  useEffect(() => {
    menuAPI.getItems({ popular: 'true', available: 'true', limit: 6 })
      .then((r) => setPopularItems(r.data.data)).catch(() => {});
    reviewAPI.getAll()
      .then((r) => setReviews(r.data.data?.slice(0, 4))).catch(() => {});
  }, []);

  return (
    <div>

      {/* ════════════ HERO ════════════ */}
      <section className="relative bg-gray-950 overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-amber-900/30 to-transparent" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-600/10 rounded-full blur-3xl -translate-x-1/2 translate-y-1/2" />
          <div className="absolute top-20 right-1/4 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 lg:py-40">
          <div className="max-w-2xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-amber-500/20 border border-amber-500/40 text-amber-400 text-xs font-bold px-4 py-2 rounded-full mb-8 tracking-wider uppercase">
              <Flame size={12} />
              Authentic Ethiopian Cuisine
            </div>

            {/* Headline */}
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-tight mb-6">
              Where Every{' '}
              <span className="text-amber-400">Meal</span>
              <br />Tells a Story
            </h1>

            <p className="text-lg text-gray-400 mb-10 max-w-lg leading-relaxed">
              Crafted with passion, served with pride. From traditional injera to modern fusion — experience the finest dining in Addis Ababa.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link to="/menu"
                className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-bold px-7 py-4 rounded-xl transition-colors shadow-lg shadow-amber-500/25">
                Explore Menu <ArrowRight size={18} />
              </Link>
              <Link to="/reservations"
                className="inline-flex items-center gap-2 border-2 border-white/20 hover:border-white/40 text-white font-bold px-7 py-4 rounded-xl transition-colors hover:bg-white/5">
                Book a Table
              </Link>
            </div>

            {/* Stats row */}
            <div className="flex flex-wrap gap-8 mt-16 pt-10 border-t border-white/10">
              {[
                { value: '500+', label: 'Happy Guests' },
                { value: '50+',  label: 'Menu Items' },
                { value: '10+',  label: 'Years of Excellence' },
                { value: '4.9★', label: 'Average Rating' },
              ].map((s) => (
                <div key={s.label}>
                  <div className="text-2xl font-black text-white">{s.value}</div>
                  <div className="text-sm text-gray-500 mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Social media links in hero */}
            {settings?.socialMedia && Object.values(settings.socialMedia).some(v => v) && (
              <div className="mt-8 pt-6 border-t border-white/10">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Follow Us</p>
                <SocialLinks settings={settings} size="md" dark />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ════════════ POPULAR DISHES ════════════ */}
      {popularItems.length > 0 && (
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-12">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-amber-600 mb-3">Our Menu</p>
                <h2 className="text-4xl font-black text-gray-900">
                  Most Loved <span className="text-amber-600">Dishes</span>
                </h2>
                <p className="text-gray-500 mt-3 max-w-md">
                  Handpicked favorites by our guests, made fresh every day.
                </p>
              </div>
              <Link to="/menu"
                className="mt-6 sm:mt-0 inline-flex items-center gap-1 text-sm font-bold text-amber-600 hover:text-amber-700 transition-colors">
                See Full Menu <ChevronRight size={16} />
              </Link>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {popularItems.map((item) => (
                <div key={item._id}
                  className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                  {/* Image */}
                  <div className="relative h-52 bg-gray-100 overflow-hidden">
                    {item.image
                      ? <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      : <div className="w-full h-full flex items-center justify-center text-5xl">🍽️</div>
                    }
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    {item.isPopular && (
                      <span className="absolute top-3 left-3 bg-amber-500 text-white text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                        <Flame size={10} /> Popular
                      </span>
                    )}
                    {item.images?.length > 0 && (
                      <span className="absolute bottom-2 right-2 bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                        🖼 {1 + item.images.length} photos
                      </span>
                    )}
                    {!item.isAvailable && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                        <span className="bg-white text-gray-900 font-bold text-sm px-4 py-2 rounded-full">Unavailable</span>
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="p-5">
                    <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full">
                      {item.category?.name}
                    </span>
                    <h3 className="font-bold text-gray-900 text-base mt-2">{item.name}</h3>
                    {item.description && (
                      <p className="text-sm text-gray-500 line-clamp-2 mt-1 leading-relaxed">{item.description}</p>
                    )}
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-50">
                      <span className="text-xl font-black text-gray-900">{formatCurrency(item.price)}</span>
                      <button
                        disabled={!item.isAvailable}
                        onClick={() => { addToCart(item); toast.success(`${item.name} added!`); }}
                        className="bg-amber-600 hover:bg-amber-700 disabled:bg-gray-200 disabled:cursor-not-allowed text-white disabled:text-gray-400 text-sm font-bold px-5 py-2.5 rounded-xl transition-colors"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ════════════ SERVICES ════════════ */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-600 mb-3">What We Offer</p>
            <h2 className="text-4xl font-black text-gray-900">
              Dining, <span className="text-amber-600">Your Way</span>
            </h2>
            <p className="text-gray-500 mt-3 max-w-xl mx-auto">
              Whether dining in, taking away, or booking a table — we've got you covered.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {[
              {
                emoji: '🍽️', title: 'Dine In', link: '/reservations', action: 'Book a Table',
                desc: 'Enjoy a relaxed atmosphere with family and friends at our beautifully designed restaurant.',
                bg: 'bg-amber-50', border: 'border-amber-200',
              },
              {
                emoji: '📦', title: 'Takeaway', link: '/menu', action: 'Order Now',
                desc: 'Order your favorite dishes and pick them up fresh, ready for enjoyment anywhere.',
                bg: 'bg-blue-50', border: 'border-blue-200',
              },
              {
                emoji: '📅', title: 'Reservations', link: '/reservations', action: 'Reserve Now',
                desc: 'Book your table in advance to ensure the perfect dining experience awaits.',
                bg: 'bg-green-50', border: 'border-green-200',
              },
            ].map((s) => (
              <div key={s.title}
                className={`${s.bg} border ${s.border} rounded-2xl p-8 hover:shadow-lg transition-all duration-300 hover:-translate-y-1`}>
                <div className="text-4xl mb-5">{s.emoji}</div>
                <h3 className="text-xl font-black text-gray-900 mb-3">{s.title}</h3>
                <p className="text-gray-600 leading-relaxed mb-6 text-sm">{s.desc}</p>
                <Link to={s.link}
                  className="inline-flex items-center gap-1 text-sm font-bold text-amber-600 hover:text-amber-700 transition-colors">
                  {s.action} <ChevronRight size={15} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════ REVIEWS ════════════ */}
      {reviews.length > 0 && (
        <section className="py-20 bg-gray-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <p className="text-xs font-bold uppercase tracking-widest text-amber-500 mb-3">Guest Reviews</p>
              <h2 className="text-4xl font-black text-white">
                What Our <span className="text-amber-400">Guests</span> Say
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {reviews.map((r) => (
                <div key={r._id}
                  className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors">
                  <div className="flex gap-0.5 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={14}
                        className={i < r.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-700 fill-gray-700'} />
                    ))}
                  </div>
                  <p className="text-gray-400 text-sm leading-relaxed line-clamp-3 mb-5">
                    "{r.comment || 'Great dining experience!'}"
                  </p>
                  <div className="flex items-center gap-3 pt-4 border-t border-white/10">
                    <div className="w-9 h-9 bg-amber-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-xs font-black">{r.customerName?.[0]}</span>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">{r.customerName}</p>
                      <p className="text-xs text-gray-500">Verified Guest</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ════════════ CTA ════════════ */}
      <section className="bg-amber-600 py-20">
        <div className="max-w-3xl mx-auto text-center px-4">
          <h2 className="text-4xl font-black text-white mb-4">Ready for a Great Meal?</h2>
          <p className="text-amber-100 mb-8 text-lg">
            Reserve your table now and experience the finest dining in Addis Ababa.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/reservations"
              className="bg-white text-amber-700 hover:bg-amber-50 font-black px-8 py-4 rounded-xl transition-colors shadow-lg">
              Make a Reservation
            </Link>
            <Link to="/menu"
              className="border-2 border-white/40 hover:border-white/70 text-white font-bold px-8 py-4 rounded-xl transition-colors">
              Browse Menu
            </Link>
          </div>
        </div>
      </section>

      {/* ════════════ SOCIAL MEDIA ════════════ */}
      {settings?.socialMedia && Object.values(settings.socialMedia).some(v => v?.trim()) && (
        <section className="py-14 bg-gray-50 border-t border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Connect With Us</p>
            <h2 className="text-2xl font-black text-gray-900 mb-6">Follow Us on Social Media</h2>
            <div className="flex justify-center">
              <SocialLinks settings={settings} size="lg" />
            </div>
            <p className="text-sm text-gray-500 mt-5">
              Stay updated with our latest dishes, offers and events
            </p>
          </div>
        </section>
      )}

      {/* ════════════ CONTACT ════════════ */}
      <section className="py-16 bg-white">        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: <Phone size={22} />, label: 'Call Us',    value: '+251 911 234 567', sub: 'Mon–Sun 8AM–10PM',          bg: 'bg-blue-50',   iconColor: 'text-blue-600' },
              { icon: <MapPin size={22} />, label: 'Find Us',   value: 'Bole Road, Addis Ababa', sub: 'Near Edna Mall', bg: 'bg-green-50', iconColor: 'text-green-600' },
              { icon: <Clock size={22} />,  label: 'Hours',     value: 'Mon–Fri: 8AM–10PM',      sub: 'Sat–Sun: 9AM–11PM',    bg: 'bg-amber-50',  iconColor: 'text-amber-600' },
            ].map((c) => (
              <div key={c.label} className="flex items-center gap-5 p-6 bg-gray-50 rounded-2xl">
                <div className={`w-14 h-14 ${c.bg} rounded-2xl flex items-center justify-center ${c.iconColor} flex-shrink-0`}>
                  {c.icon}
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{c.label}</p>
                  <p className="font-bold text-gray-900 mt-0.5">{c.value}</p>
                  <p className="text-sm text-gray-500">{c.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
