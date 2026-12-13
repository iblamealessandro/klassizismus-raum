import { useEffect, useState } from 'react';
import * as THREE from 'three';
import type { ArtworkFallbackKey } from '../types/museum';

const canvasTextureCache = new Map<ArtworkFallbackKey, THREE.CanvasTexture>();
const loadedImageCache = new Map<string, THREE.Texture>();
const previewUrlCache = new Map<ArtworkFallbackKey, string>();

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas context unavailable');
  }
  return [canvas, ctx];
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let currentY = y;
  for (let i = 0; i < words.length; i += 1) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

function drawClassicBorder(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  bg: string,
  accent: string
) {
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  ctx.lineWidth = 2;
  ctx.strokeRect(38, 38, w - 76, h - 76);
}

function drawCeilingBoard(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const w = canvas.width;
  const h = canvas.height;
  drawClassicBorder(ctx, w, h, '#20262D', '#C4A05A');

  ctx.fillStyle = '#F7F4EE';
  ctx.textAlign = 'center';
  ctx.font = '600 32px Georgia, serif';
  ctx.fillText('KASSETTENDECKE (REKONSTRUKTION)', w / 2, 86);
  ctx.fillStyle = '#D2B986';
  ctx.font = '500 19px Inter, sans-serif';
  ctx.fillText('Didaktische Raumhülle nach klassizistischen Vorbildern um 1790', w / 2, 118);

  const gridSize = 360;
  const startX = w / 2 - gridSize / 2;
  const startY = 170;
  const cell = gridSize / 3;
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      const cx = startX + col * cell;
      const cy = startY + row * cell;
      ctx.fillStyle = '#2C353F';
      ctx.fillRect(cx + 8, cy + 8, cell - 16, cell - 16);
      ctx.strokeStyle = '#C4A05A';
      ctx.lineWidth = 3;
      ctx.strokeRect(cx + 14, cy + 14, cell - 28, cell - 28);
      ctx.fillStyle = '#D4AF5A';
      ctx.beginPath();
      ctx.arc(cx + cell / 2, cy + cell / 2, 18, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = '#EAE4D8';
  ctx.font = '600 19px Inter, sans-serif';
  ctx.fillText('Transparenz-Hinweis: Rekonstruierte Decke als Vergleich zur antiken Geometrie', w / 2, 600);
}

function drawWallTextBoard(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const w = canvas.width;
  const h = canvas.height;
  drawClassicBorder(ctx, w, h, '#F7F4EE', '#B8965A');

  ctx.fillStyle = '#4A5D6A';
  ctx.textAlign = 'center';
  ctx.font = '600 22px Inter, sans-serif';
  ctx.fillText('ZENTRALER WANDTEXT DER AUSSTELLUNG', w / 2, 96);

  ctx.fillStyle = '#181B20';
  ctx.font = '700 44px Georgia, serif';
  let y = wrapText(
    ctx,
    'Zurück zur Klarheit: Warum Europa die Antike neu entdeckte',
    w / 2,
    168,
    w - 150,
    54
  );

  ctx.strokeStyle = '#B8965A';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 140, y - 14);
  ctx.lineTo(w / 2 + 140, y - 14);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#252930';
  ctx.font = '400 24px Inter, sans-serif';
  y = wrapText(
    ctx,
    'Schau dich in diesem Raum einmal in Ruhe um: Welche geraden Linien, Säulen und symmetrischen Muster fallen dir zuerst ins Auge? In der zweiten Hälfte des 18. Jahrhunderts veränderte sich der Geschmack in ganz Europa. Nach den Ausgrabungen von Herculaneum ab 1737 und Pompeji ab 1748 entstand eine große Begeisterung für die griechische und römische Antike.',
    92,
    y + 34,
    w - 184,
    36
  );

  y = wrapText(
    ctx,
    'Statt üppiger Schnörkel des Rokoko suchten Künstler, Architekten und Handwerker ruhige Proportionen, klare Konturen und eine verständliche Ordnung. Dieser Stil heißt Klassizismus und verband Kunst mit den Ideen der Aufklärung: Vernunft, Haltung und moralische Überzeugungen rückten in den Mittelpunkt.',
    92,
    y + 18,
    w - 184,
    36
  );

  ctx.fillStyle = '#4A5D6A';
  ctx.fillRect(140, h - 122, w - 280, 56);
  ctx.fillStyle = '#F7F4EE';
  ctx.textAlign = 'center';
  ctx.font = '600 22px Inter, sans-serif';
  ctx.fillText('Anklicken für kompletten Wandtext & Hintergrund zur Ausstellung', w / 2, h - 86);
}

