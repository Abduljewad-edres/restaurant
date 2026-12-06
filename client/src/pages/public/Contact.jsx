import { useState } from 'react';
import { Phone, Mail, MapPin, Clock, Send, CheckCircle } from 'lucide-react';
import { useRestaurantSettings } from '../../hooks/useRestaurantSettings';
import { contactAPI } from '../../services/api';
import SocialLinks from '../../components/ui/SocialLinks';
import toast from 'react-hot-toast';

export default function Contact() {
  const { settings, loading } = useRestaurantSettings();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await contactAPI.submit(form);
      setSent(true);
      toast.success("Message sent! We'll get back to you soon.");
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Build contact cards from live settings
  const contacts = [
    {
      icon: <Phone size={20} />,
      label: 'Phone',
      lines: settings?.phone
        ? [settings.phone]
        : ['+251 911 234 567'],
      bg: 'bg-blue-50',
      iconBg: 'bg-blue-500',
    },
    {
      icon: <Mail size={20} />,
      label: 'Email',
      lines: settings?.email
        ? [settings.email]
        : ['info@restaurantpro.et'],
      bg: 'bg-purple-50',
      iconBg: 'bg-purple-500',
    },
    {
      icon: <MapPin size={20} />,
      label: 'Address',
      lines: [
        settings?.address || 'Bole Road, Near Edna Mall',
        [settings?.city, settings?.country].filter(Boolean).join(', ') || 'Addis Ababa, Ethiopia',
      ].filter(Boolean),
      bg: 'bg-green-50',
      iconBg: 'bg-green-500',
    },
    {
      icon: <Clock size={20} />,
      label: 'Hours',
      lines: ['Mon–Fri: 8AM – 10PM', 'Sat–Sun: 9AM – 11PM'],
      bg: 'bg-amber-50',
      iconBg: 'bg-amber-500',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-500 mb-3">Get In Touch</p>
          <h1 className="text-4xl sm:text-5xl font-black text-white mb-4">
            {loading ? 'Contact Us' : `Contact ${settings?.name || 'Us'}`}
          </h1>
          <p className="text-gray-400 text-lg">We'd love to hear from you</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">

        {/* Contact cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-16">
          {contacts.map((c) => (
            <div key={c.label} className={`${c.bg} rounded-2xl p-6 border border-white hover:shadow-md transition-shadow`}>
              <div className={`w-12 h-12 ${c.iconBg} rounded-xl flex items-center justify-center text-white mb-4`}>
                {c.icon}
              </div>
              <p className="text-xs font-black text-gray-500 uppercase tracking-wider mb-2">{c.label}</p>
              {loading
                ? <div className="space-y-1.5">
                    <div className="h-4 bg-white/60 rounded animate-pulse" />
                    <div className="h-3 bg-white/40 rounded animate-pulse w-3/4" />
                  </div>
                : c.lines.map((l) => (
                    <p key={l} className="text-sm font-semibold text-gray-700">{l}</p>
                  ))
              }
            </div>
          ))}
        </div>

        {/* Two-column: visit info + form */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

          {/* Left — visit info */}
          <div>
            <h2 className="text-3xl font-black text-gray-900 mb-5">Send Us a Message</h2>
            <p className="text-gray-600 mb-8 leading-relaxed">
              Whether you have a question about reservations, our menu, or anything else — our team is ready to help.
            </p>

            {/* Highlighted info card */}
            <div className="bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl p-7 text-white">
              <h3 className="text-xl font-black mb-5">Visit Us</h3>
              {loading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-4 bg-white/20 rounded animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="space-y-3 text-sm">
                  {settings?.address && (
                    <div className="flex items-start gap-3">
                      <MapPin size={16} className="flex-shrink-0 mt-0.5" />
                      <span>
                        {settings.address}
                        {settings.city && `, ${settings.city}`}
                        {settings.country && `, ${settings.country}`}
                      </span>
                    </div>
                  )}
                  {settings?.phone && (
                    <div className="flex items-center gap-3">
                      <Phone size={16} className="flex-shrink-0" />
                      <span>{settings.phone}</span>
                    </div>
                  )}
                  {settings?.email && (
                    <div className="flex items-center gap-3">
                      <Mail size={16} className="flex-shrink-0" />
                      <span>{settings.email}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-3">
                    <Clock size={16} className="flex-shrink-0" />
                    <span>Open Daily 8AM – 11PM</span>
                  </div>
                </div>
              )}

              {/* Social links */}
              {(settings?.socialMedia?.facebook || settings?.socialMedia?.instagram ||
                settings?.socialMedia?.twitter || settings?.socialMedia?.whatsapp ||
                settings?.socialMedia?.tiktok || settings?.socialMedia?.telegram ||
                settings?.socialMedia?.youtube) && (
                <div className="mt-6 pt-5 border-t border-white/20">
                  <p className="text-xs font-bold text-white/70 uppercase tracking-wider mb-3">Follow Us</p>
                  <SocialLinks settings={settings} size="sm" dark />
                </div>
              )}
            </div>
          </div>

          {/* Right — contact form */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
            {sent ? (
              <div className="text-center py-10">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
                  <CheckCircle size={28} className="text-green-600" />
                </div>
                <h3 className="text-xl font-black text-gray-900 mb-2">Message Sent!</h3>
                <p className="text-gray-500 mb-6">We'll respond within 24 hours.</p>
                <button
                  onClick={() => { setSent(false); setForm({ name: '', email: '', subject: '', message: '' }); }}
                  className="text-sm font-semibold text-amber-600 hover:text-amber-700 transition-colors">
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Name *</label>
                    <input value={form.name} required
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Email *</label>
                    <input type="email" value={form.email} required
                      onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Subject</label>
                  <input value={form.subject}
                    onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Message *</label>
                  <textarea value={form.message} required rows={5}
                    onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors resize-none" />
                </div>
                <button type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-black py-4 rounded-xl transition-colors shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
                  disabled={submitting}>
                  {submitting
                    ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    : <><Send size={16} /> Send Message</>
                  }
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
