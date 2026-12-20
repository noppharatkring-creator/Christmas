import { Download, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { PaperType, ShotSlot } from '../types/booth';
import { renderPrintSheet } from '../utils/canvasExport';

interface PrintSheetModalProps {
  open: boolean;
  slots: ShotSlot[];
  paper: PaperType;
  note: string;
  onClose: () => void;
}

export function PrintSheetModal({ open, slots, paper, note, onClose }: PrintSheetModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !canvasRef.current) return;
    let cancelled = false;
    setRendering(true);
    setError(null);

    renderPrintSheet(canvasRef.current, slots, paper, note)
      .then(() => {
        if (!cancelled) setRendering(false);
      })
      .catch(() => {
        if (!cancelled) {
          setError('Could not render one of the photos on the print sheet.');
          setRendering(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, slots, paper, note]);

  const handleDownload = () => {
    if (!canvasRef.current) return;
    try {
      const dataUrl = canvasRef.current.toDataURL('image/png');
      const link = document.createElement('a');
      const safeNote = (note.trim() || 'north-pole-snap')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      link.download = `${safeNote || 'north-pole-snap'}-2x6-sheet.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      setError('Export failed. Try uploading a local image instead.');
    }
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="print-modal-title"
      className="fixed inset-0 z-50 bg-scrim/50 flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="bg-surface-container-lowest text-on-surface rounded-lg border border-outline-variant max-w-2xl w-full p-5 sm:p-6 flex flex-col gap-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-3 border-b border-outline-variant">
          <div>
            <h3
              id="print-modal-title"
              className="font-headline text-[22px] leading-[28px] font-semibold text-on-surface"
            >
              Print-Ready 2×6&quot; Strip Sheet
            </h3>
            <p className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-variant mt-0.5">
              300 DPI composite with crop marks — ready for matte photo paper
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close print preview"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container-low text-on-surface border border-outline-variant hover:bg-surface-container-high shrink-0 transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Canvas Preview Surface */}
        <div className="relative bg-surface-container p-5 rounded-md border border-outline-variant flex items-center justify-center min-h-[320px]">
          <canvas
            ref={canvasRef}
            width={960}
            height={1440}
            className={`max-h-[420px] w-auto rounded-sm shadow-md border border-outline-variant bg-surface-container-lowest transition-opacity duration-150 ${
              rendering ? 'opacity-50' : 'opacity-100'
            }`}
          />
          {rendering && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className="px-3 py-1.5 rounded bg-surface-container-lowest border border-outline-variant text-[12px] font-medium text-on-surface shadow-sm">
                Preparing sheet...
              </span>
            </div>
          )}
        </div>

        {error && (
          <p className="text-[13px] font-medium text-error bg-error-container px-3 py-2 rounded">
            {error}
          </p>
        )}

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span className="font-mono text-[12px] leading-[16px] tracking-[0.4px] font-medium text-on-surface-variant">
            CUT GUIDES INCLUDED • 2×6 INCH
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              disabled={rendering}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-secondary text-on-secondary font-label text-[14px] leading-[18px] font-semibold hover:opacity-90 disabled:opacity-50 active:scale-95 transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download PNG</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-md bg-primary text-on-primary font-label text-[14px] leading-[18px] font-semibold hover:bg-primary-container active:scale-95 transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary cursor-pointer"
            >
              Back to Studio
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
