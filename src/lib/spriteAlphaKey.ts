/**
 * Fast, non-blocking studio white-backdrop alpha keyer using edge-seeded BFS flood-fill
 * + tight transparent-bound cropping + Blob ObjectURL output (zero base64 main-thread bloat).
 */

export interface KeyedSpriteAsset {
  dataUrl: string;
  aspectRatio: number;
}

const spriteCache = new Map<string, Promise<KeyedSpriteAsset>>();

function isBackgroundCandidate(r: number, g: number, b: number): boolean {
  const min = Math.min(r, g, b);
  const max = Math.max(r, g, b);
  const chroma = max - min;
  return min >= 224 && chroma <= 26;
}

function isSoftEdgeCandidate(r: number, g: number, b: number): boolean {
  const min = Math.min(r, g, b);
  const max = Math.max(r, g, b);
  const chroma = max - min;
  return min >= 198 && chroma <= 34;
}

function scheduleIdle(cb: () => void) {
  const ric =
    typeof globalThis !== 'undefined'
      ? (
          globalThis as unknown as {
            requestIdleCallback?: (fn: () => void, opts?: { timeout: number }) => void;
          }
        ).requestIdleCallback
      : undefined;
  if (typeof ric === 'function') {
    ric(cb, { timeout: 120 });
  } else {
    globalThis.setTimeout(cb, 0);
  }
}

function canvasToAssetUrl(canvas: HTMLCanvasElement, fallback: string): Promise<string> {
  return new Promise((resolve) => {
    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(URL.createObjectURL(blob));
          } else {
            resolve(fallback);
          }
        },
        'image/png'
      );
    } else {
      resolve(canvas.toDataURL('image/png'));
    }
  });
}

export function loadKeyedSprite(src: string, maxDim = 180): Promise<KeyedSpriteAsset> {
  const key = `${src}::${maxDim}`;
  const existing = spriteCache.get(key);
  if (existing) return existing;

  const task = new Promise<KeyedSpriteAsset>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => {
      scheduleIdle(() => {
        try {
          const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
          const w = Math.max(32, Math.round((img.naturalWidth || 180) * scale));
          const h = Math.max(32, Math.round((img.naturalHeight || 180) * scale));

          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          if (!ctx) {
            resolve({ dataUrl: src, aspectRatio: w / h });
            return;
          }

          ctx.drawImage(img, 0, 0, w, h);
          const imageData = ctx.getImageData(0, 0, w, h);
          const data = imageData.data;

          const visited = new Uint8Array(w * h);
          const isBg = new Uint8Array(w * h);
          const queue = new Int32Array(w * h);
          let head = 0;
          let tail = 0;

          const enqueue = (x: number, y: number) => {
            const idx = y * w + x;
            if (visited[idx]) return;
            const p = idx * 4;
            if (isBackgroundCandidate(data[p], data[p + 1], data[p + 2])) {
              visited[idx] = 1;
              isBg[idx] = 1;
              queue[tail++] = idx;
            }
          };

          for (let x = 0; x < w; x++) {
            enqueue(x, 0);
            enqueue(x, h - 1);
          }
          for (let y = 0; y < h; y++) {
            enqueue(0, y);
            enqueue(w - 1, y);
          }

          while (head < tail) {
            const idx = queue[head++];
            const x = idx % w;
            const y = (idx - x) / w;
            if (x > 0) enqueue(x - 1, y);
            if (x < w - 1) enqueue(x + 1, y);
            if (y > 0) enqueue(x, y - 1);
            if (y < h - 1) enqueue(x, y + 1);
          }

          for (let i = 0; i < w * h; i++) {
            if (isBg[i]) {
              data[i * 4 + 3] = 0;
            }
          }

          // Single fast feather pass for clean edges on dark & light backgrounds
          const newlyTransparent: number[] = [];
          for (let y = 1; y < h - 1; y++) {
            for (let x = 1; x < w - 1; x++) {
              const idx = y * w + x;
              const p = idx * 4;
              if (data[p + 3] === 0) continue;

              const touchesTransparent =
                data[(idx - 1) * 4 + 3] === 0 ||
                data[(idx + 1) * 4 + 3] === 0 ||
                data[(idx - w) * 4 + 3] === 0 ||
                data[(idx + w) * 4 + 3] === 0;

              if (!touchesTransparent) continue;

              const r = data[p];
              const g = data[p + 1];
              const b = data[p + 2];
              const lum = 0.299 * r + 0.587 * g + 0.114 * b;

              if (isSoftEdgeCandidate(r, g, b)) {
                if (lum > 234) {
                  newlyTransparent.push(idx);
                } else {
                  const factor = Math.max(0, Math.min(1, (240 - lum) / 50));
                  data[p + 3] = Math.round(data[p + 3] * factor);
                  data[p] = Math.max(0, Math.round(r * 0.86));
                  data[p + 1] = Math.max(0, Math.round(g * 0.84));
                  data[p + 2] = Math.max(0, Math.round(b * 0.80));
                }
              }
            }
          }
          for (let i = 0; i < newlyTransparent.length; i++) {
            data[newlyTransparent[i] * 4 + 3] = 0;
          }

          ctx.putImageData(imageData, 0, 0);

          let minX = w;
          let minY = h;
          let maxX = 0;
          let maxY = 0;
          for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
              if (data[(y * w + x) * 4 + 3] > 28) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
              }
            }
          }

          if (maxX <= minX || maxY <= minY) {
            void canvasToAssetUrl(canvas, src).then((url) =>
              resolve({ dataUrl: url, aspectRatio: w / h })
            );
            return;
          }

          const pad = 2;
          const cx = Math.max(0, minX - pad);
          const cy = Math.max(0, minY - pad);
          const cw = Math.min(w - cx, maxX - minX + 1 + pad * 2);
          const ch = Math.min(h - cy, maxY - minY + 1 + pad * 2);

          const out = document.createElement('canvas');
          out.width = cw;
          out.height = ch;
          const outCtx = out.getContext('2d');
          if (outCtx) {
            outCtx.drawImage(canvas, cx, cy, cw, ch, 0, 0, cw, ch);
            void canvasToAssetUrl(out, src).then((url) =>
              resolve({ dataUrl: url, aspectRatio: cw / ch })
            );
          } else {
            void canvasToAssetUrl(canvas, src).then((url) =>
              resolve({ dataUrl: url, aspectRatio: w / h })
            );
          }
        } catch (err) {
          reject(err);
        }
      });
    };
    img.onerror = () => reject(new Error(`Failed to load sprite: ${src}`));
    img.src = src;
  });

  spriteCache.set(key, task);
  return task;
}
