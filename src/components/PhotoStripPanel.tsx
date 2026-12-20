import { Printer, RotateCcw } from 'lucide-react';
import { NOTE_PRESETS, PAPER_OPTIONS } from '../data/boothConfig';
import type { PaperType, ShotSlot } from '../types/booth';
import { HollyCornerSvg, StickerGraphic } from './Stickers';

interface PhotoStripPanelProps {
  slots: ShotSlot[];
  nextSlot: number;
  paper: PaperType;
  note: string;
  isBusy: boolean;
  onSelectPaper: (paper: PaperType) => void;
  onNoteChange: (note: string) => void;
  onRetakeSlot: (slotIndex: number) => void;
  onResetStrip: () => void;
  onOpenPrintModal: () => void;
}

const STRIP_FRAME_CLASS: Record<ShotSlot['frame'], string> = {
  none: '',
  'candy-cane': 'strip-frame-candy-cane',
  'holly-pine': 'strip-frame-holly-pine',
  'snowflake-lace': 'strip-frame-snowflake-lace',
  gingerbread: 'strip-frame-gingerbread',
};

export function PhotoStripPanel({
  slots,
  nextSlot,
  paper,
  note,
  isBusy,
  onSelectPaper,
  onNoteChange,
  onRetakeSlot,
  onResetStrip,
  onOpenPrintModal,
}: PhotoStripPanelProps) {
  const activePaper = PAPER_OPTIONS.find((p) => p.id === paper) ?? PAPER_OPTIONS[0];
  const displayNote = note.trim() || 'Happy Holidays!';

  return (
    <aside className="lg:col-span-5 flex flex-col gap-4" aria-label="Print-Ready 3-Shot Photo Strip">
      <div className="p-6 rounded-lg bg-surface-container-low border border-outline-variant flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-headline text-[22px] leading-[28px] font-semibold text-on-surface">
              3-Shot Print Strip
            </h2>
            <p className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-variant mt-0.5">
              Click any frame to retake that shot
            </p>
          </div>
          <button
            type="button"
            onClick={onResetStrip}
            disabled={isBusy}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-surface-container-lowest text-on-surface-variant border border-outline-variant hover:bg-surface-container-high hover:text-on-surface disabled:opacity-50 text-[12px] leading-[16px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        {/* Strip Paper Theme Selector */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[12px] leading-[16px] font-medium text-on-surface-variant mr-1">
            Paper:
          </span>
          {PAPER_OPTIONS.map((option) => {
            const isSelected = paper === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectPaper(option.id)}
                className={`px-3 py-1 rounded-full text-[12px] leading-[16px] font-medium border whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary cursor-pointer ${
                  isSelected
                    ? 'bg-secondary-container text-on-secondary-container border-secondary'
                    : 'bg-surface-container-lowest text-on-surface border-outline-variant hover:bg-surface-container-high'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {/* Physical 3-Shot Strip Card */}
        <div className="flex justify-center py-1">
          <article
            className={`w-72 p-4 rounded text-on-surface border border-outline-variant shadow-md flex flex-col gap-2.5 transition-colors duration-150 ${activePaper.surfaceClass}`}
          >
            {/* Strip Top Stamp */}
            <header className="flex items-center justify-between pb-2 border-b border-outline-variant">
              <span className="font-headline text-[14px] leading-[18px] font-bold text-primary">
                North Pole Snap
              </span>
              <span className="font-mono text-[11px] leading-[14px] tracking-[0.4px] font-medium text-on-surface-variant tabular-nums">
                DEC 2026
              </span>
            </header>

            {/* 3 Vertical Shot Slots */}
            <div className="flex flex-col gap-2.5">
              {slots.map((slot, idx) => {
                const isNext = idx === nextSlot;
                const scaleStyle = slot.cropInset
                  ? { transform: `scale(${1 / (1 - slot.cropInset * 2)})` }
                  : undefined;

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isBusy}
                    onClick={() => onRetakeSlot(idx)}
                    aria-label={`Retake shot ${idx + 1}`}
                    className={`group relative w-full aspect-[4/3] rounded-sm overflow-hidden bg-surface-container text-left transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-wait cursor-pointer ${
                      isNext
                        ? 'ring-2 ring-primary ring-offset-1 ring-offset-transparent border border-primary'
                        : 'border border-outline-variant'
                    }`}
                  >
                    <img
                      src={slot.src}
                      alt={slot.alt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                      style={{
                        filter: slot.tintCss !== 'none' ? slot.tintCss : undefined,
                        ...scaleStyle,
                      }}
                    />

                    {/* Subtle Snow Specks if captured with snow */}
                    {slot.snow && (
                      <div className="absolute inset-0 pointer-events-none">
                        {Array.from({ length: 12 }).map((_, i) => (
                          <span
                            key={i}
                            className="absolute rounded-full bg-surface-container-lowest/85"
                            style={{
                              width: `${2 + (i % 3)}px`,
                              height: `${2 + (i % 3)}px`,
                              left: `${((i * 29 + 7) % 90) + 5}%`,
                              top: `${((i * 41 + 9) % 86) + 7}%`,
                            }}
                          />
                        ))}
                      </div>
                    )}

                    {/* Frame Overlay */}
                    {slot.frame !== 'none' && (
                      <div
                        className={`absolute inset-0 pointer-events-none ${STRIP_FRAME_CLASS[slot.frame]}`}
                      />
                    )}
                    {slot.frame === 'holly-pine' && (
                      <>
                        <HollyCornerSvg className="absolute top-1 left-1 w-7 h-7 pointer-events-none" />
                        <HollyCornerSvg className="absolute bottom-1 right-1 w-7 h-7 rotate-180 pointer-events-none" />
                      </>
                    )}

                    {/* Placed Stickers */}
                    <div className="absolute inset-0 pointer-events-none overflow-hidden">
                      {slot.stickers.map((st) => {
                        const basePx = 36 * (st.scale ?? 1);
                        return (
                          <div
                            key={st.id}
                            className="absolute -translate-x-1/2 -translate-y-1/2"
                            style={{
                              left: `${st.x}%`,
                              top: `${st.y}%`,
                              width: `${basePx}px`,
                              height: `${basePx}px`,
                            }}
                          >
                            <StickerGraphic type={st.type} className="w-full h-full drop-shadow-sm" />
                          </div>
                        );
                      })}
                    </div>

                    {/* Slot Index Label */}
                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-sm bg-surface-container-lowest/90 text-on-surface font-mono text-[11px] leading-[14px] font-medium tabular-nums">
                      0{idx + 1}
                    </span>

                    {/* Hover Retake Scrim */}
                    <span className="opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 absolute inset-0 bg-scrim/45 flex items-center justify-center text-on-primary font-label text-[12px] font-semibold">
                      Retake Shot {idx + 1}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Strip Holiday Note Footer */}
            <footer className="pt-2 border-t border-outline-variant flex flex-col gap-0.5 text-center">
              <p className="font-headline text-[16px] leading-[22px] font-semibold text-primary truncate">
                {displayNote}
              </p>
              <p className="font-mono text-[10px] leading-[14px] tracking-[0.4px] font-medium text-on-surface-variant">
                NORTH POLE BOOTH • 2×6 PRINT
              </p>
            </footer>
          </article>
        </div>

        {/* Holiday Note Customizer */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="holiday-note-input"
            className="text-[12px] leading-[16px] font-medium text-on-surface"
          >
            Holiday Strip Note
          </label>
          <input
            id="holiday-note-input"
            type="text"
            maxLength={36}
            value={note}
            onChange={(e) => onNoteChange(e.target.value)}
            placeholder="Write a holiday note..."
            className="w-full px-3.5 py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-[14px] leading-[20px] text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
          />
          <div className="flex flex-wrap gap-1.5 pt-1">
            {NOTE_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onNoteChange(preset)}
                className={`px-2.5 py-1 rounded-full border text-[12px] leading-[16px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary cursor-pointer ${
                  note === preset
                    ? 'bg-surface-container-highest text-primary border-primary'
                    : 'bg-surface-container text-on-surface border-outline-variant hover:bg-surface-container-high'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {/* Print-Ready Action */}
        <div className="pt-1 flex items-center">
          <button
            type="button"
            onClick={onOpenPrintModal}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-secondary text-on-secondary font-label text-[14px] leading-[18px] font-semibold hover:opacity-90 active:scale-[0.98] transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Open Print-Ready Sheet</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
