import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Images,
  Layers,
  Minus,
  Plus,
  X,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import type { FrameType, PlacedSticker } from '../types/booth';
import { HollyCornerSvg, StickerGraphic } from './Stickers';

interface ViewfinderStageProps {
  sourceLabel: string;
  sourceImg: string;
  sourceAlt: string;
  cropInset?: number;
  useLiveCamera: boolean;
  cameraUnavailable: boolean;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  snowEnabled: boolean;
  activeFrame: FrameType;
  activeTintCss: string;
  stickers: PlacedSticker[];
  nextSlot: number;
  countdown: number | null;
  flashKey: number;
  burstLabel: string | null;
  isBusy: boolean;
  onPrevPose: () => void;
  onNextPose: () => void;
  onClearStickers: () => void;
  onMoveSticker: (id: string, x: number, y: number) => void;
  onScaleSticker: (id: string, delta: number) => void;
  onRemoveSticker: (id: string) => void;
  onSnapPhoto: () => void;
  onAutoBurst: () => void;
}

const FRAME_CLASS_MAP: Record<FrameType, string> = {
  none: '',
  'candy-cane': 'frame-candy-cane',
  'holly-pine': 'frame-holly-pine',
  'snowflake-lace': 'frame-snowflake-lace',
  gingerbread: 'frame-gingerbread',
};

