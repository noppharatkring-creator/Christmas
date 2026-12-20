import { Camera, ImagePlus, Snowflake, Timer, Video } from 'lucide-react';
import type { ChangeEvent } from 'react';

interface StudioHeaderProps {
  useLiveCamera: boolean;
  snowEnabled: boolean;
  timerEnabled: boolean;
  onToggleCamera: () => void;
  onUploadPhoto: (e: ChangeEvent<HTMLInputElement>) => void;
  onToggleSnow: () => void;
  onToggleTimer: () => void;
}

export function StudioHeader({
  useLiveCamera,
  snowEnabled,
  timerEnabled,
  onToggleCamera,
  onUploadPhoto,
  onToggleSnow,
  onToggleTimer,
}: StudioHeaderProps) {
  return (
    <header className="border-b border-outline-variant bg-surface-container-low">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        {/* Studio Brand */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-10 h-10 rounded-md bg-primary text-on-primary flex items-center justify-center shrink-0">
            <Camera className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-headline text-[22px] leading-[28px] font-semibold text-on-surface whitespace-nowrap">
              North Pole Snap
            </h1>
            <p className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-variant whitespace-nowrap">
              Holiday Photobooth &amp; 3-Shot Print Studio
            </p>
          </div>
        </div>

        {/* Studio Source & Mode Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleCamera}
            aria-pressed={useLiveCamera}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-[12px] leading-[16px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary cursor-pointer ${
              useLiveCamera
                ? 'bg-primary text-on-primary border-primary hover:bg-primary-container'
                : 'bg-surface-container-lowest text-on-surface border-outline-variant hover:bg-surface-container-high'
            }`}
          >
            <Video
              className={`w-4 h-4 ${useLiveCamera ? 'text-on-primary' : 'text-primary'}`}
              aria-hidden="true"
            />
            <span>{useLiveCamera ? 'Switch to Demo' : 'Use Live Camera'}</span>
          </button>

          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-surface-container-lowest text-on-surface border border-outline-variant text-[12px] leading-[16px] font-medium hover:bg-surface-container-high transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary">
            <ImagePlus className="w-4 h-4 text-secondary" aria-hidden="true" />
            <span>Upload Photo</span>
            <input
              type="file"
              accept="image/*"
              onChange={onUploadPhoto}
              className="sr-only"
              aria-label="Upload your own photo"
            />
          </label>

          <button
            type="button"
            onClick={onToggleSnow}
            aria-pressed={snowEnabled}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-[12px] leading-[16px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary cursor-pointer ${
              snowEnabled
                ? 'bg-secondary-container text-on-secondary-container border-secondary'
                : 'bg-surface-container-lowest text-on-surface border-outline-variant hover:bg-surface-container-high'
            }`}
          >
            <Snowflake className="w-4 h-4" aria-hidden="true" />
            <span>{snowEnabled ? 'Snowfall On' : 'Snowfall Off'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTimer}
            aria-pressed={timerEnabled}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-[12px] leading-[16px] font-medium tabular-nums whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary cursor-pointer ${
              timerEnabled
                ? 'bg-secondary-container text-on-secondary-container border-secondary'
                : 'bg-surface-container-lowest text-on-surface border-outline-variant hover:bg-surface-container-high'
            }`}
          >
            <Timer className="w-4 h-4" aria-hidden="true" />
            <span>{timerEnabled ? '3s Timer' : 'Instant Snap'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