function drawSouthPlaque(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const w = canvas.width;
  const h = canvas.height;
  drawClassicBorder(ctx, w, h, '#F4EFE4', '#B8965A');

  ctx.fillStyle = '#8A6D38';
  ctx.textAlign = 'center';
  ctx.font = '700 22px Inter, sans-serif';
  ctx.fillText('AUSSTELLUNGSHINWEIS', w / 2, 100);

  ctx.fillStyle = '#181B20';
  ctx.font = '700 42px Georgia, serif';
  ctx.fillText('Didaktische Rekonstruktion', w / 2, 174);

  ctx.fillStyle = '#4A5D6A';
  ctx.font = '400 23px Inter, sans-serif';
  wrapText(
    ctx,
    'Raumhülle und Kassettendecke nach klassizistischen Vorbildern um 1790. Anklicken für Station 9.',
    w / 2,
    242,
    w - 140,
    34
  );
}

function drawQrBoard(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const w = canvas.width;
  const h = canvas.height;
  drawClassicBorder(ctx, w, h, '#F7F4EE', '#181B20');

  ctx.fillStyle = '#181B20';
  ctx.textAlign = 'center';
  ctx.font = '700 32px Georgia, serif';
  ctx.fillText('ANALOG & DIGITAL', w / 2, 92);

  ctx.fillStyle = '#4A5D6A';
  ctx.font = '500 20px Inter, sans-serif';
  ctx.fillText('QR-Zugang zu Museumsdatenbanken', w / 2, 128);

  const qrSize = 280;
  const qx = w / 2 - qrSize / 2;
  const qy = 165;
  const cells = 14;
  const cell = qrSize / cells;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(qx - 14, qy - 14, qrSize + 28, qrSize + 28);
  ctx.fillStyle = '#181B20';

  for (let r = 0; r < cells; r += 1) {
    for (let c = 0; c < cells; c += 1) {
      const inFinder =
        (r < 4 && c < 4) ||
        (r < 4 && c >= cells - 4) ||
        (r >= cells - 4 && c < 4);
      if (inFinder) {
        const isBorder =
          r === 0 ||
          c === 0 ||
          r === 3 ||
          c === 3 ||
          r === cells - 1 ||
          c === cells - 1 ||
          r === cells - 4 ||
          c === cells - 4;
        const isCenter =
          (r >= 1 && r <= 2 && c >= 1 && c <= 2) ||
          (r >= 1 && r <= 2 && c >= cells - 3 && c <= cells - 2) ||
          (r >= cells - 3 && r <= cells - 2 && c >= 1 && c <= 2);
        if (isBorder || isCenter) {
          ctx.fillRect(qx + c * cell, qy + r * cell, cell - 1, cell - 1);
        }
      } else if ((r * 7 + c * 13 + r * c) % 3 === 0) {
        ctx.fillRect(qx + c * cell, qy + r * cell, cell - 1, cell - 1);
      }
    }
  }

  ctx.fillStyle = '#181B20';
  ctx.font = '600 21px Inter, sans-serif';
  ctx.fillText('Met Museum | Art Institute | SMB Berlin', w / 2, 512);
  ctx.fillStyle = '#4A5D6A';
  ctx.font = '400 18px Inter, sans-serif';
  ctx.fillText('Klicken für Analog-Digital-Konzept', w / 2, 548);
}

