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

  // Warm brushed alabaster-ivory museum plaque background
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, '#FAF7F0');
  bgGrad.addColorStop(0.5, '#F5F0E4');
  bgGrad.addColorStop(1, '#EFE8D8');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Crisp double classical brass borders with corner accents
  ctx.strokeStyle = '#8A682D';
  ctx.lineWidth = 14;
  ctx.strokeRect(46, 46, w - 92, h - 92);

  ctx.strokeStyle = '#C4A05A';
  ctx.lineWidth = 5;
  ctx.strokeRect(74, 74, w - 148, h - 148);

  const cornerInset = 74;
  const corners = [
    [cornerInset, cornerInset],
    [w - cornerInset, cornerInset],
    [cornerInset, h - cornerInset],
    [w - cornerInset, h - cornerInset],
  ];
  ctx.fillStyle = '#9C7838';
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#7E5E28';
  ctx.textAlign = 'center';
  ctx.font = '700 48px Inter, sans-serif';
  ctx.fillText('AUSSTELLUNGSHINWEIS', w / 2, 192);

  ctx.strokeStyle = '#B8934A';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 240, 236);
  ctx.lineTo(w / 2 + 240, 236);
  ctx.stroke();

  ctx.fillStyle = '#12151A';
  ctx.font = '700 106px Georgia, serif';
  ctx.fillText('Didaktische Rekonstruktion', w / 2, 376);

  ctx.fillStyle = '#242C35';
  ctx.font = '500 50px Inter, sans-serif';
  wrapText(
    ctx,
    'Raumhülle, Wandgliederung und Kassettendecke wurden nach klassizistischen Vorbildern um 1790 rekonstruiert. Alle ausgestellten Kunstwerke sind historisch belegte Originale.',
    w / 2,
    514,
    w - 260,
    74
  );

  ctx.fillStyle = '#7E5E28';
  ctx.font = '600 40px Inter, sans-serif';
  ctx.fillText('Anklicken für Leseposition und Weiterblick zur Kassettendecke', w / 2, 892);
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

