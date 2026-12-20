/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { type ChangeEvent, useCallback, useEffect, useRef, useState } from 'react';
import { FilterDock } from './components/FilterDock';
import { PhotoStripPanel } from './components/PhotoStripPanel';
import { PrintSheetModal } from './components/PrintSheetModal';
import { StudioHeader } from './components/StudioHeader';
import { ViewfinderStage } from './components/ViewfinderStage';
import { createDefaultSlots, DEMO_POSES, INITIAL_STICKERS } from './data/boothConfig';
import type {
  DockTab,
  FrameType,
  PaperType,
  PlacedSticker,
  ShotSlot,
  StickerType,
  TintType,
} from './types/booth';

const STORAGE_KEY_NOTE = 'nps_holiday_note_v1';
const STORAGE_KEY_PAPER = 'nps_paper_theme_v1';

export default function App() {
  const [poseIndex, setPoseIndex] = useState(0);
  const [uploadedPhoto, setUploadedPhoto] = useState<string | null>(null);
  const [useLiveCamera, setUseLiveCamera] = useState(false);
  const [cameraUnavailable, setCameraUnavailable] = useState(false);

  const [snowEnabled, setSnowEnabled] = useState(true);
  const [timerEnabled, setTimerEnabled] = useState(true);

  const [activeTab, setActiveTab] = useState<DockTab>('stickers');
  const [activeFrame, setActiveFrame] = useState<FrameType>('none');
  const [activeTint, setActiveTint] = useState<TintType>('none');
  const [activeTintCss, setActiveTintCss] = useState('none');

  const [stickers, setStickers] = useState<PlacedSticker[]>(() => INITIAL_STICKERS);
  const [slots, setSlots] = useState<ShotSlot[]>(() => createDefaultSlots());
  const [nextSlot, setNextSlot] = useState(0);

  const [paper, setPaper] = useState<PaperType>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PAPER);
      if (saved === 'classic' || saved === 'blush' || saved === 'pine') return saved;
    } catch {
      // Ignore storage failures
    }
    return 'classic';
  });

  const [note, setNote] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_NOTE);
      if (saved !== null) return saved;
    } catch {
      // Ignore storage failures
    }
    return 'Merry & Bright!';
  });

  const [countdown, setCountdown] = useState<number | null>(null);
  const [flashKey, setFlashKey] = useState(0);
  const [isBusy, setIsBusy] = useState(false);
  const [burstLabel, setBurstLabel] = useState<string | null>(null);
  const [printModalOpen, setPrintModalOpen] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const captureCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  // Refs holding latest state for async countdown/burst callbacks
  const stateRef = useRef({
    poseIndex,
    uploadedPhoto,
    useLiveCamera,
    snowEnabled,
    timerEnabled,
    activeFrame,
    activeTintCss,
    stickers,
  });

  useEffect(() => {
    stateRef.current = {
      poseIndex,
      uploadedPhoto,
      useLiveCamera,
      snowEnabled,
      timerEnabled,
      activeFrame,
      activeTintCss,
      stickers,
    };
  }, [
    poseIndex,
    uploadedPhoto,
    useLiveCamera,
    snowEnabled,
    timerEnabled,
    activeFrame,
    activeTintCss,
    stickers,
  ]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PAPER, paper);
    } catch {
      // Ignore storage failures
    }
  }, [paper]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_NOTE, note);
    } catch {
      // Ignore storage failures
    }
  }, [note]);

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopCameraStream();
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
    };
  }, [stopCameraStream]);

  const handleToggleCamera = async () => {
    if (useLiveCamera) {
      stopCameraStream();
      setUseLiveCamera(false);
      setCameraUnavailable(false);
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraUnavailable(true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });
      if (!mountedRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
      setUploadedPhoto(null);
      setCameraUnavailable(false);
      setUseLiveCamera(true);
    } catch {
      setCameraUnavailable(true);
      setUseLiveCamera(false);
    }
  };

  const handleUploadPhoto = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result;
      if (typeof result === 'string') {
        stopCameraStream();
        setUseLiveCamera(false);
        setCameraUnavailable(false);
        setUploadedPhoto(result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handlePrevPose = () => {
    setUploadedPhoto(null);
    setCameraUnavailable(false);
    setPoseIndex((prev) => (prev - 1 + DEMO_POSES.length) % DEMO_POSES.length);
  };

  const handleNextPose = () => {
    setUploadedPhoto(null);
    setCameraUnavailable(false);
    setPoseIndex((prev) => (prev + 1) % DEMO_POSES.length);
  };

  const handleAddSticker = (type: StickerType) => {
    const x = 35 + Math.floor(Math.random() * 30);
    const y = 25 + Math.floor(Math.random() * 40);
    setStickers((prev) => [
      ...prev,
      {
        id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type,
        x,
        y,
        scale: 1,
      },
    ]);
  };

  const handleMoveSticker = useCallback((id: string, x: number, y: number) => {
    setStickers((prev) => prev.map((st) => (st.id === id ? { ...st, x, y } : st)));
  }, []);

  const handleScaleSticker = useCallback((id: string, delta: number) => {
    setStickers((prev) =>
      prev.map((st) =>
        st.id === id
          ? { ...st, scale: Math.max(0.55, Math.min(2.1, Number((st.scale + delta).toFixed(2)))) }
          : st
      )
    );
  }, []);

  const handleRemoveSticker = useCallback((id: string) => {
    setStickers((prev) => prev.filter((st) => st.id !== id));
  }, []);

  const captureToSlot = useCallback((slotIndex: number) => {
    const current = stateRef.current;
    const activePose = DEMO_POSES[current.poseIndex];
    let capturedSrc = current.uploadedPhoto ?? activePose.src;
    let capturedAlt = current.uploadedPhoto ? 'Uploaded holiday photo' : activePose.alt;
    let cropInset: number | undefined = current.uploadedPhoto ? undefined : activePose.cropInset;

    if (current.useLiveCamera && videoRef.current && videoRef.current.readyState >= 2) {
      const canvas = captureCanvasRef.current;
      if (canvas) {
        canvas.width = videoRef.current.videoWidth || 640;
        canvas.height = videoRef.current.videoHeight || 480;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
          ctx.restore();
          capturedSrc = canvas.toDataURL('image/jpeg', 0.92);
          capturedAlt = `Captured webcam shot ${slotIndex + 1}`;
          cropInset = undefined;
        }
      }
    }

    setFlashKey((k) => k + 1);
    setSlots((prev) =>
      prev.map((slot, idx) =>
        idx === slotIndex
          ? {
              src: capturedSrc,
              alt: capturedAlt,
              frame: current.activeFrame,
              tintCss: current.activeTintCss,
              stickers: current.stickers.map((s) => ({ ...s })),
              cropInset,
              snow: current.snowEnabled,
            }
          : slot
      )
    );
    setNextSlot((slotIndex + 1) % 3);
  }, []);

  const runCountdownAndSnap = useCallback(
    (slotIndex: number, onComplete?: () => void) => {
      if (!stateRef.current.timerEnabled) {
        captureToSlot(slotIndex);
        if (onComplete) onComplete();
        return;
      }

      let count = 3;
      setCountdown(count);

      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }

      timerRef.current = window.setInterval(() => {
        count -= 1;
        if (!mountedRef.current) {
          if (timerRef.current !== null) window.clearInterval(timerRef.current);
          return;
        }
        if (count <= 0) {
          if (timerRef.current !== null) {
            window.clearInterval(timerRef.current);
            timerRef.current = null;
          }
          setCountdown(null);
          captureToSlot(slotIndex);
          if (onComplete) onComplete();
        } else {
          setCountdown(count);
        }
      }, 650);
    },
    [captureToSlot]
  );

  const handleSnapSingle = (targetSlot: number) => {
    if (isBusy) return;
    setIsBusy(true);
    setBurstLabel(null);
    runCountdownAndSnap(targetSlot, () => {
      setIsBusy(false);
    });
  };

  const handleAutoBurst = () => {
    if (isBusy) return;
    setIsBusy(true);
    setBurstLabel('Capturing 1 of 3...');
    runCountdownAndSnap(0, () => {
      window.setTimeout(() => {
        if (!mountedRef.current) return;
        setBurstLabel('Capturing 2 of 3...');
        runCountdownAndSnap(1, () => {
          window.setTimeout(() => {
            if (!mountedRef.current) return;
            setBurstLabel('Capturing 3 of 3...');
            runCountdownAndSnap(2, () => {
              setBurstLabel(null);
              setIsBusy(false);
            });
          }, 350);
        });
      }, 350);
    });
  };

  const handleResetStrip = () => {
    setSlots(createDefaultSlots());
    setNextSlot(0);
  };

  const activePose = DEMO_POSES[poseIndex];
  const sourceImg = uploadedPhoto ?? activePose.src;
  const sourceAlt = uploadedPhoto ? 'Uploaded holiday photo' : activePose.alt;
  const sourceCropInset = uploadedPhoto ? undefined : activePose.cropInset;
  const sourceLabel = useLiveCamera
    ? 'Live Webcam'
    : cameraUnavailable
      ? 'Camera Unavailable — Demo Active'
      : uploadedPhoto
        ? 'Uploaded Photo'
        : activePose.label;

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <StudioHeader
        useLiveCamera={useLiveCamera}
        snowEnabled={snowEnabled}
        timerEnabled={timerEnabled}
        onToggleCamera={handleToggleCamera}
        onUploadPhoto={handleUploadPhoto}
        onToggleSnow={() => setSnowEnabled((v) => !v)}
        onToggleTimer={() => setTimerEnabled((v) => !v)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 Columns: Live Viewfinder + Shutter Controls + Filter Dock */}
        <section
          className="lg:col-span-7 flex flex-col gap-4"
          aria-label="Photobooth Camera Stage"
        >
          <ViewfinderStage
            sourceLabel={sourceLabel}
            sourceImg={sourceImg}
            sourceAlt={sourceAlt}
            cropInset={sourceCropInset}
            useLiveCamera={useLiveCamera}
            cameraUnavailable={cameraUnavailable}
            videoRef={videoRef}
            snowEnabled={snowEnabled}
            activeFrame={activeFrame}
            activeTintCss={activeTintCss}
            stickers={stickers}
            nextSlot={nextSlot}
            countdown={countdown}
            flashKey={flashKey}
            burstLabel={burstLabel}
            isBusy={isBusy}
            onPrevPose={handlePrevPose}
            onNextPose={handleNextPose}
            onClearStickers={() => setStickers([])}
            onMoveSticker={handleMoveSticker}
            onScaleSticker={handleScaleSticker}
            onRemoveSticker={handleRemoveSticker}
            onSnapPhoto={() => handleSnapSingle(nextSlot)}
            onAutoBurst={handleAutoBurst}
          />

          <FilterDock
            activeTab={activeTab}
            activeFrame={activeFrame}
            activeTint={activeTint}
            onTabChange={setActiveTab}
            onAddSticker={handleAddSticker}
            onSelectFrame={setActiveFrame}
            onSelectTint={(tint, css) => {
              setActiveTint(tint);
              setActiveTintCss(css);
            }}
          />
        </section>

        {/* Right 5 Columns: Live 3-Shot Print-Ready Strip & Note Editor */}
        <PhotoStripPanel
          slots={slots}
          nextSlot={nextSlot}
          paper={paper}
          note={note}
          isBusy={isBusy}
          onSelectPaper={setPaper}
          onNoteChange={setNote}
          onRetakeSlot={handleSnapSingle}
          onResetStrip={handleResetStrip}
          onOpenPrintModal={() => setPrintModalOpen(true)}
        />
      </main>

      <PrintSheetModal
        open={printModalOpen}
        slots={slots}
        paper={paper}
        note={note}
        onClose={() => setPrintModalOpen(false)}
      />

      {/* Hidden canvas for mirrored webcam captures */}
      <canvas ref={captureCanvasRef} className="hidden" aria-hidden="true" />
    </div>
  );
}
