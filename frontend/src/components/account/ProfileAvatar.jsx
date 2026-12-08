/*
 * ProfileAvatar.jsx — Renders custom uploaded avatar or one of 6 preset SVG avatars
 */
import { PRESET_AVATARS } from '../../context/accountStore.js';

export default function ProfileAvatar({ avatar, name = 'Ajeet Thapa', className = 'w-20 h-20' }) {
  if (avatar?.type === 'upload' && avatar?.url) {
    return (
      <img
        src={avatar.url}
        alt={name}
        className={`${className} rounded-full object-cover bg-white`}
      />
    );
  }

  const preset = PRESET_AVATARS.find((p) => p.id === avatar?.id) || PRESET_AVATARS[0];
  const isFemale = preset.variant.startsWith('female');

  return (
    <div
      className={`${className} rounded-full flex items-center justify-center overflow-hidden select-none`}
      style={{ backgroundColor: preset.bg }}
      aria-label={`${name} avatar (${preset.label})`}
    >
      <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
        <circle cx="40" cy="40" r="40" fill={preset.bg} />
        <circle cx="40" cy="70" r="24" fill={preset.fg} opacity="0.9" />
        {isFemale && (
          <path
            d="M23 36c0-11 7.6-19 17-19s17 8 17 19v13c0 3-3 5-6 5H29c-3 0-6-2-6-5V36z"
            fill="#1E293B"
          />
        )}
        <circle cx="40" cy="34" r="13.5" fill="#F3C6A5" />
        {!isFemale ? (
          <path
            d="M26.5 32c0-8.5 6-14.5 13.5-14.5S53.5 23.5 53.5 32c-2.5-3.5-7-5-13.5-5s-11 1.5-13.5 5z"
            fill="#1E293B"
          />
        ) : (
          <path
            d="M26.5 31c1.5-7 7-11.5 13.5-11.5S52 24 53.5 31c-4-3-8.5-4.5-13.5-4.5S30.5 28 26.5 31z"
            fill="#1E293B"
          />
        )}
        <circle cx="35.2" cy="34" r="1.4" fill="#1E293B" />
        <circle cx="44.8" cy="34" r="1.4" fill="#1E293B" />
        <path
          d="M36 39.5c1.2 1.6 2.5 2.2 4 2.2s2.8-.6 4-2.2"
          fill="none"
          stroke="#9A3412"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="57" cy="22" r="5" fill={preset.accent} opacity="0.5" />
      </svg>
    </div>
  );
}
