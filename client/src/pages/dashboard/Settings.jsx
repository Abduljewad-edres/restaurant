import { useEffect, useState } from 'react';
import { analyticsAPI } from '../../services/api';
import toast from 'react-hot-toast';
import {
  Settings as SettingsIcon, Save, ExternalLink,
  MessageCircle, Send, Music, Globe, CheckCircle,
  Share2, AtSign, Video,
} from 'lucide-react';

// ─── Social platform definitions ─────────────────────────────
const SOCIAL_PLATFORMS = [
  {
    key: 'facebook',
    label: 'Facebook',
    icon: <Share2 size={18} />,
    placeholder: 'https://facebook.com/yourpage  or  yourpage',
    hint: 'Page URL or username',
    iconBg: 'bg-blue-100 text-blue-600',
    color: 'focus:border-blue-400',
  },
  {
    key: 'instagram',
    label: 'Instagram',
    icon: <AtSign size={18} />,
    placeholder: '@yourhandle  or  https://instagram.com/yourhandle',
    hint: 'Handle or profile URL',
    iconBg: 'bg-pink-100 text-pink-600',
    color: 'focus:border-pink-400',
  },
  {
    key: 'twitter',
    label: 'X / Twitter',
    icon: <AtSign size={18} />,
    placeholder: '@yourhandle  or  https://twitter.com/yourhandle',
    hint: 'Handle or profile URL',
    iconBg: 'bg-gray-100 text-gray-700',
    color: 'focus:border-gray-400',
  },
  {
    key: 'whatsapp',
    label: 'WhatsApp',
    icon: <MessageCircle size={18} />,
    placeholder: '+251911234567  (phone number with country code)',
    hint: 'Phone number for WhatsApp link',
    iconBg: 'bg-green-100 text-green-600',
    color: 'focus:border-green-400',
  },
  {
    key: 'tiktok',
    label: 'TikTok',
    icon: <Music size={18} />,
    placeholder: '@yourhandle  or  https://tiktok.com/@yourhandle',
    hint: 'Handle or profile URL',
    iconBg: 'bg-gray-100 text-gray-900',
    color: 'focus:border-gray-500',
  },
  {
    key: 'youtube',
    label: 'YouTube',
    icon: <Video size={18} />,
    placeholder: 'https://youtube.com/@yourchannel',
    hint: 'Channel URL',
    iconBg: 'bg-red-100 text-red-600',
    color: 'focus:border-red-400',
  },
  {
    key: 'telegram',
    label: 'Telegram',
    icon: <Send size={18} />,
    placeholder: '@yourhandle  or  https://t.me/yourhandle',
    hint: 'Handle or Telegram link',
    iconBg: 'bg-blue-100 text-blue-500',
    color: 'focus:border-blue-300',
  },
];

