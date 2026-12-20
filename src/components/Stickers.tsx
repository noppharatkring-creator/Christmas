import type { StickerType } from '../types/booth';

interface StickerGraphicProps {
  type: StickerType;
  className?: string;
}

export function StickerGraphic({ type, className = 'w-full h-full' }: StickerGraphicProps) {
  switch (type) {
    case 'santa-hat':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M14 42C16 24 28 14 44 16C48 22 46 34 48 42H14Z" fill="#B8293D" />
          <circle cx="48" cy="18" r="6" fill="#FFFFFF" stroke="#D9C0C5" strokeWidth="2" />
          <rect x="10" y="38" width="42" height="10" rx="5" fill="#FFFFFF" stroke="#D9C0C5" strokeWidth="2" />
        </svg>
      );
    case 'antlers':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path
            d="M18 46C18 32 14 22 10 14M15 26L8 24M17 34L23 30"
            stroke="#7A4B2A"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M46 46C46 32 50 22 54 14M49 26L56 24M47 34L41 30"
            stroke="#7A4B2A"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path d="M16 46H48" stroke="#7D2948" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'red-nose':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="14" fill="#B8293D" />
          <ellipse cx="27" cy="27" rx="4" ry="2.5" transform="rotate(-25 27 27)" fill="#FFD9E1" />
        </svg>
      );
    case 'holly-bow':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M14 26C10 20 20 14 28 24C22 30 18 32 14 26Z" fill="#356851" />
          <path d="M50 26C54 20 44 14 36 24C42 30 46 32 50 26Z" fill="#356851" />
          <circle cx="32" cy="26" r="5" fill="#7D2948" />
          <circle cx="27" cy="32" r="4" fill="#B8293D" />
          <circle cx="37" cy="32" r="4" fill="#B8293D" />
        </svg>
      );
    case 'star-glasses':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <polygon
            points="18,22 21,29 28,29 22,34 24,41 18,37 12,41 14,34 8,29 15,29"
            fill="#FFF0F2"
            stroke="#7D2948"
            strokeWidth="2.5"
          />
          <polygon
            points="46,22 49,29 56,29 50,34 52,41 46,37 40,41 42,34 36,29 43,29"
            fill="#FFF0F2"
            stroke="#7D2948"
            strokeWidth="2.5"
          />
          <path d="M27 31H37" stroke="#7D2948" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'candy-cane':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M26 24C26 16 38 16 38 24V48" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" />
          <path
            d="M26 24C26 16 38 16 38 24V48"
            stroke="#B8293D"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray="6 6"
          />
        </svg>
      );
  }
}

export function HollyCornerSvg({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M12 28C10 18 18 10 28 12C24 20 20 24 12 28Z" fill="#356851" />
      <path d="M28 12C38 10 46 18 44 28C36 24 32 20 28 12Z" fill="#1B503B" />
      <circle cx="24" cy="24" r="4.5" fill="#7D2948" />
      <circle cx="31" cy="21" r="4" fill="#B8293D" />
      <circle cx="27" cy="30" r="4" fill="#7D2948" />
    </svg>
  );
}
