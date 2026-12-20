import type {
  DemoPose,
  FrameOption,
  PaperOption,
  ShotSlot,
  StickerOption,
  TintOption,
} from '../types/booth';

export const DEMO_POSES: DemoPose[] = [
  {
    id: 'pose-1',
    src: '/src/assets/images/booth_sample_1_1797737340066.jpg',
    label: 'Demo Pose 1',
    alt: 'Two smiling friends in cozy burgundy and cream sweaters holding a tiny wrapped present',
  },
  {
    id: 'pose-2',
    src: '/src/assets/images/booth_sample_2_1797737339172.jpg',
    label: 'Demo Pose 2',
    alt: 'Cheerful couple in pine green and cream scarves making peace signs in front of holiday lights',
    // Trim the outer wooden frame present in the generated portrait
    cropInset: 0.06,
  },
  {
    id: 'pose-3',
    src: '/src/assets/images/booth_sample_3_1797737339792.jpg',
    label: 'Demo Pose 3',
    alt: 'Smiling woman in a cream turtleneck winking cheerfully while holding a mug of hot cocoa',
  },
];

export const STICKER_OPTIONS: StickerOption[] = [
  { id: 'santa-hat', label: 'Santa Hat' },
  { id: 'antlers', label: 'Antlers' },
  { id: 'red-nose', label: 'Rudolph' },
  { id: 'holly-bow', label: 'Holly Bow' },
  { id: 'star-glasses', label: 'Star Shades' },
  { id: 'candy-cane', label: 'Candy Cane' },
];

export const FRAME_OPTIONS: FrameOption[] = [
  { id: 'none', label: 'Clean', previewClass: 'border border-outline-variant' },
  { id: 'candy-cane', label: 'Candy Cane', previewClass: 'strip-frame-candy-cane' },
  { id: 'holly-pine', label: 'Holly Pine', previewClass: 'strip-frame-holly-pine' },
  { id: 'snowflake-lace', label: 'Snow Lace', previewClass: 'strip-frame-snowflake-lace' },
  { id: 'gingerbread', label: 'Gingerbread', previewClass: 'strip-frame-gingerbread' },
];

export const TINT_OPTIONS: TintOption[] = [
  {
    id: 'none',
    label: 'Natural',
    filterCss: 'none',
    swatchClass: 'bg-surface-container border border-outline-variant/60',
  },
  {
    id: 'cocoa',
    label: 'Warm Cocoa',
    filterCss: 'sepia(0.28) saturate(1.25) brightness(1.03)',
    swatchClass: 'bg-surface-variant',
    swatchStyle: { filter: 'sepia(0.35) saturate(1.3)' },
  },
  {
    id: 'frost',
    label: 'Frosted Mint',
    filterCss: 'contrast(1.06) brightness(1.06) hue-rotate(-10deg) saturate(0.9)',
    swatchClass: 'bg-secondary-container',
  },
  {
    id: 'rosy',
    label: 'Rosy Glow',
    filterCss: 'saturate(1.2) contrast(1.04) brightness(1.05)',
    swatchClass: 'bg-primary-container/25',
  },
  {
    id: 'vintage',
    label: 'Vintage 90s',
    filterCss: 'grayscale(0.25) contrast(1.15) sepia(0.18)',
    swatchClass: 'bg-surface-dim',
  },
];

export const PAPER_OPTIONS: PaperOption[] = [
  {
    id: 'classic',
    label: 'Classic White',
    surfaceClass: 'bg-surface-container-lowest',
    canvasHex: '#FFFFFF',
  },
  {
    id: 'blush',
    label: 'Blush Sugar',
    surfaceClass: 'bg-surface-container-low',
    canvasHex: '#FFF0F2',
  },
  {
    id: 'pine',
    label: 'Sage Pine',
    surfaceClass: 'bg-secondary-container',
    canvasHex: '#B8EFD2',
  },
];

export const NOTE_PRESETS: string[] = [
  'Merry & Bright!',
  'Sleigh All Day',
  'Warm Winter Wishes',
];

export const INITIAL_STICKERS = [
  { id: 'init-1', type: 'santa-hat' as const, x: 50, y: 18, scale: 1 },
  { id: 'init-2', type: 'holly-bow' as const, x: 82, y: 78, scale: 1 },
];

export function createDefaultSlots(): ShotSlot[] {
  return DEMO_POSES.map((pose) => ({
    src: pose.src,
    alt: pose.alt,
    frame: 'none',
    tintCss: 'none',
    stickers: [],
    cropInset: pose.cropInset,
    snow: false,
  }));
}
