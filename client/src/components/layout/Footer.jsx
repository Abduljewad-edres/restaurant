import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, ArrowRight } from 'lucide-react';
import { useRestaurantSettings } from '../../hooks/useRestaurantSettings';
import SocialLinks from '../ui/SocialLinks';

export default function Footer() {
  const { settings, loading } = useRestaurantSettings();

  const name    = settings?.name    || 'RestaurantPro';
  const phone   = settings?.phone   || '+251 911 234 567';
  const email   = settings?.email   || 'info@restaurantpro.et';
  const address = settings?.address || 'Bole Road, Near Edna Mall';
  const city    = settings?.city    || 'Addis Ababa';
  const country = settings?.country || 'Ethiopia';

  const contactLines = [
    { icon: <Phone size={14} />,  lines: [phone] },
    { icon: <Mail size={14} />,   lines: [email] },
    { icon: <MapPin size={14} />, lines: [address, [city, country].filter(Boolean).join(', ')] },
  ];

  return (
    <footer className="bg-gray-950 text-gray-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">

          {/* ── Brand ── */}
          <div>
            <Link to="/" className="inline-flex items-center gap-2 mb-5">
              <div className="w-9 h-9 bg-gradient-to-br from-amber-500 to-amber-700 rounded-xl flex items-center justify-center flex-shrink-0">
                <span className="text-white font-black text-sm">R</span>
              </div>
              <span className="font-black text-white text-lg">
                {loading ? 'RestaurantPro' : name}
              </span>
            </Link>

            <p className="text-sm text-gray-500 leading-relaxed mb-5">
              {settings?.description || 'Authentic cuisine crafted with passion and served with pride.'}
            </p>

            {/* Social media icons */}
            {loading ? (
              <div className="flex gap-2">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="w-10 h-10 bg-white/5 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : (
              <SocialLinks settings={settings} size="md" dark />
            )}
          </div>

          {/* ── Quick Links ── */}
          <div>
            <h4 className="text-xs font-black text-white uppercase tracking-widest mb-5">Quick Links</h4>
            <ul className="space-y-3">
              {[
                { to: '/',             label: 'Home' },
                { to: '/menu',         label: 'Our Menu' },
                { to: '/track-order',  label: 'Track Order' },
                { to: '/reservations', label: 'Reservations' },
                { to: '/contact',      label: 'Contact' },
                { to: '/register',     label: 'Create Account' },
              ].map(({ to, label }) => (
                <li key={to}>
                  <Link to={to}
                    className="group flex items-center gap-2 text-sm text-gray-500 hover:text-amber-400 transition-colors">
                    <ArrowRight size={12}
                      className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all flex-shrink-0" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Contact ── */}
          <div>
            <h4 className="text-xs font-black text-white uppercase tracking-widest mb-5">Contact</h4>
            {loading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-7 h-7 bg-white/5 rounded-lg flex-shrink-0" />
                    <div className="flex-1 space-y-1">
                      <div className="h-3 bg-white/10 rounded animate-pulse" />
                      <div className="h-3 bg-white/5 rounded animate-pulse w-3/4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <ul className="space-y-4">
                {contactLines.map((c, i) => (
                  <li key={i} className="flex gap-3">
                    <div className="w-7 h-7 bg-amber-600/20 rounded-lg flex items-center justify-center text-amber-500 flex-shrink-0 mt-0.5">
                      {c.icon}
                    </div>
                    <div>
                      {c.lines.map((l) => (
                        <p key={l} className="text-sm text-gray-500">{l}</p>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* ── Hours ── */}
          <div>
            <h4 className="text-xs font-black text-white uppercase tracking-widest mb-5">Opening Hours</h4>
            <ul className="space-y-3">
              {[
                { day: 'Monday – Friday', time: '8:00 AM – 10:00 PM' },
                { day: 'Saturday',        time: '9:00 AM – 11:00 PM' },
                { day: 'Sunday',          time: '9:00 AM – 9:00 PM' },
              ].map((h) => (
                <li key={h.day} className="flex items-start gap-2">
                  <Clock size={13} className="text-amber-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-gray-300">{h.day}</p>
                    <p className="text-xs text-gray-500">{h.time}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-5 p-4 bg-amber-600/10 border border-amber-600/20 rounded-xl">
              <p className="text-xs font-bold text-amber-400 mb-1">📞 Reservations</p>
              <p className="text-xs text-gray-500">
                Book online or call us at{' '}
                <span className="text-amber-400 font-semibold">{loading ? '...' : phone}</span>
              </p>
            </div>
          </div>
        </div>

        {/* ── Bottom bar ── */}
        <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-600">
            © {new Date().getFullYear()} {loading ? 'RestaurantPro' : name}. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm text-gray-600">
            <span className="cursor-pointer hover:text-gray-400 transition-colors">Privacy Policy</span>
            <span className="cursor-pointer hover:text-gray-400 transition-colors">Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