function drawDaylightSky(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const w = canvas.width;
  const h = canvas.height;
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#8AB4D8');
  grad.addColorStop(0.32, '#C2DCF0');
  grad.addColorStop(0.68, '#EEF3F6');
  grad.addColorStop(0.88, '#FAF5E8');
  grad.addColorStop(1, '#FFF7E4');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Soft sunlit atmospheric glow toward the south horizon
  const sunGlow = ctx.createRadialGradient(w * 0.32, h * 0.64, 20, w * 0.32, h * 0.64, w * 0.85);
  sunGlow.addColorStop(0, 'rgba(255, 249, 232, 0.65)');
  sunGlow.addColorStop(0.55, 'rgba(255, 246, 224, 0.22)');
  sunGlow.addColorStop(1, 'rgba(255, 246, 224, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, w, h);
}

function drawEveningSky(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const w = canvas.width;
  const h = canvas.height;
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#0D1526');
  grad.addColorStop(0.55, '#152238');
  grad.addColorStop(1, '#1C2B46');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

function drawFloralCluster(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  flipX = 1
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale * flipX, scale);

  // Sage-olive classical leaves
  const leaves: Array<[number, number, number, number, number]> = [
    [-26, 8, 22, 8, -0.5],
    [-10, -24, 20, 7, -1.1],
    [24, 14, 22, 8, 0.45],
    [16, -20, 18, 7, 1.0],
    [0, 26, 20, 7, 1.45],
  ];
  for (const [lx, ly, rx, ry, rot] of leaves) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);
    ctx.fillStyle = '#7E8956';
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9BA570';
    ctx.beginPath();
    ctx.ellipse(3, -1, rx * 0.55, ry * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Coral-rose & cream blossoms
  const blossoms: Array<[number, number, number, string, string]> = [
    [-12, -4, 16, '#D6766B', '#E89E92'],
    [14, -8, 13, '#DF8B7D', '#F3C5BA'],
    [4, 14, 11, '#E5BE6C', '#F7E7BD'],
  ];
  for (const [bx, by, br, outer, inner] of blossoms) {
    for (let p = 0; p < 5; p += 1) {
      const ang = (p * Math.PI * 2) / 5;
      ctx.fillStyle = outer;
      ctx.beginPath();
      ctx.arc(bx + Math.cos(ang) * (br * 0.42), by + Math.sin(ang) * (br * 0.42), br * 0.56, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = inner;
    ctx.beginPath();
    ctx.arc(bx, by, br * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#C99B3B';
    ctx.beginPath();
    ctx.arc(bx, by, br * 0.18, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawJacobSilkDamask(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const w = canvas.width;
  const h = canvas.height;

  // Base golden-ochre satin silk ground (like Met Inv. 07.225.107)
  const sideGrad = ctx.createLinearGradient(0, 0, w, 0);
  sideGrad.addColorStop(0, '#CFA632');
  sideGrad.addColorStop(0.18, '#DFBA4A');
  sideGrad.addColorStop(0.5, '#E2BE52');
  sideGrad.addColorStop(0.82, '#DFBA4A');
  sideGrad.addColorStop(1, '#CFA632');
  ctx.fillStyle = sideGrad;
  ctx.fillRect(0, 0, w, h);

  // Broad luminous cream-ivory center medallion field
  const creamLeft = w * 0.23;
  const creamWidth = w * 0.54;
  const centerGrad = ctx.createRadialGradient(w * 0.5, h * 0.48, 40, w * 0.5, h * 0.48, w * 0.44);
  centerGrad.addColorStop(0, '#F7F1E2');
  centerGrad.addColorStop(0.75, '#EFE5CB');
  centerGrad.addColorStop(1, '#E3D3A6');
  ctx.fillStyle = centerGrad;
  ctx.fillRect(creamLeft, 0, creamWidth, h);

  // Twin vertical cream-ivory pearl-and-guilloche damask stripes
  const stripeXs = [w * 0.21, w * 0.79];
  for (const sx of stripeXs) {
    ctx.fillStyle = '#F4EEDC';
    ctx.fillRect(sx - 22, 0, 44, h);
    ctx.strokeStyle = '#C4A25E';
    ctx.lineWidth = 3;
    ctx.strokeRect(sx - 22, -4, 44, h + 8);

    for (let y = 18; y < h; y += 36) {
      ctx.strokeStyle = '#C4A25E';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(sx, y, 10, 14, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#FAF5E8';
      ctx.beginPath();
      ctx.arc(sx, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Subtle silk satin weave sheen lines
  ctx.fillStyle = 'rgba(255, 250, 232, 0.08)';
  for (let y = 0; y < h; y += 6) {
    ctx.fillRect(0, y, w, 2);
  }
  ctx.fillStyle = 'rgba(138, 102, 24, 0.06)';
  for (let x = 0; x < w; x += 8) {
    ctx.fillRect(x, 0, 2, h);
  }

  // Symmetrical neoclassical floral garlands around center medallion
  ctx.strokeStyle = '#89945E';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.48, w * 0.21, h * 0.27, 0, 0, Math.PI * 2);
  ctx.stroke();

  drawFloralCluster(ctx, w * 0.34, h * 0.3, 1.35, 1);
  drawFloralCluster(ctx, w * 0.66, h * 0.3, 1.35, -1);
  drawFloralCluster(ctx, w * 0.31, h * 0.52, 1.25, 1);
  drawFloralCluster(ctx, w * 0.69, h * 0.52, 1.25, -1);
  drawFloralCluster(ctx, w * 0.38, h * 0.72, 1.2, 1);
  drawFloralCluster(ctx, w * 0.62, h * 0.72, 1.2, -1);
  drawFloralCluster(ctx, w * 0.5, h * 0.2, 1.1, 1);
  drawFloralCluster(ctx, w * 0.5, h * 0.78, 1.15, -1);

  // Outer golden-yellow band floral sprays
  drawFloralCluster(ctx, w * 0.1, h * 0.28, 0.95, 1);
  drawFloralCluster(ctx, w * 0.9, h * 0.28, 0.95, -1);
  drawFloralCluster(ctx, w * 0.1, h * 0.72, 0.95, 1);
  drawFloralCluster(ctx, w * 0.9, h * 0.72, 0.95, -1);

  // Central classical medallion motif (delicate sepia-gold vignette)
  ctx.strokeStyle = 'rgba(176, 138, 72, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.48, 76, 94, 0, 0, Math.PI * 2);
  ctx.stroke();
  drawFloralCluster(ctx, w * 0.5, h * 0.48, 0.95, 1);
}

function drawLacqueredDoorWood(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const w = canvas.width;
  const h = canvas.height;
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, '#E3DBC8');
  grad.addColorStop(0.35, '#EAE2D1');
  grad.addColorStop(0.7, '#E5DDD0');
  grad.addColorStop(1, '#DFD6C3');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Fine vertical satin-lacquered timber pores & subtle brush strokes
  for (let x = 0; x < w; x += 2) {
    const wave = Math.sin(x * 0.045) * 0.5 + Math.cos(x * 0.13) * 0.5;
    const alpha = 0.018 + Math.abs(wave) * 0.028;
    ctx.fillStyle = wave > 0 ? `rgba(255, 252, 244, ${alpha})` : `rgba(116, 102, 80, ${alpha})`;
    ctx.fillRect(x, 0, 1.5, h);
  }

  // Subtle organic timber cathedral grain ribbons beneath cream lacquer
  for (let i = 0; i < 36; i += 1) {
    const cx = ((i * 89 + 41) % w);
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(138, 122, 98, 0.055)' : 'rgba(255, 252, 245, 0.065)';
    ctx.lineWidth = 1.2 + (i % 3) * 0.7;
    ctx.beginPath();
    ctx.moveTo(cx, 0);
    for (let y = 0; y <= h; y += 64) {
      const sway = Math.sin(y * 0.008 + i * 0.7) * (6 + (i % 5) * 2.5);
      ctx.lineTo(cx + sway, y);
    }
    ctx.stroke();
  }
}

function drawDarkWalnutWood(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const w = canvas.width;
  const h = canvas.height;
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, '#472B18');
  grad.addColorStop(0.3, '#5C3820');
  grad.addColorStop(0.65, '#4F301B');
  grad.addColorStop(1, '#633E24');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Rich European walnut grain fibers & dark heartwood pores
  for (let x = 0; x < w; x += 1) {
    const n = Math.sin(x * 0.11) + Math.cos(x * 0.29) * 0.6;
    ctx.fillStyle = n > 0 ? 'rgba(130, 82, 46, 0.14)' : 'rgba(28, 14, 6, 0.18)';
    ctx.fillRect(x, 0, 1, h);
  }

  for (let i = 0; i < 42; i += 1) {
    const base = (i * 37) % w;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(22, 10, 4, 0.34)' : 'rgba(148, 96, 56, 0.18)';
    ctx.lineWidth = 1.1 + (i % 4) * 0.6;
    ctx.beginPath();
    ctx.moveTo(base, 0);
    for (let y = 0; y <= h; y += 24) {
      ctx.lineTo(base + Math.sin(y * 0.02 + i) * 7, y);
    }
    ctx.stroke();
  }
}

function drawChasedGiltBronze(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const w = canvas.width;
  const h = canvas.height;
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#CFA64C');
  grad.addColorStop(0.45, '#E3BE66');
  grad.addColorStop(0.75, '#D4AC52');
  grad.addColorStop(1, '#C59A40');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Fine ormolu brushed & chased micro-sheen
  for (let y = 0; y < h; y += 2) {
    const s = Math.sin(y * 0.19) * 0.5 + 0.5;
    ctx.fillStyle = s > 0.5 ? 'rgba(255, 242, 198, 0.11)' : 'rgba(122, 86, 22, 0.08)';
    ctx.fillRect(0, y, w, 1);
  }
  for (let i = 0; i < 900; i += 1) {
    const px = (i * 67 + (i % 13) * 19) % w;
    const py = (i * 113 + (i % 11) * 17) % h;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 246, 212, 0.14)' : 'rgba(110, 76, 18, 0.12)';
    ctx.fillRect(px, py, 2, 1);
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
    width = 1024;
    height = 1024;
  } else if (key === 'lacquered-door-wood') {
    width = 1024;
    height = 1024;
  } else if (key === 'dark-walnut-wood' || key === 'chased-gilt-bronze') {
    width = 512;
    height = 512;
  } else if (key === 'daylight-sky' || key === 'evening-sky') {
    width = 512;
    height = 1024;
  } else if (key === 'jacob-silk-damask') {
    width = 1024;
    height = 1024;
  } else if (key === 'south-plaque') {
    width = 2048;
    height = 1024;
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
    case 'lacquered-door-wood':
      drawLacqueredDoorWood(canvas, ctx);
      break;
    case 'dark-walnut-wood':
      drawDarkWalnutWood(canvas, ctx);
      break;
    case 'chased-gilt-bronze':
      drawChasedGiltBronze(canvas, ctx);
      break;
    case 'daylight-sky':
      drawDaylightSky(canvas, ctx);
      break;
    case 'evening-sky':
      drawEveningSky(canvas, ctx);
      break;
    case 'jacob-silk-damask':
      drawJacobSilkDamask(canvas, ctx);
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
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 16;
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
