import React from 'react';

interface WordIconProps {
  word: string;
  fallbackIcon: string;
  id?: string;
  size?: number;
  className?: string;
  numColor?: string;
}

const SVG_PROPS = {
  viewBox: '0 0 64 64',
  fill: 'none',
  xmlns: 'http://www.w3.org/2000/svg',
  'aria-hidden': true as const,
};

function renderCustomSvg(word: string, size: number): React.ReactNode | null {
  const key = word.trim().toLowerCase();
  const wh = {width: size, height: size};

  switch (key) {
    case 'agustus':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <rect x="8" y="12" width="48" height="44" rx="8" fill="#FFFFFF" stroke="#E11D48" strokeWidth="3" />
          <rect x="8" y="12" width="48" height="14" rx="6" fill="#E11D48" />
          <rect x="8" y="20" width="48" height="6" fill="#E11D48" />
          <rect x="19" y="6" width="5" height="12" rx="2.5" fill="#9F1239" />
          <rect x="40" y="6" width="5" height="12" rx="2.5" fill="#9F1239" />
          <text x="32" y="22.5" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="800" fontFamily="sans-serif">AGU</text>
          <rect x="19" y="31" width="26" height="9" rx="2" fill="#EF4444" stroke="#CBD5E1" strokeWidth="1" />
          <rect x="19" y="40" width="26" height="9" rx="2" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
          <text x="32" y="54" textAnchor="middle" fill="#64748B" fontSize="6" fontWeight="700" fontFamily="sans-serif">17</text>
        </svg>
      );

    case 'april':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <rect x="8" y="12" width="48" height="44" rx="8" fill="#FFFFFF" stroke="#0EA5E9" strokeWidth="3" />
          <rect x="8" y="12" width="48" height="14" rx="6" fill="#0EA5E9" />
          <rect x="8" y="20" width="48" height="6" fill="#0EA5E9" />
          <rect x="19" y="6" width="5" height="12" rx="2.5" fill="#0369A1" />
          <rect x="40" y="6" width="5" height="12" rx="2.5" fill="#0369A1" />
          <text x="32" y="22.5" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="800" fontFamily="sans-serif">APR</text>
          <circle cx="32" cy="40" r="7" fill="#F472B6" />
          <circle cx="24" cy="39" r="5" fill="#FBCFE8" />
          <circle cx="40" cy="39" r="5" fill="#FBCFE8" />
          <circle cx="32" cy="33" r="5" fill="#FBCFE8" />
          <circle cx="32" cy="46" r="5" fill="#FBCFE8" />
          <circle cx="32" cy="40" r="4" fill="#FACC15" />
        </svg>
      );

    case 'air putih':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <path d="M18 14H46L42 54H22L18 14Z" fill="#E0F2FE" stroke="#0284C7" strokeWidth="3" strokeLinejoin="round" />
          <path d="M20 26H44L41.5 52H22.5L20 26Z" fill="#38BDF8" fillOpacity="0.7" />
          <path d="M20 26Q26 23 32 26T44 26" stroke="#7DD3FC" strokeWidth="2.5" fill="none" />
          <ellipse cx="32" cy="14" rx="14" ry="3.5" fill="#F0F9FF" stroke="#0284C7" strokeWidth="2.5" />
          <path d="M25 32L26.5 46" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.8" />
          <circle cx="37" cy="37" r="2" fill="#FFFFFF" fillOpacity="0.85" />
          <circle cx="35" cy="44" r="1.5" fill="#FFFFFF" fillOpacity="0.85" />
        </svg>
      );

    case 'air terjun':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <rect x="6" y="10" width="22" height="36" rx="4" fill="#78716C" />
          <rect x="6" y="8" width="24" height="10" rx="5" fill="#22C55E" />
          <path d="M24 14H44V48H24V14Z" fill="#38BDF8" />
          <path d="M29 14V44M34 16V46M39 14V43" stroke="#E0F2FE" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="6 4" />
          <rect x="42" y="12" width="16" height="34" rx="4" fill="#57534E" />
          <rect x="40" y="8" width="18" height="10" rx="5" fill="#16A34A" />
          <ellipse cx="32" cy="50" rx="26" ry="8" fill="#0EA5E9" />
          <ellipse cx="32" cy="48" rx="14" ry="4" fill="#E0F2FE" />
          <circle cx="20" cy="49" r="3" fill="#FFFFFF" fillOpacity="0.8" />
          <circle cx="44" cy="49" r="3" fill="#FFFFFF" fillOpacity="0.8" />
        </svg>
      );

    case 'akar':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <rect x="4" y="28" width="56" height="30" rx="6" fill="#92400E" />
          <rect x="4" y="24" width="56" height="8" rx="4" fill="#22C55E" />
          <path d="M26 26V10C26 7 38 7 38 10V26H26Z" fill="#78350F" />
          <path d="M28 28C28 36 16 38 12 46M31 28C30 40 24 46 20 53M34 28C35 40 39 46 42 53M36 28C37 36 48 39 52 46" stroke="#FDE68A" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M18 39L12 41M45 39L52 42M27 45L32 49" stroke="#FDE68A" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="32" cy="10" rx="15" ry="7" fill="#16A34A" />
        </svg>
      );

    case 'alis':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <circle cx="32" cy="34" r="24" fill="#FDE68A" />
          <path d="M15 26Q22 19 30 24" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M34 24Q42 19 49 26" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />
          <ellipse cx="22.5" cy="34" rx="5.5" ry="4" fill="#FFFFFF" stroke="#451A03" strokeWidth="1.5" />
          <ellipse cx="41.5" cy="34" rx="5.5" ry="4" fill="#FFFFFF" stroke="#451A03" strokeWidth="1.5" />
          <circle cx="22.5" cy="34" r="2.2" fill="#1E293B" />
          <circle cx="41.5" cy="34" r="2.2" fill="#1E293B" />
          <path d="M26 45Q32 49 38 45" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M20 14L22 20M44 14L42 20" stroke="#E11D48" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'ambulans':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <rect x="6" y="20" width="38" height="26" rx="5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M44 26H52L58 35V46H44V26Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" strokeLinejoin="round" />
          <path d="M46 29H51L55 35H46V29Z" fill="#38BDF8" />
          <rect x="6" y="38" width="52" height="5" fill="#EF4444" />
          <rect x="21" y="24" width="6" height="12" rx="1" fill="#EF4444" />
          <rect x="18" y="27" width="12" height="6" rx="1" fill="#EF4444" />
          <rect x="26" y="13" width="8" height="7" rx="3" fill="#EF4444" />
          <path d="M30 8V11M22 11L24 13M38 11L36 13" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="19" cy="47" r="7" fill="#1E293B" />
          <circle cx="19" cy="47" r="3" fill="#CBD5E1" />
          <circle cx="48" cy="47" r="7" fill="#1E293B" />
          <circle cx="48" cy="47" r="3" fill="#CBD5E1" />
        </svg>
      );

    case 'anjing laut':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <path d="M12 46C14 34 24 22 36 22C46 22 50 32 48 44C46 48 16 50 12 46Z" fill="#64748B" />
          <circle cx="40" cy="24" r="11" fill="#94A3B8" />
          <ellipse cx="47" cy="26" rx="6" ry="4.5" fill="#E2E8F0" />
          <circle cx="50" cy="24" r="2.2" fill="#0F172A" />
          <circle cx="41" cy="20" r="2" fill="#0F172A" />
          <path d="M47 28L55 27M47 29L54 31" stroke="#334155" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M24 44L14 52L28 49Z" fill="#475569" />
          <path d="M34 38L44 48L32 46Z" fill="#475569" />
          <ellipse cx="32" cy="54" rx="26" ry="5" fill="#38BDF8" fillOpacity="0.45" />
        </svg>
      );

    case 'apotek':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <rect x="8" y="20" width="48" height="36" rx="5" fill="#ECFDF5" stroke="#059669" strokeWidth="3" />
          <rect x="5" y="12" width="54" height="12" rx="4" fill="#10B981" />
          <rect x="29" y="14" width="6" height="8" rx="1" fill="#FFFFFF" />
          <rect x="25" y="16" width="14" height="4" rx="1" fill="#FFFFFF" />
          <rect x="24" y="34" width="16" height="22" rx="2" fill="#A7F3D0" stroke="#059669" strokeWidth="2" />
          <rect x="12" y="30" width="9" height="11" rx="2" fill="#BAE6FD" stroke="#059669" strokeWidth="2" />
          <rect x="43" y="30" width="9" height="11" rx="2" fill="#BAE6FD" stroke="#059669" strokeWidth="2" />
          <rect x="16" y="46" width="5" height="6" rx="1" fill="#F43F5E" />
          <rect x="44" y="46" width="5" height="6" rx="1" fill="#3B82F6" />
        </svg>
      );

    case 'peta bintang':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <rect x="6" y="10" width="52" height="44" rx="8" fill="#1E1B4B" stroke="#818CF8" strokeWidth="3" />
          <path d="M16 42L26 24L38 34L48 18" stroke="#A5B4FC" strokeWidth="2" strokeDasharray="3 3" />
          <circle cx="16" cy="42" r="4" fill="#FACC15" />
          <circle cx="26" cy="24" r="3.5" fill="#FDE047" />
          <circle cx="38" cy="34" r="3" fill="#FACC15" />
          <circle cx="48" cy="18" r="4.5" fill="#FFFFFF" />
          <circle cx="18" cy="20" r="1.5" fill="#E0E7FF" />
          <circle cx="44" cy="44" r="1.8" fill="#E0E7FF" />
          <circle cx="30" cy="46" r="1.4" fill="#E0E7FF" />
        </svg>
      );

    case 'asap':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <rect x="14" y="36" width="16" height="22" rx="2" fill="#9A3412" />
          <rect x="11" y="33" width="22" height="5" rx="2" fill="#7C2D12" />
          <circle cx="24" cy="27" r="7" fill="#CBD5E1" />
          <circle cx="32" cy="22" r="9" fill="#94A3B8" fillOpacity="0.85" />
          <circle cx="43" cy="18" r="10" fill="#CBD5E1" />
          <circle cx="48" cy="26" r="6" fill="#E2E8F0" />
          <circle cx="36" cy="12" r="6" fill="#E2E8F0" />
        </svg>
      );

    case 'asam':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <circle cx="32" cy="34" r="21" fill="#FACC15" stroke="#CA8A04" strokeWidth="3" />
          <circle cx="32" cy="34" r="16" fill="#FEF08A" />
          <path d="M21 29L27 32L21 35M43 29L37 32L43 35" stroke="#713F12" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M25 42Q28 39 32 42T39 42" stroke="#713F12" strokeWidth="3" strokeLinecap="round" />
          <path d="M32 10C36 6 43 8 42 14C37 15 33 13 32 10Z" fill="#22C55E" />
          <circle cx="14" cy="18" r="3" fill="#38BDF8" />
        </svg>
      );

    case 'ayunan':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <path d="M10 54L22 14H42L54 54" stroke="#F59E0B" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M22 14L18 54M42 14L46 54" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
          <path d="M28 14L26 40M36 14L38 40" stroke="#475569" strokeWidth="2.5" />
          <rect x="21" y="39" width="22" height="6" rx="3" fill="#EF4444" />
          <rect x="6" y="52" width="52" height="5" rx="2.5" fill="#22C55E" />
        </svg>
      );

    case 'bahu':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <circle cx="32" cy="18" r="10" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
          <path d="M14 54V42C14 33 20 30 32 30C44 30 50 33 50 42V54H14Z" fill="#38BDF8" stroke="#0284C7" strokeWidth="2.5" />
          <circle cx="18" cy="36" r="5" fill="#F43F5E" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="46" cy="36" r="5" fill="#F43F5E" stroke="#FFFFFF" strokeWidth="2" />
          <path d="M9 28L14 33M55 28L50 33" stroke="#E11D48" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'bajaj':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <path d="M12 22C14 14 22 12 36 12C44 12 48 16 48 22H12Z" fill="#1E293B" />
          <path d="M12 22H48L52 44H12V22Z" fill="#F97316" stroke="#C2410C" strokeWidth="2" />
          <rect x="16" y="25" width="16" height="10" rx="2" fill="#BAE6FD" />
          <rect x="35" y="25" width="10" height="10" rx="2" fill="#BAE6FD" />
          <circle cx="20" cy="46" r="6.5" fill="#1E293B" />
          <circle cx="20" cy="46" r="2.8" fill="#CBD5E1" />
          <circle cx="46" cy="46" r="6.5" fill="#1E293B" />
          <circle cx="46" cy="46" r="2.8" fill="#CBD5E1" />
          <circle cx="51" cy="38" r="2.5" fill="#FEF08A" />
        </svg>
      );

    case 'baju renang':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <path d="M21 10H26L27 22H37L38 10H43L46 28C46 38 42 48 39 54H35C35 48 33 44 32 44C31 44 29 48 29 54H25C22 48 18 38 18 28L21 10Z" fill="#EC4899" stroke="#BE185D" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M19 31H45M19 37H45" stroke="#FDE047" strokeWidth="3" />
          <circle cx="32" cy="27" r="3" fill="#FFFFFF" />
        </svg>
      );

    case 'baju tidur':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <path d="M18 14L26 10H38L46 14L53 26L45 30L42 24V40H22V24L19 30L11 26L18 14Z" fill="#A5B4FC" stroke="#4F46E5" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M22 40H42V55H34V45H30V55H22V40Z" fill="#818CF8" stroke="#4F46E5" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="28" cy="22" r="2" fill="#FEF08A" />
          <circle cx="37" cy="28" r="2" fill="#FEF08A" />
          <circle cx="28" cy="34" r="2" fill="#FEF08A" />
          <circle cx="37" cy="48" r="1.8" fill="#FEF08A" />
        </svg>
      );

    case 'balap':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <rect x="8" y="34" width="48" height="13" rx="6" fill="#EF4444" stroke="#B91C1C" strokeWidth="2" />
          <path d="M18 34L24 23H39L45 34H18Z" fill="#F87171" stroke="#B91C1C" strokeWidth="2" strokeLinejoin="round" />
          <rect x="26" y="25" width="12" height="7" rx="2" fill="#E0F2FE" />
          <path d="M5 14V26M5 14H15V22H5" stroke="#1E293B" strokeWidth="2" fill="#FFFFFF" />
          <rect x="5" y="14" width="5" height="4" fill="#1E293B" />
          <rect x="10" y="18" width="5" height="4" fill="#1E293B" />
          <circle cx="20" cy="48" r="6.5" fill="#1E293B" />
          <circle cx="20" cy="48" r="2.5" fill="#FACC15" />
          <circle cx="44" cy="48" r="6.5" fill="#1E293B" />
          <circle cx="44" cy="48" r="2.5" fill="#FACC15" />
        </svg>
      );

    case 'balok':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <rect x="10" y="34" width="21" height="21" rx="4" fill="#EF4444" stroke="#B91C1C" strokeWidth="2.5" />
          <rect x="33" y="34" width="21" height="21" rx="4" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="2.5" />
          <rect x="21" y="11" width="22" height="22" rx="4" fill="#FACC15" stroke="#CA8A04" strokeWidth="2.5" />
          <text x="32" y="27" textAnchor="middle" fill="#713F12" fontSize="13" fontWeight="800" fontFamily="sans-serif">A</text>
          <text x="20.5" y="49.5" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="800" fontFamily="sans-serif">B</text>
          <text x="43.5" y="49.5" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="800" fontFamily="sans-serif">C</text>
        </svg>
      );

    case 'bambu':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <rect x="16" y="10" width="9" height="46" rx="3" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
          <path d="M16 24H25M16 38H25" stroke="#14532D" strokeWidth="2.5" />
          <rect x="34" y="16" width="9" height="40" rx="3" fill="#4ADE80" stroke="#15803D" strokeWidth="2" />
          <path d="M34 30H43M34 44H43" stroke="#14532D" strokeWidth="2.5" />
          <path d="M25 18C30 12 36 10 38 14C34 18 29 19 25 18Z" fill="#16A34A" />
          <path d="M16 32C11 26 7 25 6 29C10 33 13 33 16 32Z" fill="#16A34A" />
          <path d="M43 26C49 20 55 20 56 24C52 28 47 28 43 26Z" fill="#16A34A" />
        </svg>
      );

    case 'bandara':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <rect x="10" y="34" width="44" height="20" rx="3" fill="#E2E8F0" stroke="#475569" strokeWidth="2.5" />
          <rect x="16" y="39" width="32" height="9" rx="2" fill="#38BDF8" />
          <rect x="40" y="14" width="10" height="20" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
          <rect x="36" y="8" width="18" height="8" rx="2" fill="#0EA5E9" stroke="#0369A1" strokeWidth="2" />
          <path d="M8 22L28 16L22 12L25 11L33 15L38 14C40 14 40 17 38 18L33 19L29 26L26 26L28 20L10 25L8 22Z" fill="#F97316" />
        </svg>
      );

    case 'bantal':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <path d="M12 18C18 14 46 14 52 18C56 24 56 40 52 46C46 50 18 50 12 46C8 40 8 24 12 18Z" fill="#E0F2FE" stroke="#0EA5E9" strokeWidth="3" />
          <path d="M18 23C24 20 40 20 46 23" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M18 41C24 44 40 44 46 41" stroke="#BAE6FD" strokeWidth="3" strokeLinecap="round" />
          <circle cx="24" cy="32" r="2.2" fill="#38BDF8" />
          <circle cx="40" cy="32" r="2.2" fill="#38BDF8" />
        </svg>
      );

    case 'banyak':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <circle cx="18" cy="24" r="6" fill="#EF4444" />
          <circle cx="30" cy="20" r="6" fill="#FACC15" />
          <circle cx="42" cy="23" r="6" fill="#22C55E" />
          <circle cx="24" cy="31" r="6" fill="#3B82F6" />
          <circle cx="36" cy="31" r="6" fill="#EC4899" />
          <circle cx="48" cy="31" r="6" fill="#F97316" />
          <circle cx="14" cy="34" r="5" fill="#8B5CF6" />
          <path d="M10 38H54L49 54H15L10 38Z" fill="#D97706" stroke="#92400E" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M20 38V54M32 38V54M44 38V54" stroke="#92400E" strokeWidth="2" />
        </svg>
      );

    case 'barat':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <circle cx="32" cy="32" r="24" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="3" />
          <path d="M32 14L36 28L32 24L28 28L32 14Z" fill="#CBD5E1" />
          <path d="M32 50L36 36L32 40L28 36L32 50Z" fill="#CBD5E1" />
          <path d="M50 32L36 28L40 32L36 36L50 32Z" fill="#CBD5E1" />
          <path d="M10 32L28 25L24 32L28 39L10 32Z" fill="#EF4444" stroke="#B91C1C" strokeWidth="2" />
          <circle cx="32" cy="32" r="4" fill="#1E293B" />
          <text x="32" y="13" textAnchor="middle" fill="#94A3B8" fontSize="6" fontWeight="800" fontFamily="sans-serif">U</text>
          <text x="32" y="55" textAnchor="middle" fill="#94A3B8" fontSize="6" fontWeight="800" fontFamily="sans-serif">S</text>
          <text x="53" y="34" textAnchor="middle" fill="#94A3B8" fontSize="6" fontWeight="800" fontFamily="sans-serif">T</text>
          <rect x="4" y="2" width="16" height="12" rx="4" fill="#EF4444" />
          <text x="12" y="11" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="800" fontFamily="sans-serif">B</text>
        </svg>
      );

    case 'baru':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <rect x="14" y="26" width="36" height="28" rx="4" fill="#38BDF8" stroke="#0284C7" strokeWidth="2.5" />
          <rect x="11" y="19" width="42" height="9" rx="3" fill="#0EA5E9" stroke="#0284C7" strokeWidth="2.5" />
          <rect x="29" y="19" width="6" height="35" fill="#FACC15" />
          <path d="M32 19C26 10 18 12 22 19H32ZM32 19C38 10 46 12 42 19H32Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.5" />
          <path d="M52 10L53.5 14L57.5 15.5L53.5 17L52 21L50.5 17L46.5 15.5L50.5 14L52 10Z" fill="#FACC15" />
          <path d="M12 10L13 13L16 14L13 15L12 18L11 15L8 14L11 13L12 10Z" fill="#F43F5E" />
        </svg>
      );

    case 'basah':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <path d="M14 28C16 14 48 14 50 28H14Z" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="2.5" />
          <path d="M32 28V48C32 52 26 52 26 48" stroke="#1D4ED8" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M18 37C18 37 14 43 14 46C14 48.2 15.8 50 18 50C20.2 50 22 48.2 22 46C22 43 18 37 18 37Z" fill="#38BDF8" />
          <path d="M46 35C46 35 42 41 42 44C42 46.2 43.8 48 46 48C48.2 48 50 46.2 50 44C50 41 46 35 46 35Z" fill="#38BDF8" />
          <path d="M22 10L19 16M33 8L30 14M44 10L41 16" stroke="#0EA5E9" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'batang':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <ellipse cx="32" cy="14" rx="22" ry="10" fill="#22C55E" />
          <rect x="24" y="20" width="16" height="34" rx="3" fill="#92400E" stroke="#451A03" strokeWidth="2.5" />
          <path d="M24 38L16 30M40 34L48 26" stroke="#92400E" strokeWidth="4" strokeLinecap="round" />
          <path d="M29 26V48M35 30V50" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="32" cy="54" rx="20" ry="4" fill="#16A34A" />
        </svg>
      );

    case 'batik':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <rect x="8" y="8" width="48" height="48" rx="6" fill="#78350F" stroke="#F59E0B" strokeWidth="3" />
          <circle cx="22" cy="22" r="7" fill="#FDE68A" />
          <circle cx="42" cy="22" r="7" fill="#FDE68A" />
          <circle cx="22" cy="42" r="7" fill="#FDE68A" />
          <circle cx="42" cy="42" r="7" fill="#FDE68A" />
          <circle cx="32" cy="32" r="8" fill="#D97706" />
          <circle cx="32" cy="32" r="3.5" fill="#FEF3C7" />
          <circle cx="22" cy="22" r="2.5" fill="#92400E" />
          <circle cx="42" cy="22" r="2.5" fill="#92400E" />
          <circle cx="22" cy="42" r="2.5" fill="#92400E" />
          <circle cx="42" cy="42" r="2.5" fill="#92400E" />
        </svg>
      );

    case 'batu':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <path d="M8 46C8 34 16 24 28 24C39 24 46 34 46 46C46 50 40 52 27 52C14 52 8 50 8 46Z" fill="#94A3B8" stroke="#475569" strokeWidth="2.5" />
          <path d="M30 48C30 39 36 33 45 33C53 33 58 39 58 48C58 51 54 53 44 53C34 53 30 51 30 48Z" fill="#64748B" stroke="#334155" strokeWidth="2.5" />
          <path d="M16 34C20 29 27 28 32 30" stroke="#E2E8F0" strokeWidth="3" strokeLinecap="round" />
          <path d="M38 40C41 37 46 37 49 38" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'bawang':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <path d="M24 20C24 14 28 8 28 8C28 8 32 14 32 20" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" />
          <path d="M28 18C16 22 10 32 12 42C14 50 22 54 28 54C34 54 42 50 44 42C46 32 40 22 28 18Z" fill="#C026D3" stroke="#86198F" strokeWidth="2.5" />
          <path d="M28 20C22 28 20 38 22 50M28 20C34 28 36 38 34 50" stroke="#F0ABFC" strokeWidth="2" strokeLinecap="round" />
          <path d="M44 26C36 29 33 36 34 44C35 50 40 53 45 53C50 53 55 50 56 44C57 36 52 29 44 26Z" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
        </svg>
      );

    case 'becak':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <path d="M10 24C12 15 24 13 36 15L38 24H10Z" fill="#0EA5E9" stroke="#0369A1" strokeWidth="2" />
          <path d="M12 24H36V42H12V24Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" />
          <rect x="16" y="29" width="16" height="8" rx="2" fill="#FDE047" />
          <path d="M36 36H48L44 24H38" stroke="#334155" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="18" cy="46" r="7" fill="none" stroke="#1E293B" strokeWidth="3.5" />
          <circle cx="48" cy="46" r="7" fill="none" stroke="#1E293B" strokeWidth="3.5" />
          <circle cx="18" cy="46" r="2" fill="#1E293B" />
          <circle cx="48" cy="46" r="2" fill="#1E293B" />
        </svg>
      );

    case 'belakang':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <circle cx="42" cy="24" r="12" fill="#F43F5E" stroke="#BE123C" strokeWidth="2.5" />
          <rect x="12" y="26" width="32" height="28" rx="5" fill="#FDE68A" stroke="#D97706" strokeWidth="3" />
          <path d="M12 36H44" stroke="#D97706" strokeWidth="2" />
          <path d="M48 10L44 16M54 14L49 19" stroke="#E11D48" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'belimbing':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <path d="M32 7L39 22L55 24L43 36L46 53L32 45L18 53L21 36L9 24L25 22L32 7Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M32 16L36.5 26L47 27L39 35L41 46L32 40.5L23 46L25 35L17 27L27.5 26L32 16Z" fill="#FEF08A" />
          <circle cx="32" cy="30" r="2" fill="#92400E" />
          <circle cx="28" cy="35" r="1.7" fill="#92400E" />
          <circle cx="36" cy="35" r="1.7" fill="#92400E" />
        </svg>
      );

    case 'belut':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <rect x="4" y="10" width="56" height="44" rx="10" fill="#BAE6FD" />
          <path d="M10 38C18 18 26 48 34 26C42 10 48 28 54 32" stroke="#78350F" strokeWidth="10" strokeLinecap="round" />
          <path d="M10 38C18 18 26 48 34 26C42 10 48 28 54 32" stroke="#A16207" strokeWidth="5" strokeLinecap="round" />
          <circle cx="52" cy="30" r="2" fill="#FFFFFF" />
          <circle cx="52.6" cy="30" r="1" fill="#0F172A" />
          <path d="M12 46Q22 42 32 46T52 46" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'benci':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <circle cx="32" cy="32" r="24" fill="#FCA5A5" stroke="#DC2626" strokeWidth="3" />
          <path d="M19 25L27 29M45 25L37 29" stroke="#7F1D1D" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="23" cy="33" r="2.5" fill="#7F1D1D" />
          <circle cx="41" cy="33" r="2.5" fill="#7F1D1D" />
          <path d="M22 45Q32 37 42 45" stroke="#7F1D1D" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'bengkel':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <rect x="8" y="22" width="48" height="34" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="3" />
          <rect x="5" y="14" width="54" height="10" rx="4" fill="#F97316" />
          <rect x="18" y="32" width="28" height="24" rx="2" fill="#94A3B8" stroke="#475569" strokeWidth="2" />
          <path d="M18 39H46M18 46H46" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M26 24L38 12" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
          <circle cx="39" cy="11" r="4" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2" />
        </svg>
      );

    case 'berani':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <path d="M32 6L52 14V30C52 44 43 52 32 58C21 52 12 44 12 30V14L32 6Z" fill="#0EA5E9" stroke="#0369A1" strokeWidth="3" strokeLinejoin="round" />
          <path d="M32 16L36 26L47 27L38.5 34L41 45L32 39L23 45L25.5 34L17 27L28 26L32 16Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );

    case 'berat':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <path d="M23 21C23 14 41 14 41 21" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
          <path d="M14 22H50L55 52H9L14 22Z" fill="#334155" stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
          <text x="32" y="42" textAnchor="middle" fill="#FACC15" fontSize="12" fontWeight="800" fontFamily="sans-serif">KG</text>
          <path d="M52 24V12M48 16L52 12L56 16" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" transform="rotate(180 52 18)" />
        </svg>
      );

    case 'berbagi':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <circle cx="20" cy="24" r="9" fill="#FDE68A" />
          <circle cx="44" cy="24" r="9" fill="#FBCFE8" />
          <path d="M10 52V40C10 35 16 33 20 33C24 33 28 36 28 40V52" fill="#38BDF8" />
          <path d="M36 52V40C36 36 40 33 44 33C48 33 54 35 54 40V52" fill="#EC4899" />
          <path d="M32 42L24 34C21 31 25 26 29 29L32 32L35 29C39 26 43 31 40 34L32 42Z" fill="#EF4444" />
        </svg>
      );

    case 'berdiri':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <circle cx="32" cy="14" r="8" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
          <path d="M24 26H40L42 40H22L24 26Z" fill="#10B981" stroke="#059669" strokeWidth="2" />
          <path d="M24 28L16 38M40 28L48 38" stroke="#FDE68A" strokeWidth="4" strokeLinecap="round" />
          <path d="M28 40V54M36 40V54" stroke="#1E3A8A" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="23" y="53" width="8" height="4" rx="2" fill="#1E293B" />
          <rect x="33" y="53" width="8" height="4" rx="2" fill="#1E293B" />
        </svg>
      );

    case 'bersih':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <circle cx="32" cy="34" r="20" fill="#FFFFFF" stroke="#0EA5E9" strokeWidth="3" />
          <circle cx="32" cy="34" r="13" fill="#E0F2FE" />
          <path d="M16 14L18 19L23 21L18 23L16 28L14 23L9 21L14 19L16 14Z" fill="#FACC15" />
          <path d="M48 16L49.5 19.5L53 21L49.5 22.5L48 26L46.5 22.5L43 21L46.5 19.5L48 16Z" fill="#38BDF8" />
          <circle cx="48" cy="45" r="4" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.5" />
          <circle cx="24" cy="29" r="3" fill="#FFFFFF" />
        </svg>
      );

    case 'besar':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <circle cx="40" cy="32" r="18" fill="#10B981" stroke="#047857" strokeWidth="3" />
          <circle cx="13" cy="42" r="6" fill="#94A3B8" stroke="#475569" strokeWidth="2" />
          <path d="M40 20V44M28 32H52" stroke="#D1FAE5" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.8" />
          <path d="M13 28V16M9 20L13 16L17 20" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'besar hati':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <circle cx="32" cy="32" r="24" fill="#FFE4E6" />
          <path d="M32 48L15 31C9 25 14 14 23 16C27 17 30 20 32 23C34 20 37 17 41 16C50 14 55 25 49 31L32 48Z" fill="#F43F5E" stroke="#BE123C" strokeWidth="2.5" />
          <path d="M20 24C21 21 24 20 26 21" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'besok':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <rect x="6" y="16" width="24" height="32" rx="5" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" />
          <text x="18" y="36" textAnchor="middle" fill="#64748B" fontSize="9" fontWeight="800" fontFamily="sans-serif">INI</text>
          <path d="M28 32H38M34 27L39 32L34 37" stroke="#0284C7" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="34" y="14" width="24" height="36" rx="5" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="3" />
          <circle cx="46" cy="28" r="5" fill="#F59E0B" />
          <text x="46" y="44" textAnchor="middle" fill="#B45309" fontSize="7" fontWeight="800" fontFamily="sans-serif">BESOK</text>
        </svg>
      );

    case 'bintang laut':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <rect x="4" y="6" width="56" height="52" rx="12" fill="#E0F2FE" />
          <path d="M32 10L38 25L55 26L42 37L46 53L32 44L18 53L22 37L9 26L26 25L32 10Z" fill="#FB7185" stroke="#E11D48" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="32" cy="24" r="2" fill="#FFE4E6" />
          <circle cx="32" cy="34" r="2.2" fill="#FFE4E6" />
          <circle cx="24" cy="30" r="1.8" fill="#FFE4E6" />
          <circle cx="40" cy="30" r="1.8" fill="#FFE4E6" />
          <circle cx="28" cy="41" r="1.5" fill="#FFE4E6" />
          <circle cx="36" cy="41" r="1.5" fill="#FFE4E6" />
        </svg>
      );

    case 'boneka':
      return (
        <svg {...SVG_PROPS} {...wh}>
          <circle cx="19" cy="18" r="7" fill="#EC4899" stroke="#BE185D" strokeWidth="2" />
          <circle cx="45" cy="18" r="7" fill="#EC4899" stroke="#BE185D" strokeWidth="2" />
          <circle cx="32" cy="24" r="13" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" />
          <circle cx="27" cy="23" r="2" fill="#1E293B" />
          <circle cx="37" cy="23" r="2" fill="#1E293B" />
          <circle cx="23" cy="28" r="2.2" fill="#FDA4AF" />
          <circle cx="41" cy="28" r="2.2" fill="#FDA4AF" />
          <path d="M28 29Q32 33 36 29" stroke="#B45309" strokeWidth="2" strokeLinecap="round" />
          <path d="M24 37H40L48 54H16L24 37Z" fill="#F472B6" stroke="#BE185D" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M28 37L32 42L36 37" fill="#FACC15" />
        </svg>
      );

    default:
      return null;
  }
}

export const HAS_CUSTOM_WORD_SVG = (word: string): boolean => {
  return renderCustomSvg(word, 24) !== null;
};

export const WordIcon: React.FC<WordIconProps> = ({
  word,
  fallbackIcon,
  id,
  size = 48,
  className = '',
  numColor,
}) => {
  if (id && id.startsWith('num_')) {
    return (
      <span
        className={`font-display font-bold tabular-nums leading-none ${className}`}
        style={{
          fontSize: fallbackIcon.length >= 3 ? Math.round(size * 0.56) : Math.round(size * 0.72),
          color: numColor,
        }}
      >
        {fallbackIcon}
      </span>
    );
  }

  const custom = renderCustomSvg(word, size);
  if (custom) {
    return <span className={`inline-flex items-center justify-center ${className}`}>{custom}</span>;
  }

  return (
    <span
      className={`inline-flex items-center justify-center leading-none ${className}`}
      style={{fontSize: Math.round(size * 0.85)}}
    >
      {fallbackIcon}
    </span>
  );
};