function drawRedPorphyry(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const w = canvas.width;
  const h = canvas.height;
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#47141A');
  grad.addColorStop(0.5, '#591B23');
  grad.addColorStop(1, '#3D1015');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Translucent mineral veining
  for (let v = 0; v < 26; v += 1) {
    ctx.beginPath();
    let vx = ((v * 59) % w) - 40;
    let vy = (v * 83) % h;
    ctx.moveTo(vx, vy);
    for (let seg = 0; seg < 6; seg += 1) {
      vx += 52 + ((v * 17 + seg * 29) % 45);
      vy += ((v + seg) % 2 === 0 ? 1 : -1) * (14 + ((v * 11 + seg * 19) % 26));
      ctx.lineTo(vx, vy);
    }
    ctx.strokeStyle =
      v % 3 === 0 ? 'rgba(186, 118, 120, 0.16)' : 'rgba(28, 7, 10, 0.28)';
    ctx.lineWidth = v % 4 === 0 ? 2.6 : 1.3;
    ctx.stroke();
  }

  // Fine rosy-cream & dark feldspar porphyry crystal inclusions
  for (let i = 0; i < 2400; i += 1) {
    const x = (i * 73 + (i % 7) * 19) % w;
    const y = (i * 137 + (i % 11) * 23) % h;
    const r = (i % 3) * 0.65 + 0.7;
    if (i % 5 === 0) {
      ctx.fillStyle = 'rgba(232, 204, 198, 0.42)';
    } else if (i % 5 === 1) {
      ctx.fillStyle = 'rgba(204, 152, 148, 0.28)';
    } else {
      ctx.fillStyle = 'rgba(30, 8, 12, 0.34)';
    }
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGenericArtworkFallback(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  title: string,
  subtitle: string
) {
  const w = canvas.width;
  const h = canvas.height;
  drawClassicBorder(ctx, w, h, '#222830', '#C4A05A');

  ctx.fillStyle = '#181C22';
  ctx.fillRect(80, 160, w - 160, h - 320);

  ctx.fillStyle = '#F7F4EE';
  ctx.textAlign = 'center';
  ctx.font = '600 32px Georgia, serif';
  wrapText(ctx, title, w / 2, h / 2 - 20, w - 220, 42);
  ctx.fillStyle = '#D2B986';
  ctx.font = '400 22px Inter, sans-serif';
  wrapText(ctx, subtitle, w / 2, h / 2 + 56, w - 220, 30);
}

export function getProceduralCanvasTexture(key: ArtworkFallbackKey): THREE.CanvasTexture {
  const existing = canvasTextureCache.get(key);
  if (existing) {
    return existing;
  }

  let width = 1024;
  let height = 768;
  if (key === 'red-porphyry') {
    width = 512;
    height = 512;
  } else if (key === 'south-plaque') {
    width = 1024;
    height = 384;
  } else if (key === 'qr-board') {
    width = 640;
    height = 640;
  } else if (key === 'jacob-armstuhl') {
    width = 768;
    height = 792;
  }

  const [canvas, ctx] = makeCanvas(width, height);

  switch (key) {
    case 'kassettendecke':
      drawCeilingBoard(canvas, ctx);
      break;
    case 'wall-text-board':
      drawWallTextBoard(canvas, ctx);
      break;
    case 'south-plaque':
      drawSouthPlaque(canvas, ctx);
      break;
    case 'qr-board':
      drawQrBoard(canvas, ctx);
      break;
    case 'red-porphyry':
      drawRedPorphyry(canvas, ctx);
      break;
    case 'brandenburger-tor':
      drawGenericArtworkFallback(canvas, ctx, 'Brandenburger Tor (1796)', 'Carl Gotthard Langhans, Berlin');
      break;
    case 'wedgwood-portland':
      drawGenericArtworkFallback(canvas, ctx, 'Josiah Wedgwood: Portland-Vase', 'ca. 1790 bis 1796, Jasperware');
      break;
    case 'schadow-prinzessinnen':
      drawGenericArtworkFallback(canvas, ctx, 'Johann Gottfried Schadow: Prinzessinnengruppe', '1795 bis 1797, Carrara-Marmor');
      break;
    case 'david-sokrates':
      drawGenericArtworkFallback(canvas, ctx, 'Jacques-Louis David: Der Tod des Sokrates', '1787, Öl auf Leinwand');
      break;
    case 'kauffmann-telemach':
      drawGenericArtworkFallback(canvas, ctx, 'Angelika Kauffmann: Die Trauer des Telemach', '1783, Öl auf Leinwand');
      break;
    case 'piranesi-pantheon':
      drawGenericArtworkFallback(canvas, ctx, 'Giovanni Battista Piranesi: Ansicht des Pantheons', 'ca. 1761, Radierung');
      break;
    case 'jacob-armstuhl':
      drawGenericArtworkFallback(canvas, ctx, 'Georges Jacob: Armstuhl (Fauteuil)', '1788, Vergoldetes Nussbaumholz');
      break;
    case 'valadier-kandelaber':
      drawGenericArtworkFallback(canvas, ctx, 'Luigi Valadier: Fünfflammige Kandelaber', '1774, Rom, Porphyr & Bronze');
      break;
  }

  try {
    previewUrlCache.set(key, canvas.toDataURL('image/png'));
  } catch {
    // Ignore preview export failures in headless tests
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  canvasTextureCache.set(key, texture);
  return texture;
}

export function getPreviewDataUrl(key: ArtworkFallbackKey): string {
  if (!previewUrlCache.has(key)) {
    getProceduralCanvasTexture(key);
  }
  return previewUrlCache.get(key) ?? '';
}

export function useArtworkTexture(
  imageUrl: string | null,
  fallbackKey: ArtworkFallbackKey
): THREE.Texture {
  const [texture, setTexture] = useState<THREE.Texture>(() => {
    if (imageUrl && loadedImageCache.has(imageUrl)) {
      return loadedImageCache.get(imageUrl)!;
    }
    return getProceduralCanvasTexture(fallbackKey);
  });

  useEffect(() => {
    const fallbackTex = getProceduralCanvasTexture(fallbackKey);
    if (!imageUrl) {
      setTexture(fallbackTex);
      return;
    }
    const cached = loadedImageCache.get(imageUrl);
    if (cached) {
      setTexture(cached);
      return;
    }

    let cancelled = false;
    const loader = new THREE.TextureLoader();
    loader.load(
      imageUrl,
      (loaded) => {
        if (cancelled) {
          loaded.dispose();
          return;
        }
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.anisotropy = 8;
        loaded.needsUpdate = true;
        loadedImageCache.set(imageUrl, loaded);
        setTexture(loaded);
      },
      undefined,
      () => {
        if (!cancelled) {
          setTexture(fallbackTex);
        }
      }
    );

    return () => {
      cancelled = true;
    };
  }, [imageUrl, fallbackKey]);

  return texture;
}
