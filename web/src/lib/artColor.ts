import { useEffect, useState } from 'react';

const FALLBACK = '#506182'; // slate, as in the reference

/**
 * Samples the cover's most characterful colour and mutes it into a tile tone for the accent tiles.
 * Needs CORS on the image (i.scdn.co sends it). Returns slate for no art or grey art.
 */
export function useArtworkAccent(url: string | null | undefined): string {
  const [accent, setAccent] = useState(FALLBACK);

  useEffect(() => {
    if (!url) {
      setAccent(FALLBACK);
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!cancelled) setAccent(sample(img) ?? FALLBACK);
    };
    img.src = url;
    return () => {
      cancelled = true;
    };
  }, [url]);

  return accent;
}

function sample(img: HTMLImageElement): string | null {
  const size = 24;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  try {
    ctx.drawImage(img, 0, 0, size, size);
    const { data } = ctx.getImageData(0, 0, size, size);

    // Weight each pixel by its saturation so a small vivid area beats a large grey one.
    let r = 0, g = 0, b = 0, weight = 0, satSum = 0;
    for (let i = 0; i < data.length; i += 4) {
      const [, s, l] = rgbToHsl(data[i]!, data[i + 1]!, data[i + 2]!);
      satSum += s;
      const w = s * s * (1 - Math.abs(l - 0.5) * 1.6);
      if (w <= 0) continue;
      r += data[i]! * w;
      g += data[i + 1]! * w;
      b += data[i + 2]! * w;
      weight += w;
    }
    // Near-neutral art has no colour worth borrowing: keep the reference slate.
    if (weight < 1 || satSum / (size * size) < 0.18) return null;

    const [h, s] = rgbToHsl(r / weight, g / weight, b / weight);
    // A muted, mid-dark tone like the reference's slate tile: off-white text must read on it.
    return `hsl(${Math.round(h * 360)} ${Math.round(Math.min(Math.max(s * 0.6, 0.24), 0.36) * 100)}% 38%)`;
  } catch {
    return null; // tainted canvas (no CORS)
  }
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h / 6, s, l];
}
