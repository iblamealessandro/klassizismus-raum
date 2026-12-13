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

function drawBrandenburgerTorBoard(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const w = canvas.width;
  const h = canvas.height;
  drawClassicBorder(ctx, w, h, '#F5F0E4', '#9E7D43');

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(74, 93, 106, 0.12)';
  ctx.lineWidth = 1;
  for (let gx = 64; gx < w - 64; gx += 48) {
    ctx.beginPath();
    ctx.moveTo(gx, 110);
    ctx.lineTo(gx, h - 120);
    ctx.stroke();
  }
  for (let gy = 110; gy < h - 120; gy += 48) {
    ctx.beginPath();
    ctx.moveTo(64, gy);
    ctx.lineTo(w - 64, gy);
    ctx.stroke();
  }

  // Title header
  ctx.fillStyle = '#181B20';
  ctx.textAlign = 'center';
  ctx.font = '600 34px Georgia, serif';
  ctx.fillText('ARCHITEKTURTAFEL: BRANDENBURGER TOR', w / 2, 86);
  ctx.fillStyle = '#4A5D6A';
  ctx.font = '500 20px Inter, sans-serif';
  ctx.fillText('Carl Gotthard Langhans, Berlin, 1788 bis 1791 (Quadriga 1793)', w / 2, 118);

  // Architectural elevation drawing
  const baseY = 530;
  const gateLeft = 170;
  const gateWidth = 684;
  const colCount = 6;

  // Steps
  ctx.fillStyle = '#DCD4C4';
  ctx.fillRect(gateLeft - 24, baseY, gateWidth + 48, 22);
  ctx.fillRect(gateLeft - 12, baseY - 14, gateWidth + 24, 14);

  // Dark inner passage background
  ctx.fillStyle = '#2F3B45';
  ctx.fillRect(gateLeft + 18, baseY - 240, gateWidth - 36, 226);

  // Doric columns
  const colPositions = [
    gateLeft + 36,
    gateLeft + 150,
    gateLeft + 264,
    gateLeft + 420,
    gateLeft + 534,
    gateLeft + 648,
  ];
  colPositions.forEach((cx) => {
    const grad = ctx.createLinearGradient(cx - 18, 0, cx + 18, 0);
    grad.addColorStop(0, '#D8CFC0');
    grad.addColorStop(0.5, '#FBF8F2');
    grad.addColorStop(1, '#BEB4A4');
    ctx.fillStyle = grad;
    ctx.fillRect(cx - 16, baseY - 234, 32, 220);

    // Fluting lines
    ctx.strokeStyle = 'rgba(90,82,70,0.35)';
    ctx.lineWidth = 1.5;
    for (let f = -10; f <= 10; f += 5) {
      ctx.beginPath();
      ctx.moveTo(cx + f, baseY - 230);
      ctx.lineTo(cx + f, baseY - 16);
      ctx.stroke();
    }

    // Doric capital (echinus + abacus)
    ctx.fillStyle = '#EFE9DD';
    ctx.fillRect(cx - 22, baseY - 246, 44, 12);
    ctx.strokeStyle = '#7A6F5E';
    ctx.strokeRect(cx - 22, baseY - 246, 44, 12);
  });

  // Entablature & Triglyph frieze
  ctx.fillStyle = '#EBE3D5';
  ctx.fillRect(gateLeft - 8, baseY - 300, gateWidth + 16, 54);
  ctx.strokeStyle = '#7A6F5E';
  ctx.lineWidth = 2;
  ctx.strokeRect(gateLeft - 8, baseY - 300, gateWidth + 16, 54);
  for (let tx = gateLeft + 12; tx < gateLeft + gateWidth - 20; tx += 36) {
    ctx.fillStyle = '#CFC5B4';
    ctx.fillRect(tx, baseY - 284, 14, 24);
  }

  // Attic
  ctx.fillStyle = '#E5DDD0';
  ctx.fillRect(gateLeft + 160, baseY - 348, gateWidth - 320, 48);
  ctx.strokeRect(gateLeft + 160, baseY - 348, gateWidth - 320, 48);

  // Stylized Quadriga silhouette
  ctx.fillStyle = '#B8965A';
  ctx.beginPath();
  ctx.arc(w / 2, baseY - 385, 22, 0, Math.PI * 2);
  ctx.fill();
  for (let hIdx = -1.5; hIdx <= 1.5; hIdx += 1) {
    const hx = w / 2 + hIdx * 36;
    ctx.fillRect(hx - 8, baseY - 388, 16, 40);
    ctx.beginPath();
    ctx.arc(hx, baseY - 394, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Annotations
  ctx.fillStyle = '#181B20';
  ctx.font = '600 18px Inter, sans-serif';
  ctx.fillText('Vorbild: Athener Propyläen | Dorische Säulenordnung ohne Fußsockel | Breite Mitteldurchfahrt', w / 2, 595);

  // Scale bar
  ctx.strokeStyle = '#181B20';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(260, 645);
  ctx.lineTo(764, 645);
  ctx.stroke();
  for (let i = 0; i <= 4; i += 1) {
    const sx = 260 + i * 126;
    ctx.beginPath();
    ctx.moveTo(sx, 637);
    ctx.lineTo(sx, 653);
    ctx.stroke();
  }
  ctx.fillStyle = '#4A5D6A';
  ctx.font = '500 17px Inter, sans-serif';
  ctx.fillText('Maßstab Bauwerk: ca. 65,5 m Gesamtbreite und 26 m Höhe bis zur Quadriga', w / 2, 682);
  void colCount;
}

function drawWedgwoodBoard(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const w = canvas.width;
  const h = canvas.height;
  drawClassicBorder(ctx, w, h, '#F5F0E4', '#B8965A');

  ctx.fillStyle = '#181B20';
  ctx.textAlign = 'center';
  ctx.font = '600 34px Georgia, serif';
  ctx.fillText('WEDGWOOD PORTLAND-VASE', w / 2, 86);
  ctx.fillStyle = '#4A5D6A';
  ctx.font = '500 20px Inter, sans-serif';
  ctx.fillText('Josiah Wedgwood & Sons, Etruria / England, um 1790 (Jasperware)', w / 2, 118);

  // Medallion oval background
  const cx = w / 2;
  const cy = 370;
  ctx.fillStyle = '#1E2530';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 220, 210, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#C4A05A';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Amphora silhouette
  const vaseGrad = ctx.createLinearGradient(cx - 110, cy, cx + 110, cy);
  vaseGrad.addColorStop(0, '#141922');
  vaseGrad.addColorStop(0.35, '#2C3748');
  vaseGrad.addColorStop(0.65, '#222A38');
  vaseGrad.addColorStop(1, '#10141C');
  ctx.fillStyle = vaseGrad;

  ctx.beginPath();
  ctx.moveTo(cx - 58, cy - 155);
  ctx.lineTo(cx + 58, cy - 155);
  ctx.bezierCurveTo(cx + 38, cy - 110, cx + 44, cy - 75, cx + 98, cy - 30);
  ctx.bezierCurveTo(cx + 128, cy + 25, cx + 102, cy + 120, cx + 52, cy + 160);
  ctx.lineTo(cx - 52, cy + 160);
  ctx.bezierCurveTo(cx - 102, cy + 120, cx - 128, cy + 25, cx - 98, cy - 30);
  ctx.bezierCurveTo(cx - 44, cy - 75, cx - 38, cy - 110, cx - 58, cy - 155);
  ctx.closePath();
  ctx.fill();

  // Handles
  ctx.strokeStyle = '#333F52';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(cx - 48, cy - 120);
  ctx.bezierCurveTo(cx - 135, cy - 120, cx - 140, cy - 15, cx - 96, cy - 15);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + 48, cy - 120);
  ctx.bezierCurveTo(cx + 135, cy - 120, cx + 140, cy - 15, cx + 96, cy - 15);
  ctx.stroke();

  // White cameo relief figures
  ctx.fillStyle = '#F3EFE6';
  const figureXs = [cx - 54, cx, cx + 54];
  figureXs.forEach((fx, idx) => {
    ctx.beginPath();
    ctx.arc(fx, cy - 12 + (idx === 1 ? -6 : 0), 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(fx - 18, cy + 8);
    ctx.lineTo(fx + 18, cy + 8);
    ctx.lineTo(fx + 24, cy + 95);
    ctx.lineTo(fx - 24, cy + 95);
    ctx.closePath();
    ctx.fill();
  });

  // White meander rim
  ctx.fillStyle = '#EFE9DD';
  ctx.fillRect(cx - 60, cy - 158, 120, 10);

  ctx.fillStyle = '#181B20';
  ctx.font = '600 20px Inter, sans-serif';
  ctx.fillText('Blauschwarzes mattes Steinzeug (Jasperware) mit aufgelegten weißen Reliefs', w / 2, 635);
  ctx.fillStyle = '#4A5D6A';
  ctx.font = '500 18px Inter, sans-serif';
  ctx.fillText('Vorbild: Römische Kameenglas-Vase | Victoria and Albert Museum, London', w / 2, 670);
}

function drawPrinzessinnenBoard(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const w = canvas.width;
  const h = canvas.height;
  drawClassicBorder(ctx, w, h, '#F2EEE5', '#B8965A');

  ctx.fillStyle = '#181B20';
  ctx.textAlign = 'center';
  ctx.font = '600 32px Georgia, serif';
  ctx.fillText('PRINZESSINNENGRUPPE', w / 2, 86);
  ctx.fillStyle = '#4A5D6A';
  ctx.font = '500 19px Inter, sans-serif';
  ctx.fillText('Johann Gottfried Schadow, Berlin, 1795 bis 1797 (Carrara-Marmor)', w / 2, 118);

  // Pedestal
  ctx.fillStyle = '#DAD4C8';
  ctx.fillRect(w / 2 - 140, 520, 280, 90);
  ctx.strokeStyle = '#9C9486';
  ctx.strokeRect(w / 2 - 140, 520, 280, 90);

  // Two draped marble figures
  const drawFigure = (fx: number, heightOffset: number, lean: number) => {
    const grad = ctx.createLinearGradient(fx - 45, 200, fx + 45, 520);
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.5, '#F0ECE2');
    grad.addColorStop(1, '#D8D2C6');
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.arc(fx + lean * 12, 220 + heightOffset, 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(fx - 34 + lean * 8, 255 + heightOffset);
    ctx.lineTo(fx + 34 + lean * 8, 255 + heightOffset);
    ctx.lineTo(fx + 54, 520);
    ctx.lineTo(fx - 54, 520);
    ctx.closePath();
    ctx.fill();
  };

  drawFigure(w / 2 - 58, 0, 0.4);
  drawFigure(w / 2 + 56, 22, -0.5);

  ctx.fillStyle = '#4A5D6A';
  ctx.font = '500 18px Inter, sans-serif';
  ctx.fillText('Alte Nationalgalerie, Staatliche Museen zu Berlin', w / 2, 668);
}

function drawCeilingBoard(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const w = canvas.width;
  const h = canvas.height;
  drawClassicBorder(ctx, w, h, '#F5F1E8', '#B8965A');

  ctx.fillStyle = '#181B20';
  ctx.textAlign = 'center';
  ctx.font = '600 32px Georgia, serif';
  ctx.fillText('KASSETTENDECKE (REKONSTRUKTION)', w / 2, 86);
  ctx.fillStyle = '#4A5D6A';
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
      ctx.fillStyle = '#E6DEC9';
      ctx.fillRect(cx + 8, cy + 8, cell - 16, cell - 16);
      ctx.strokeStyle = '#B8965A';
      ctx.lineWidth = 3;
      ctx.strokeRect(cx + 14, cy + 14, cell - 28, cell - 28);
      ctx.fillStyle = '#C9A45A';
      ctx.beginPath();
      ctx.arc(cx + cell / 2, cy + cell / 2, 18, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = '#181B20';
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

  // Interactive footer pill
  ctx.fillStyle = '#4A5D6A';
  ctx.fillRect(140, h - 122, w - 280, 56);
  ctx.fillStyle = '#F7F4EE';
  ctx.textAlign = 'center';
  ctx.font = '600 22px Inter, sans-serif';
  ctx.fillText('Anklicken für kompletten Wandtext, Einfache Sprache & Audio-Guide', w / 2, h - 86);
}

function drawCeilingPlaque(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const w = canvas.width;
  const h = canvas.height;
  drawClassicBorder(ctx, w, h, '#181B20', '#C4A05A');

  ctx.fillStyle = '#C4A05A';
  ctx.textAlign = 'center';
  ctx.font = '700 26px Inter, sans-serif';
  ctx.fillText('STATION 9: TRANSPARENZ-HINWEIS', w / 2, 102);

  ctx.fillStyle = '#F7F4EE';
  ctx.font = '700 44px Georgia, serif';
  ctx.fillText('Didaktische Rekonstruktion', w / 2, 172);

  ctx.fillStyle = '#DDD6C7';
  ctx.font = '400 24px Inter, sans-serif';
  wrapText(
    ctx,
    'Kassettendecke und Raumhülle nach Vorbildern um 1790. Anklicken für Erklärung und Vergleich mit den Originalexponaten.',
    w / 2,
    236,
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

  // Stylized deterministic QR grid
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
  ctx.font = '600 22px Inter, sans-serif';
  ctx.fillText('Met Museum | V&A London | SMB Berlin', w / 2, 512);
  ctx.fillStyle = '#4A5D6A';
  ctx.font = '400 18px Inter, sans-serif';
  ctx.fillText('Klicken für Analog-Digital-Konzept', w / 2, 548);
}

function drawParquetFloor(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = '#A77D52';
  ctx.fillRect(0, 0, w, h);

  const half = w / 2;
  const colors = ['#A77E54', '#9A7047', '#B2895D', '#8F6740'];

  for (let qy = 0; qy < 2; qy += 1) {
    for (let qx = 0; qx < 2; qx += 1) {
      const ox = qx * half;
      const oy = qy * half;

      // Outer border of parquet cassette
      ctx.fillStyle = '#87603B';
      ctx.fillRect(ox, oy, half, half);
      ctx.fillStyle = '#AA8157';
      ctx.fillRect(ox + 16, oy + 16, half - 32, half - 32);

      // Diagonal inner parquet strips
      const inner = half - 32;
      const step = inner / 4;
      for (let i = 0; i < 4; i += 1) {
        for (let j = 0; j < 4; j += 1) {
          ctx.fillStyle = colors[(i + j + qx + qy) % colors.length];
          ctx.fillRect(ox + 16 + j * step + 1, oy + 16 + i * step + 1, step - 2, step - 2);
        }
      }

      // Cross inlay lines
      ctx.strokeStyle = '#6B4B2D';
      ctx.lineWidth = 3;
      ctx.strokeRect(ox + 2, oy + 2, half - 4, half - 4);
      ctx.strokeRect(ox + 16, oy + 16, half - 32, half - 32);
    }
  }
}

function drawCarraraMarble(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = '#F3F0EA';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(145, 148, 154, 0.25)';
  for (let i = 0; i < 16; i += 1) {
    ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath();
    let x = (i * 41) % w;
    let y = 0;
    ctx.moveTo(x, y);
    while (y < h) {
      y += 32;
      x += Math.sin(y * 0.03 + i) * 18;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

function drawRedPorphyry(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = '#5B1F23';
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 900; i += 1) {
    const x = (i * 73) % w;
    const y = (i * 137) % h;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(232, 198, 194, 0.35)' : 'rgba(38, 10, 14, 0.45)';
    ctx.fillRect(x, y, 3, 3);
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
  drawClassicBorder(ctx, w, h, '#EAE3D3', '#9E7D43');

  ctx.fillStyle = '#2B343D';
  ctx.fillRect(80, 160, w - 160, h - 320);

  ctx.fillStyle = '#F7F4EE';
  ctx.textAlign = 'center';
  ctx.font = '600 34px Georgia, serif';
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
  if (key === 'parquet-floor' || key === 'carrara-marble' || key === 'red-porphyry') {
    width = 512;
    height = 512;
  } else if (key === 'ceiling-plaque') {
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
    case 'brandenburger-tor':
      drawBrandenburgerTorBoard(canvas, ctx);
      break;
    case 'wedgwood-portland':
      drawWedgwoodBoard(canvas, ctx);
      break;
    case 'schadow-prinzessinnen':
      drawPrinzessinnenBoard(canvas, ctx);
      break;
    case 'kassettendecke':
      drawCeilingBoard(canvas, ctx);
      break;
    case 'wall-text-board':
      drawWallTextBoard(canvas, ctx);
      break;
    case 'ceiling-plaque':
      drawCeilingPlaque(canvas, ctx);
      break;
    case 'qr-board':
      drawQrBoard(canvas, ctx);
      break;
    case 'parquet-floor':
      drawParquetFloor(canvas, ctx);
      break;
    case 'carrara-marble':
      drawCarraraMarble(canvas, ctx);
      break;
    case 'red-porphyry':
      drawRedPorphyry(canvas, ctx);
      break;
    case 'david-sokrates':
      drawGenericArtworkFallback(canvas, ctx, 'Jacques-Louis David: Der Tod des Sokrates', '1787, Öl auf Leinwand');
      break;
    case 'kauffmann-telemach':
      drawGenericArtworkFallback(canvas, ctx, 'Angelika Kauffmann: Die Trauer des Telemach', '1783, Öl auf Leinwand');
      break;
    case 'piranesi-pantheon':
      drawGenericArtworkFallback(canvas, ctx, 'Giovanni Battista Piranesi: Ansicht des Pantheons', 'ca. 1761, Radierung auf Papier');
      break;
    case 'jacob-armstuhl':
      drawGenericArtworkFallback(canvas, ctx, 'Georges Jacob: Armstuhl (Fauteuil)', '1788, Vergoldetes Nussbaumholz');
      break;
    case 'valadier-kandelaber':
      drawGenericArtworkFallback(canvas, ctx, 'Luigi Valadier: Fünfflammige Kandelaber', 'ca. 1774 bis 1785, Porphyr & Bronze');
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

  if (key === 'parquet-floor') {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(6, 5);
  }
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