export default function Settings() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [activeTab, setActiveTab] = useState('basic'); // 'basic' | 'social' | 'financial' | 'services'

  useEffect(() => {
    analyticsAPI.getSettings()
      .then((r) => setSettings(r.data.data))
      .finally(() => setLoading(false));
  }, []);

  const set  = (key, val)              => setSettings((s) => ({ ...s, [key]: val }));
  const setN = (parent, key, val)      => setSettings((s) => ({ ...s, [parent]: { ...s[parent], [key]: val } }));
  const setSocial = (key, val)         => setN('socialMedia', key, val);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await analyticsAPI.updateSettings(settings);
      toast.success('Settings saved successfully!');
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="w-10 h-10 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const tabs = [
    { key: 'basic',     label: 'Basic Info' },
    { key: 'social',    label: 'Social Media' },
    { key: 'financial', label: 'Financial' },
    { key: 'services',  label: 'Services' },
  ];

  const activeSocialCount = SOCIAL_PLATFORMS.filter(
    (p) => settings?.socialMedia?.[p.key]?.trim()
  ).length;

  return (
    <form onSubmit={handleSave} className="space-y-6">

      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-amber-50 rounded-2xl flex items-center justify-center">
            <SettingsIcon size={22} className="text-amber-600" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-gray-900">Restaurant Settings</h1>
            <p className="text-sm text-gray-500 mt-0.5">Configure your restaurant profile and preferences</p>
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 disabled:bg-gray-300 text-white font-black px-6 py-3 rounded-xl transition-colors shadow-sm disabled:cursor-not-allowed">
          {saving
            ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            : <Save size={16} />
          }
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {/* ── Tabs ── */}
      <div className="flex gap-1 border-b border-gray-200 overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setActiveTab(t.key)}
            className={`px-5 py-2.5 text-sm font-bold whitespace-nowrap border-b-2 transition-colors ${
              activeTab === t.key
                ? 'border-amber-600 text-amber-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
            {t.key === 'social' && activeSocialCount > 0 && (
              <span className="ml-1.5 bg-amber-100 text-amber-700 text-[10px] font-black px-1.5 py-0.5 rounded-full">
                {activeSocialCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ══════════ BASIC INFO TAB ══════════ */}
      {activeTab === 'basic' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5">
          <h2 className="text-base font-black text-gray-900">Basic Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              ['name',    'Restaurant Name',   'e.g. RestaurantPro'],
              ['email',   'Email Address',     'info@restaurant.com'],
              ['phone',   'Phone Number',      '+251 9XX XXX XXX'],
              ['address', 'Street Address',    'Bole Road, Near Edna Mall'],
              ['city',    'City',              'Addis Ababa'],
              ['country', 'Country',           'Ethiopia'],
            ].map(([key, label, placeholder]) => (
              <div key={key} className={key === 'address' ? 'sm:col-span-2' : ''}>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">{label}</label>
                <input
                  value={settings?.[key] || ''}
                  placeholder={placeholder}
                  onChange={(e) => set(key, e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors"
                />
              </div>
            ))}
            <div className="sm:col-span-2">
              <label className="block text-sm font-bold text-gray-700 mb-1.5">Restaurant Description</label>
              <textarea
                value={settings?.description || ''}
                rows={4}
                placeholder="Describe your restaurant — this appears on the public website..."
                onChange={(e) => set('description', e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors resize-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* ══════════ SOCIAL MEDIA TAB ══════════ */}
      {activeTab === 'social' && (
        <div className="space-y-5">
          {/* Info banner */}
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 flex items-start gap-4">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <Globe size={20} className="text-blue-600" />
            </div>
            <div>
              <p className="font-bold text-blue-800 text-sm">Social Media Links</p>
              <p className="text-xs text-blue-600 mt-1 leading-relaxed">
                Fill in the platforms you use. These links will appear on your homepage, footer, and contact page.
                Leave blank any platforms you don't use — they won't be shown publicly.
              </p>
            </div>
          </div>

          {/* Platform cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {SOCIAL_PLATFORMS.map((platform) => {
              const val = settings?.socialMedia?.[platform.key] || '';
              const hasValue = val.trim().length > 0;
              return (
                <div key={platform.key}
                  className={`bg-white rounded-2xl border-2 shadow-sm p-5 transition-all ${
                    hasValue ? 'border-amber-200' : 'border-gray-100'
                  }`}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-9 h-9 ${platform.iconBg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                      {platform.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-gray-900">{platform.label}</p>
                      <p className="text-xs text-gray-400">{platform.hint}</p>
                    </div>
                    {hasValue && (
                      <CheckCircle size={16} className="text-amber-500 flex-shrink-0" />
                    )}
                  </div>

                  <div className="relative">
                    <input
                      type="text"
                      value={val}
                      placeholder={platform.placeholder}
                      onChange={(e) => setSocial(platform.key, e.target.value)}
                      className={`w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none ${platform.color} hover:border-gray-300 transition-colors pr-10`}
                    />
                    {hasValue && (
                      <a
                        href={val.startsWith('http') ? val : `https://${val}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-amber-600 transition-colors"
                        title="Preview link"
                      >
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Live preview */}
          {activeSocialCount > 0 && (
            <div className="bg-gray-900 rounded-2xl p-6">
              <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">
                Preview — how it appears on your website
              </p>
              <div className="flex flex-wrap gap-3">
                {SOCIAL_PLATFORMS.filter((p) => settings?.socialMedia?.[p.key]?.trim()).map((platform) => (
                  <div key={platform.key}
                    className="flex items-center gap-2 bg-white/10 border border-white/20 text-white text-sm font-semibold px-4 py-2 rounded-xl">
                    <span className={`w-7 h-7 ${platform.iconBg} rounded-lg flex items-center justify-center`}>
                      {platform.icon}
                    </span>
                    {platform.label}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSocialCount === 0 && (
            <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
              <Globe size={36} className="text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-semibold">No social media links added yet</p>
              <p className="text-gray-400 text-sm mt-1">Fill in at least one platform above to show links on your website</p>
            </div>
          )}
        </div>
      )}

      {/* ══════════ FINANCIAL TAB ══════════ */}
      {activeTab === 'financial' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5">
          <h2 className="text-base font-black text-gray-900">Financial Settings</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              ['taxRate',        'Tax Rate (%)',            '0'],
              ['serviceCharge',  'Service Charge (%)',      '0'],
              ['deliveryCharge', 'Delivery Charge (ETB)',   '0'],
            ].map(([key, label, placeholder]) => (
              <div key={key}>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">{label}</label>
                <input
                  type="number" step="0.01" min={0}
                  value={settings?.[key] ?? 0}
                  placeholder={placeholder}
                  onChange={(e) => set(key, Number(e.target.value))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors"
                />
              </div>
            ))}
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
            <strong>Note:</strong> Tax rate and service charge are applied as percentages on top of order subtotal.
          </div>
        </div>
      )}

      {/* ══════════ SERVICES TAB ══════════ */}
      {activeTab === 'services' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
          <h2 className="text-base font-black text-gray-900">Service Settings</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              ['deliveryEnabled',    'Enable Delivery',      'Allow customers to order for delivery'],
              ['reservationEnabled', 'Enable Reservations',  'Allow customers to reserve tables online'],
            ].map(([key, label, desc]) => (
              <div key={key}
                className={`flex items-start gap-4 p-5 rounded-2xl border-2 cursor-pointer transition-all ${
                  settings?.[key] ? 'border-amber-300 bg-amber-50' : 'border-gray-100 bg-gray-50'
                }`}
                onClick={() => set(key, !settings?.[key])}>
                {/* Toggle */}
                <div className="flex-shrink-0 mt-0.5">
                  <div className={`relative w-12 h-6 rounded-full transition-colors ${settings?.[key] ? 'bg-amber-500' : 'bg-gray-300'}`}>
                    <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${settings?.[key] ? 'translate-x-6' : 'translate-x-0.5'}`} />
                  </div>
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-sm">{label}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
                  <span className={`inline-block mt-2 text-xs font-bold px-2 py-0.5 rounded-full ${settings?.[key] ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-500'}`}>
                    {settings?.[key] ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Save button at bottom */}
      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 disabled:bg-gray-300 text-white font-black px-8 py-3.5 rounded-xl transition-colors shadow-sm disabled:cursor-not-allowed">
          {saving
            ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            : <Save size={18} />
          }
          {saving ? 'Saving...' : 'Save All Settings'}
        </button>
      </div>
    </form>
  );
}
