export type StickerType =
  | 'santa-hat'
  | 'antlers'
  | 'red-nose'
  | 'holly-bow'
  | 'star-glasses'
  | 'candy-cane';

export type FrameType =
  | 'none'
  | 'candy-cane'
  | 'holly-pine'
  | 'snowflake-lace'
  | 'gingerbread';

export type TintType = 'none' | 'cocoa' | 'frost' | 'rosy' | 'vintage';

export type PaperType = 'classic' | 'blush' | 'pine';

export type DockTab = 'stickers' | 'frames' | 'tints';

export interface PlacedSticker {
  id: string;
  type: StickerType;
  /** Horizontal center position as percentage (0 - 100) */
  x: number;
  /** Vertical center position as percentage (0 - 100) */
  y: number;
  /** Size multiplier relative to base sticker dimension */
  scale: number;
}

export interface ShotSlot {
  src: string;
  alt: string;
  frame: FrameType;
  tintCss: string;
  stickers: PlacedSticker[];
  /** Optional symmetric crop ratio (0-0.15) to trim border edges on cover-fit */
  cropInset?: number;
  /** Whether gentle snowfall overlay was enabled when shot was captured */
  snow?: boolean;
}

export interface DemoPose {
  id: string;
  src: string;
  label: string;
  alt: string;
  cropInset?: number;
}

export interface TintOption {
  id: TintType;
  label: string;
  filterCss: string;
  swatchClass: string;
  swatchStyle?: { filter?: string };
}

export interface FrameOption {
  id: FrameType;
  label: string;
  previewClass: string;
}

export interface PaperOption {
  id: PaperType;
  label: string;
  surfaceClass: string;
  canvasHex: string;
}

export interface StickerOption {
  id: StickerType;
  label: string;
}
