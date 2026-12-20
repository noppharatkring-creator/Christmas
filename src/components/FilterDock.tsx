import { Frame, Palette, Sparkles } from 'lucide-react';
import { FRAME_OPTIONS, STICKER_OPTIONS, TINT_OPTIONS } from '../data/boothConfig';
import type { DockTab, FrameType, StickerType, TintType } from '../types/booth';
import { StickerGraphic } from './Stickers';

interface FilterDockProps {
  activeTab: DockTab;
  activeFrame: FrameType;
  activeTint: TintType;
  onTabChange: (tab: DockTab) => void;
  onAddSticker: (type: StickerType) => void;
  onSelectFrame: (frame: FrameType) => void;
  onSelectTint: (tint: TintType, filterCss: string) => void;
}

const TAB_SUMMARIES: Record<DockTab, string> = {
  stickers: 'Tap any prop to add to booth',
  frames: 'Select a festive border overlay',
  tints: 'Choose a seasonal color grade',
};

export function FilterDock({
  activeTab,
  activeFrame,
  activeTint,
  onTabChange,
  onAddSticker,
  onSelectFrame,
  onSelectTint,
}: FilterDockProps) {
  const tabs: { id: DockTab; label: string; icon: typeof Sparkles }[] = [
    { id: 'stickers', label: 'Stickers & Props', icon: Sparkles },
    { id: 'frames', label: 'Festive Frames', icon: Frame },
    { id: 'tints', label: 'Color Tints', icon: Palette },
  ];

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      onTabChange(tabs[(idx + 1) % tabs.length].id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      onTabChange(tabs[(idx - 1 + tabs.length) % tabs.length].id);
    }
  };

  return (
    <div className="p-4 rounded-lg bg-surface-container-low border border-outline-variant flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Christmas filter categories"
          className="inline-flex flex-wrap p-1 rounded-md bg-surface-container border border-outline-variant gap-1"
        >
          {tabs.map((tab, idx) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                id={`tab-${tab.id}`}
                aria-selected={isSelected}
                aria-controls={`panel-${tab.id}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => onTabChange(tab.id)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded text-[14px] leading-[18px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary cursor-pointer ${
                  isSelected
                    ? 'bg-surface-container-lowest text-primary border border-outline-variant'
                    : 'text-on-surface-variant border border-transparent hover:text-on-surface'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <span className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-variant">
          {TAB_SUMMARIES[activeTab]}
        </span>
      </div>

      {/* Panel 1: Stickers & Props */}
      {activeTab === 'stickers' && (
        <div role="tabpanel" id="panel-stickers" aria-labelledby="tab-stickers">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {STICKER_OPTIONS.map((sticker) => (
              <button
                key={sticker.id}
                type="button"
                onClick={() => onAddSticker(sticker.id)}
                className="p-2.5 rounded-md bg-surface-container-lowest border border-outline-variant hover:border-primary hover:bg-surface-bright active:scale-95 flex flex-col items-center gap-1.5 transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary cursor-pointer"
              >
                <div className="w-10 h-10 flex items-center justify-center">
                  <StickerGraphic type={sticker.id} />
                </div>
                <span className="text-[12px] leading-[16px] font-medium text-on-surface whitespace-nowrap">
                  {sticker.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Panel 2: Festive Frames */}
      {activeTab === 'frames' && (
        <div role="tabpanel" id="panel-frames" aria-labelledby="tab-frames">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {FRAME_OPTIONS.map((frame) => {
              const active = activeFrame === frame.id;
              return (
                <button
                  key={frame.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectFrame(frame.id)}
                  className={`p-2 rounded-md bg-surface-container-lowest flex flex-col items-center gap-1.5 transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary cursor-pointer ${
                    active
                      ? 'border-2 border-primary'
                      : 'border border-outline-variant hover:border-primary'
                  }`}
                >
                  <div className={`w-full h-10 rounded-sm bg-surface-container ${frame.previewClass}`} />
                  <span className="text-[12px] leading-[16px] font-medium text-on-surface whitespace-nowrap">
                    {frame.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Panel 3: Color Tints */}
      {activeTab === 'tints' && (
        <div role="tabpanel" id="panel-tints" aria-labelledby="tab-tints">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {TINT_OPTIONS.map((tint) => {
              const active = activeTint === tint.id;
              return (
                <button
                  key={tint.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectTint(tint.id, tint.filterCss)}
                  className={`p-2 rounded-md bg-surface-container-lowest flex flex-col items-center gap-1.5 transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary cursor-pointer ${
                    active
                      ? 'border-2 border-primary'
                      : 'border border-outline-variant hover:border-primary'
                  }`}
                >
                  <div
                    className={`w-full h-10 rounded-sm ${tint.swatchClass}`}
                    style={tint.swatchStyle}
                  />
                  <span className="text-[12px] leading-[16px] font-medium text-on-surface whitespace-nowrap">
                    {tint.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