export function ViewfinderStage({
  sourceLabel,
  sourceImg,
  sourceAlt,
  cropInset,
  useLiveCamera,
  cameraUnavailable,
  videoRef,
  snowEnabled,
  activeFrame,
  activeTintCss,
  stickers,
  nextSlot,
  countdown,
  flashKey,
  burstLabel,
  isBusy,
  onPrevPose,
  onNextPose,
  onClearStickers,
  onMoveSticker,
  onScaleSticker,
  onRemoveSticker,
  onSnapPhoto,
  onAutoBurst,
}: ViewfinderStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<{ id: string; pointerId: number } | null>(null);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);

  const snowflakes = useMemo(
    () =>
      Array.from({ length: 24 }).map((_, i) => ({
        id: i,
        size: 4 + (i % 4) * 2,
        left: `${(i * 17) % 100}%`,
        duration: `${3.5 + (i % 5) * 0.8}s`,
        delay: `${(i % 7) * 0.5}s`,
      })),
    []
  );

  const handleStickerPointerDown = (e: React.PointerEvent<HTMLDivElement>, id: string) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    e.stopPropagation();
    setSelectedStickerId(id);
    draggingRef.current = { id, pointerId: e.pointerId };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleStickerPointerMove = (e: React.PointerEvent<HTMLDivElement>, id: string) => {
    if (!draggingRef.current || draggingRef.current.id !== id) return;
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = Math.max(6, Math.min(94, ((e.clientX - rect.left) / rect.width) * 100));
    const ny = Math.max(6, Math.min(94, ((e.clientY - rect.top) / rect.height) * 100));
    onMoveSticker(id, nx, ny);
  };

  const handleStickerPointerUp = (e: React.PointerEvent<HTMLDivElement>, id: string) => {
    if (draggingRef.current && draggingRef.current.id === id) {
      draggingRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const scaleStyle = cropInset
    ? { transform: `scale(${1 / (1 - cropInset * 2)})` }
    : undefined;

  return (
    <div className="p-4 rounded-lg bg-surface-container-low border border-outline-variant flex flex-col gap-4">
      {/* Stage Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-lowest border border-outline-variant">
            <span
              className={`w-2 h-2 rounded-full ${
                cameraUnavailable ? 'bg-error' : useLiveCamera ? 'bg-primary' : 'bg-secondary'
              }`}
              aria-hidden="true"
            />
            <span className="text-[12px] leading-[16px] font-medium text-on-surface whitespace-nowrap">
              {sourceLabel}
            </span>
          </span>
          <span className="font-mono text-[12px] leading-[16px] tracking-[0.4px] font-medium text-on-surface-variant tabular-nums whitespace-nowrap">
            NEXT SLOT: 0{nextSlot + 1} / 03
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onPrevPose}
            aria-label="Previous demo pose"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-high text-[12px] leading-[16px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Pose</span>
          </button>
          <button
            type="button"
            onClick={onNextPose}
            aria-label="Next demo pose"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-high text-[12px] leading-[16px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedStickerId(null);
              onClearStickers();
            }}
            disabled={stickers.length === 0}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-surface-container-lowest text-on-surface-variant border border-outline-variant hover:bg-surface-container-high hover:text-on-surface disabled:opacity-45 text-[12px] leading-[16px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Clear Stickers</span>
          </button>
        </div>
      </div>

      {/* Interactive Viewfinder Canvas Box */}
      <div
        ref={stageRef}
        onPointerDown={() => setSelectedStickerId(null)}
        className="relative w-full aspect-[4/3] rounded overflow-hidden bg-surface-container-highest border border-outline-variant"
      >
        {/* Demo / Uploaded Photo */}
        <img
          src={sourceImg}
          alt={sourceAlt}
          referrerPolicy="no-referrer"
          draggable={false}
          className={`w-full h-full object-cover select-none transition-[filter] duration-150 ${
            useLiveCamera ? 'hidden' : 'block'
          }`}
          style={{
            filter: activeTintCss !== 'none' ? activeTintCss : undefined,
            ...scaleStyle,
          }}
        />

        {/* Live Webcam Stream */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`w-full h-full object-cover scale-x-[-1] transition-[filter] duration-150 ${
            useLiveCamera ? 'block' : 'hidden'
          }`}
          style={{
            filter: activeTintCss !== 'none' ? activeTintCss : undefined,
          }}
        />

        {/* Frame Overlay */}
        {activeFrame !== 'none' && (
          <div
            className={`absolute inset-0 pointer-events-none z-10 ${FRAME_CLASS_MAP[activeFrame]}`}
          />
        )}

        {/* Holly Corner SVG Accents for Holly Pine Frame */}
        {activeFrame === 'holly-pine' && (
          <div className="absolute inset-0 pointer-events-none z-10">
            <HollyCornerSvg className="absolute top-2 left-2 w-14 h-14" />
            <HollyCornerSvg className="absolute bottom-2 right-2 w-14 h-14 rotate-180" />
          </div>
        )}

        {/* Snowfall Particle Layer */}
        {snowEnabled && (
          <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
            {snowflakes.map((flake) => (
              <span
                key={flake.id}
                className="snowflake-dot absolute rounded-full bg-surface-container-lowest/85"
                style={{
                  width: `${flake.size}px`,
                  height: `${flake.size}px`,
                  left: flake.left,
                  top: '-12px',
                  animationDuration: flake.duration,
                  animationDelay: flake.delay,
                }}
              />
            ))}
          </div>
        )}

        {/* Draggable Stickers Layer */}
        <div className="absolute inset-0 z-30 overflow-hidden">
          {stickers.map((st) => {
            const isSelected = selectedStickerId === st.id;
            const sizePx = Math.round(72 * (st.scale ?? 1));
            return (
              <div
                key={st.id}
                role="application"
                aria-label={`${st.type} sticker. Drag to move.`}
                onPointerDown={(e) => handleStickerPointerDown(e, st.id)}
                onPointerMove={(e) => handleStickerPointerMove(e, st.id)}
                onPointerUp={(e) => handleStickerPointerUp(e, st.id)}
                onPointerCancel={(e) => handleStickerPointerUp(e, st.id)}
                className={`sticker-item absolute -translate-x-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing group rounded-md ${
                  isSelected ? 'ring-2 ring-primary ring-offset-2 ring-offset-surface-container-lowest/40' : ''
                }`}
                style={{
                  left: `${st.x}%`,
                  top: `${st.y}%`,
                  width: `${sizePx}px`,
                  height: `${sizePx}px`,
                }}
              >
                <StickerGraphic type={st.type} className="w-full h-full drop-shadow" />

                {/* Remove button */}
                <button
                  type="button"
                  aria-label="Remove sticker"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveSticker(st.id);
                    if (selectedStickerId === st.id) setSelectedStickerId(null);
                  }}
                  className={`absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-sm hover:bg-primary-container transition-opacity cursor-pointer ${
                    isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
                  }`}
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>

                {/* Size Controls when selected */}
                {isSelected && (
                  <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-surface-container-lowest/95 border border-outline-variant rounded-full px-1 py-0.5 shadow-sm">
                    <button
                      type="button"
                      aria-label="Make sticker smaller"
                      onClick={(e) => {
                        e.stopPropagation();
                        onScaleSticker(st.id, -0.15);
                      }}
                      className="w-5 h-5 rounded-full flex items-center justify-center text-on-surface hover:bg-surface-container-high cursor-pointer"
                    >
                      <Minus className="w-3 h-3" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label="Make sticker larger"
                      onClick={(e) => {
                        e.stopPropagation();
                        onScaleSticker(st.id, 0.15);
                      }}
                      className="w-5 h-5 rounded-full flex items-center justify-center text-on-surface hover:bg-surface-container-high cursor-pointer"
                    >
                      <Plus className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Countdown Overlay */}
        {countdown !== null && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-scrim/30 pointer-events-none">
            <span
              key={countdown}
              className="countdown-pop font-headline text-[40px] leading-[46px] font-bold text-on-primary bg-primary w-24 h-24 rounded-full flex items-center justify-center border-4 border-on-primary tabular-nums shadow-lg"
            >
              {countdown}
            </span>
          </div>
        )}

        {/* Shutter Flash Overlay */}
        {flashKey > 0 && (
          <div
            key={flashKey}
            className="flash-active absolute inset-0 z-50 bg-surface-container-lowest pointer-events-none"
          />
        )}
      </div>

      {/* Shutter Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[14px] leading-[20px] text-on-surface-variant">
          {burstLabel ? burstLabel : 'Drag stickers on the photo to position them. Tap one to resize.'}
        </p>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={isBusy}
            onClick={onAutoBurst}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-[14px] leading-[18px] font-semibold hover:bg-surface-container-high active:scale-95 disabled:opacity-50 whitespace-nowrap transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary cursor-pointer"
          >
            <Images className="w-4 h-4 text-secondary" aria-hidden="true" />
            <span>3-Shot Burst</span>
          </button>

          <button
            type="button"
            disabled={isBusy}
            onClick={onSnapPhoto}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-primary text-on-primary font-label text-[14px] leading-[18px] font-semibold hover:bg-primary-container active:scale-95 disabled:opacity-50 whitespace-nowrap transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary cursor-pointer"
          >
            <Camera className="w-4 h-4" aria-hidden="true" />
            <span>Snap Shot {nextSlot + 1}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
