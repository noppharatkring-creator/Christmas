import { PAPER_OPTIONS } from '../data/boothConfig';
import type { FrameType, PaperType, PlacedSticker, ShotSlot, StickerType } from '../types/booth';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  cropInset = 0
) {
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  const insetX = natW * cropInset;
  const insetY = natH * cropInset;
  const srcW = natW - insetX * 2;
  const srcH = natH - insetY * 2;

  const srcRatio = srcW / srcH;
  const dstRatio = dw / dh;

  let sx = insetX;
  let sy = insetY;
  let sw = srcW;
  let sh = srcH;

  if (srcRatio > dstRatio) {
    sw = srcH * dstRatio;
    sx = insetX + (srcW - sw) / 2;
  } else {
    sh = srcW / dstRatio;
    sy = insetY + (srcH - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function drawHollyCorner(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotate180: boolean
) {
  ctx.save();
  ctx.translate(x + (rotate180 ? size : 0), y + (rotate180 ? size : 0));
  if (rotate180) ctx.rotate(Math.PI);
  const s = size / 64;

  // Leaf 1
  ctx.fillStyle = '#356851';
  ctx.beginPath();
  ctx.moveTo(12 * s, 28 * s);
  ctx.bezierCurveTo(10 * s, 18 * s, 18 * s, 10 * s, 28 * s, 12 * s);
  ctx.bezierCurveTo(24 * s, 20 * s, 20 * s, 24 * s, 12 * s, 28 * s);
  ctx.fill();

  // Leaf 2
  ctx.fillStyle = '#1B503B';
  ctx.beginPath();
  ctx.moveTo(28 * s, 12 * s);
  ctx.bezierCurveTo(38 * s, 10 * s, 46 * s, 18 * s, 44 * s, 28 * s);
  ctx.bezierCurveTo(36 * s, 24 * s, 32 * s, 20 * s, 28 * s, 12 * s);
  ctx.fill();

  // Berries
  ctx.fillStyle = '#7D2948';
  ctx.beginPath();
  ctx.arc(24 * s, 24 * s, 4.5 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#B8293D';
  ctx.beginPath();
  ctx.arc(31 * s, 21 * s, 4 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#7D2948';
  ctx.beginPath();
  ctx.arc(27 * s, 30 * s, 4 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawFrameOverlay(
  ctx: CanvasRenderingContext2D,
  frame: FrameType,
  x: number,
  y: number,
  w: number,
  h: number
) {
  if (frame === 'none') return;
  ctx.save();

  if (frame === 'candy-cane') {
    const bw = 12;
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.rect(x + bw, y + bw, w - bw * 2, h - bw * 2);
    ctx.clip('evenodd');

    // Create diagonal candy stripe pattern
    const patCanvas = document.createElement('canvas');
    patCanvas.width = 40;
    patCanvas.height = 40;
    const pctx = patCanvas.getContext('2d');
    if (pctx) {
      pctx.fillStyle = '#FFF8F8';
      pctx.fillRect(0, 0, 40, 40);
      pctx.translate(20, 20);
      pctx.rotate(-Math.PI / 4);
      pctx.fillStyle = '#7D2948';
      pctx.fillRect(-40, -18, 80, 11);
      pctx.fillStyle = '#356851';
      pctx.fillRect(-40, 4, 80, 5);
      const pattern = ctx.createPattern(patCanvas, 'repeat');
      if (pattern) {
        ctx.fillStyle = pattern;
        ctx.fillRect(x, y, w, h);
      }
    }
  } else if (frame === 'holly-pine') {
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#356851';
    ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#B8EFD2';
    ctx.strokeRect(x + 12, y + 12, w - 24, h - 24);
    drawHollyCorner(ctx, x + 6, y + 6, 46, false);
    drawHollyCorner(ctx, x + w - 52, y + h - 52, 46, true);
  } else if (frame === 'snowflake-lace') {
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#D9C0C5';
    ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#FFFFFF';
    ctx.strokeRect(x + 12, y + 12, w - 24, h - 24);
  } else if (frame === 'gingerbread') {
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#FFF0F2';
    ctx.strokeRect(x + 12, y + 12, w - 24, h - 24);
    ctx.strokeStyle = '#9A5B25';
    ctx.setLineDash([12, 8]);
    ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
    ctx.setLineDash([]);
  }

  ctx.restore();
}

function drawStickerShape(
  ctx: CanvasRenderingContext2D,
  type: StickerType,
  cx: number,
  cy: number,
  size: number
) {
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  const s = size / 64;
  ctx.shadowColor = 'rgba(0,0,0,0.18)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;

  switch (type) {
    case 'santa-hat': {
      ctx.fillStyle = '#B8293D';
      ctx.beginPath();
      ctx.moveTo(14 * s, 42 * s);
      ctx.bezierCurveTo(16 * s, 24 * s, 28 * s, 14 * s, 44 * s, 16 * s);
      ctx.bezierCurveTo(48 * s, 22 * s, 46 * s, 34 * s, 48 * s, 42 * s);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#D9C0C5';
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.arc(48 * s, 18 * s, 6 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.roundRect(10 * s, 38 * s, 42 * s, 10 * s, 5 * s);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'antlers': {
      ctx.lineCap = 'round';
      ctx.lineWidth = 4 * s;
      ctx.strokeStyle = '#7A4B2A';
      ctx.beginPath();
      ctx.moveTo(18 * s, 46 * s);
      ctx.quadraticCurveTo(16 * s, 28 * s, 10 * s, 14 * s);
      ctx.moveTo(15 * s, 26 * s);
      ctx.lineTo(8 * s, 24 * s);
      ctx.moveTo(17 * s, 34 * s);
      ctx.lineTo(23 * s, 30 * s);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(46 * s, 46 * s);
      ctx.quadraticCurveTo(48 * s, 28 * s, 54 * s, 14 * s);
      ctx.moveTo(49 * s, 26 * s);
      ctx.lineTo(56 * s, 24 * s);
      ctx.moveTo(47 * s, 34 * s);
      ctx.lineTo(41 * s, 30 * s);
      ctx.stroke();

      ctx.strokeStyle = '#7D2948';
      ctx.beginPath();
      ctx.moveTo(16 * s, 46 * s);
      ctx.lineTo(48 * s, 46 * s);
      ctx.stroke();
      break;
    }
    case 'red-nose': {
      ctx.fillStyle = '#B8293D';
      ctx.beginPath();
      ctx.arc(32 * s, 32 * s, 14 * s, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(27 * s, 27 * s);
      ctx.rotate((-25 * Math.PI) / 180);
      ctx.fillStyle = '#FFD9E1';
      ctx.shadowColor = 'transparent';
      ctx.beginPath();
      ctx.ellipse(0, 0, 4 * s, 2.5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }
    case 'holly-bow': {
      ctx.fillStyle = '#356851';
      ctx.beginPath();
      ctx.moveTo(14 * s, 26 * s);
      ctx.bezierCurveTo(10 * s, 20 * s, 20 * s, 14 * s, 28 * s, 24 * s);
      ctx.bezierCurveTo(22 * s, 30 * s, 18 * s, 32 * s, 14 * s, 26 * s);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(50 * s, 26 * s);
      ctx.bezierCurveTo(54 * s, 20 * s, 44 * s, 14 * s, 36 * s, 24 * s);
      ctx.bezierCurveTo(42 * s, 30 * s, 46 * s, 32 * s, 50 * s, 26 * s);
      ctx.fill();

      ctx.fillStyle = '#7D2948';
      ctx.beginPath();
      ctx.arc(32 * s, 26 * s, 5 * s, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#B8293D';
      ctx.beginPath();
      ctx.arc(27 * s, 32 * s, 4 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(37 * s, 32 * s, 4 * s, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'star-glasses': {
      const drawStar = (ox: number, oy: number) => {
        const pts: [number, number][] = [
          [18, 22],
          [21, 29],
          [28, 29],
          [22, 34],
          [24, 41],
          [18, 37],
          [12, 41],
          [14, 34],
          [8, 29],
          [15, 29],
        ];
        ctx.beginPath();
        pts.forEach(([px, py], i) => {
          const tx = (px + ox) * s;
          const ty = (py + oy) * s;
          if (i === 0) ctx.moveTo(tx, ty);
          else ctx.lineTo(tx, ty);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      };
      ctx.fillStyle = '#FFF0F2';
      ctx.strokeStyle = '#7D2948';
      ctx.lineWidth = 2.5 * s;
      drawStar(0, 0);
      drawStar(28, 0);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(27 * s, 31 * s);
      ctx.lineTo(37 * s, 31 * s);
      ctx.stroke();
      break;
    }
    case 'candy-cane': {
      ctx.lineCap = 'round';
      ctx.lineWidth = 8 * s;
      ctx.strokeStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(32 * s, 24 * s, 6 * s, Math.PI, 0, false);
      ctx.lineTo(38 * s, 48 * s);
      ctx.stroke();

      ctx.strokeStyle = '#B8293D';
      ctx.setLineDash([6 * s, 6 * s]);
      ctx.beginPath();
      ctx.arc(32 * s, 24 * s, 6 * s, Math.PI, 0, false);
      ctx.lineTo(38 * s, 48 * s);
      ctx.stroke();
      ctx.setLineDash([]);
      break;
    }
  }

  ctx.restore();
}

function drawCropTicks(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const len = 16;
  const gap = 8;
  ctx.save();
  ctx.strokeStyle = '#867276';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  // Top-left
  ctx.moveTo(x - gap - len, y);
  ctx.lineTo(x - gap, y);
  ctx.moveTo(x, y - gap - len);
  ctx.lineTo(x, y - gap);
  // Top-right
  ctx.moveTo(x + w + gap, y);
  ctx.lineTo(x + w + gap + len, y);
  ctx.moveTo(x + w, y - gap - len);
  ctx.lineTo(x + w, y - gap);
  // Bottom-left
  ctx.moveTo(x - gap - len, y + h);
  ctx.lineTo(x - gap, y + h);
  ctx.moveTo(x, y + h + gap);
  ctx.lineTo(x, y + h + gap + len);
  // Bottom-right
  ctx.moveTo(x + w + gap, y + h);
  ctx.lineTo(x + w + gap + len, y + h);
  ctx.moveTo(x + w, y + h + gap);
  ctx.lineTo(x + w, y + h + gap + len);
  ctx.stroke();
  ctx.restore();
}

function drawSnowSpecks(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  for (let i = 0; i < 18; i++) {
    const px = x + ((i * 53 + 17) % 94 + 3) * (w / 100);
    const py = y + ((i * 37 + 11) % 92 + 4) * (h / 100);
    const r = 2 + (i % 3) * 1.4;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export async function renderPrintSheet(
  canvas: HTMLCanvasElement,
  slots: ShotSlot[],
  paper: PaperType,
  note: string
): Promise<void> {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // High-res 4x6 dual-strip sheet (2x upscale of 480x720)
  const W = 960;
  const H = 1440;
  canvas.width = W;
  canvas.height = H;

  const paperOption = PAPER_OPTIONS.find((p) => p.id === paper) ?? PAPER_OPTIONS[0];
  const loadedImages = await Promise.all(
    slots.map(async (slot) => {
      try {
        return await loadImage(slot.src);
      } catch {
        return null;
      }
    })
  );

  // Sheet background
  ctx.fillStyle = '#FFF8F8';
  ctx.fillRect(0, 0, W, H);

  // Subtle center cut dashed line
  ctx.save();
  ctx.strokeStyle = '#D9C0C5';
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 10]);
  ctx.beginPath();
  ctx.moveTo(W / 2, 18);
  ctx.lineTo(W / 2, H - 18);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  const stripW = 384;
  const stripH = 1328;
  const stripY = 56;
  const offsets = [64, 512];
  const noteText = note.trim() || 'Happy Holidays!';

  offsets.forEach((offsetX) => {
    // Drop shadow for preview clarity
    ctx.save();
    ctx.fillStyle = paperOption.canvasHex;
    ctx.fillRect(offsetX, stripY, stripW, stripH);
    ctx.strokeStyle = '#D9C0C5';
    ctx.lineWidth = 2;
    ctx.strokeRect(offsetX, stripY, stripW, stripH);
    ctx.restore();

    drawCropTicks(ctx, offsetX, stripY, stripW, stripH);

    // Strip header stamp
    ctx.fillStyle = '#601132';
    ctx.font = '700 28px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('North Pole Snap', offsetX + 26, stripY + 52);

    ctx.fillStyle = '#544246';
    ctx.font = '500 20px "Fira Code", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('DEC 2026', offsetX + stripW - 26, stripY + 50);

    // Header divider
    ctx.strokeStyle = '#D9C0C5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(offsetX + 26, stripY + 68);
    ctx.lineTo(offsetX + stripW - 26, stripY + 68);
    ctx.stroke();

    // 3 photo frames (4:3 aspect ratio: 332x249... or taller 332x276 with cover crop matching design)
    const photoW = 332;
    const photoH = 292;
    const photoX = offsetX + 26;

    slots.forEach((slot, i) => {
      const photoY = stripY + 92 + i * (photoH + 28);
      const img = loadedImages[i];

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(photoX, photoY, photoW, photoH, 6);
      ctx.clip();

      if (img) {
        ctx.filter = slot.tintCss && slot.tintCss !== 'none' ? slot.tintCss : 'none';
        drawCoverImage(ctx, img, photoX, photoY, photoW, photoH, slot.cropInset ?? 0);
        ctx.filter = 'none';
      } else {
        ctx.fillStyle = '#EFDEE1';
        ctx.fillRect(photoX, photoY, photoW, photoH);
      }

      if (slot.snow) {
        drawSnowSpecks(ctx, photoX, photoY, photoW, photoH);
      }

      // Frame overlay
      drawFrameOverlay(ctx, slot.frame, photoX, photoY, photoW, photoH);

      // Placed stickers scaled proportionally to photo width
      (slot.stickers || []).forEach((st: PlacedSticker) => {
        const sx = photoX + (st.x / 100) * photoW;
        const sy = photoY + (st.y / 100) * photoH;
        const sSize = photoW * 0.14 * (st.scale ?? 1);
        drawStickerShape(ctx, st.type, sx, sy, sSize);
      });

      ctx.restore();

      ctx.strokeStyle = '#D9C0C5';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(photoX, photoY, photoW, photoH, 6);
      ctx.stroke();
    });

    // Footer divider
    const footerLineY = stripY + stripH - 142;
    ctx.strokeStyle = '#D9C0C5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(offsetX + 26, footerLineY);
    ctx.lineTo(offsetX + stripW - 26, footerLineY);
    ctx.stroke();

    // Holiday note
    ctx.fillStyle = '#601132';
    ctx.font = '700 30px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(noteText, offsetX + stripW / 2, footerLineY + 58, stripW - 44);

    // Print spec label
    ctx.fillStyle = '#544246';
    ctx.font = '500 18px "Fira Code", monospace';
    ctx.fillText('NORTH POLE BOOTH • 2×6 PRINT', offsetX + stripW / 2, footerLineY + 100, stripW - 36);
    ctx.textAlign = 'left';
  });
}
