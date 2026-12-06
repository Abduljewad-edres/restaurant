/**
 * SocialLinks
 * Always renders social media buttons on public pages.
 * - If admin has filled a URL/handle → clicking opens it in a new tab
 * - If not filled yet → button is shown but greyed out / disabled
 * Props:
 *   settings  — restaurant settings object (may be null while loading)
 *   size      — 'sm' | 'md' | 'lg'
 *   dark      — true for dark backgrounds
 *   showEmpty — if true, show placeholder buttons even when no data (default true)
 *   onlyFilled — if true, only render platforms that have a value
 */

export const PLATFORMS = [
  {
    key:   'facebook',
    label: 'Facebook',
    color: { light: 'hover:bg-blue-600 hover:border-blue-600 hover:text-white', dark: 'hover:bg-blue-600 hover:border-blue-600' },
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/>
      </svg>
    ),
  },
  {
    key:   'instagram',
    label: 'Instagram',
    color: { light: 'hover:bg-pink-500 hover:border-pink-500 hover:text-white', dark: 'hover:bg-pink-500 hover:border-pink-500' },
    svg: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
        <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/>
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
      </svg>
    ),
  },
  {
    key:   'twitter',
    label: 'X / Twitter',
    color: { light: 'hover:bg-black hover:border-black hover:text-white', dark: 'hover:bg-white hover:border-white hover:text-black' },
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
      </svg>
    ),
  },
  {
    key:   'whatsapp',
    label: 'WhatsApp',
    color: { light: 'hover:bg-green-500 hover:border-green-500 hover:text-white', dark: 'hover:bg-green-500 hover:border-green-500' },
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
      </svg>
    ),
  },
  {
    key:   'tiktok',
    label: 'TikTok',
    color: { light: 'hover:bg-black hover:border-black hover:text-white', dark: 'hover:bg-white hover:border-white hover:text-black' },
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.21 8.21 0 004.79 1.52V6.76a4.85 4.85 0 01-1.02-.07z"/>
      </svg>
    ),
  },
  {
    key:   'youtube',
    label: 'YouTube',
    color: { light: 'hover:bg-red-600 hover:border-red-600 hover:text-white', dark: 'hover:bg-red-600 hover:border-red-600' },
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M22.54 6.42a2.78 2.78 0 00-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 00-1.95 1.96A29 29 0 001 11.75a29 29 0 00.46 5.33A2.78 2.78 0 003.41 19.1C5.12 19.56 12 19.56 12 19.56s6.88 0 8.59-.46a2.78 2.78 0 001.95-1.95 29 29 0 00.46-5.34 29 29 0 00-.46-5.33z"/>
        <polygon fill="white" points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/>
      </svg>
    ),
  },
  {
    key:   'telegram',
    label: 'Telegram',
    color: { light: 'hover:bg-blue-500 hover:border-blue-500 hover:text-white', dark: 'hover:bg-blue-500 hover:border-blue-500' },
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M11.944 0A12 12 0 000 12a12 12 0 0012 12 12 12 0 0012-12A12 12 0 0012 0a12 12 0 00-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 01.171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
      </svg>
    ),
  },
];

// Build a usable href from a raw value
function buildHref(key, value) {
  if (!value?.trim()) return null;
  const v = value.trim();
  if (v.startsWith('http')) return v;
  if (key === 'whatsapp') return `https://wa.me/${v.replace(/\D/g, '')}`;
  if (key === 'telegram') return `https://t.me/${v.replace('@', '')}`;
  if (key === 'twitter')  return `https://twitter.com/${v.replace('@', '')}`;
  if (key === 'instagram') return `https://instagram.com/${v.replace('@', '')}`;
  if (key === 'facebook')  return `https://facebook.com/${v}`;
  if (key === 'tiktok')    return `https://tiktok.com/@${v.replace('@', '')}`;
  if (key === 'youtube')   return `https://youtube.com/${v}`;
  return v;
}

const SIZE_BTN  = { sm: 'w-8 h-8',   md: 'w-10 h-10',  lg: 'w-12 h-12' };
const SIZE_ICON = { sm: 'w-3.5 h-3.5', md: 'w-5 h-5',  lg: 'w-6 h-6' };

export default function SocialLinks({
  settings,
  size        = 'md',
  dark        = false,
  onlyFilled  = false,   // hide platforms with no value
  className   = '',
}) {
  // Decide which platforms to show
  const platforms = onlyFilled
    ? PLATFORMS.filter((p) => settings?.socialMedia?.[p.key]?.trim())
    : PLATFORMS;

  if (platforms.length === 0) return null;

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {platforms.map((p) => {
        const raw   = settings?.socialMedia?.[p.key] || '';
        const href  = buildHref(p.key, raw);
        const filled = !!href;
        const colorCls = p.color[dark ? 'dark' : 'light'];

        const baseBtn = `
          ${SIZE_BTN[size]} rounded-xl flex items-center justify-center
          border transition-all duration-200 flex-shrink-0
          ${dark
            ? `bg-white/10 border-white/20 text-white ${colorCls}`
            : `bg-white border-gray-200 text-gray-500 ${colorCls}`
          }
          ${filled ? 'cursor-pointer' : 'opacity-40 cursor-default'}
        `;

        const inner = (
          <div className={SIZE_ICON[size]} aria-hidden="true">
            {p.svg}
          </div>
        );

        return filled ? (
          <a
            key={p.key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={p.label}
            title={p.label}
            className={baseBtn}
          >
            {inner}
          </a>
        ) : (
          // Show greyed-out placeholder so layout is preserved
          <span key={p.key} title={`${p.label} — not configured`} className={baseBtn}>
            {inner}
          </span>
        );
      })}
    </div>
  );
}
