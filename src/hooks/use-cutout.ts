'use client';

import * as React from 'react';

const cache = new Map<string, Promise<{ src: string; clean: boolean }>>();

/** Clears a plain background from a clothing photo so it can hang on the rail. Only for display: the original is what gets sent. */
function cut(uri: string) {
  const known = cache.get(uri);
  if (known) return known;
  const job = new Promise<{ src: string; clean: boolean }>(resolve => {
    const as = { src: uri, clean: false };
    const img = new Image();
    img.onerror = () => resolve(as);
    img.onload = () => {
      const k = Math.min(1, 520 / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * k)), h = Math.max(1, Math.round(img.height * k));
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const g = c.getContext('2d', { willReadFrequently: true });
      if (!g) return resolve(as);
      g.drawImage(img, 0, 0, w, h);
      const data = g.getImageData(0, 0, w, h), d = data.data;
      const edge: number[] = [];
      for (let x = 0; x < w; x++) edge.push(x, (h - 1) * w + x);
      for (let y = 0; y < h; y++) edge.push(y * w, y * w + w - 1);
      const mid = (o: number) => edge.map(i => d[i * 4 + o]).sort((a, b) => a - b)[edge.length >> 1];
      const bg = [mid(0), mid(1), mid(2)];
      const off = (i: number) => Math.max(Math.abs(d[i * 4] - bg[0]), Math.abs(d[i * 4 + 1] - bg[1]), Math.abs(d[i * 4 + 2] - bg[2]));
      // A busy background stays: a bad cut-out looks worse than none.
      if (edge.filter(i => off(i) < 20).length < edge.length * 0.82) return resolve(as);
      const gone = new Uint8Array(w * h);
      const todo = edge.filter(i => off(i) < 26);
      todo.forEach(i => { gone[i] = 1; });
      while (todo.length) {
        const i = todo.pop()!, x = i % w;
        for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
          if (j >= 0 && j < gone.length && !gone[j] && off(j) < 26) { gone[j] = 1; todo.push(j); }
        }
      }
      let x0 = w, y0 = h, x1 = 0, y1 = 0;
      for (let i = 0; i < gone.length; i++) {
        const x = i % w, y = (i / w) | 0;
        if (gone[i]) { d[i * 4 + 3] = 0; continue; }
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        if ((x && gone[i - 1]) || gone[i + 1] || gone[i - w] || gone[i + w]) d[i * 4 + 3] = 130;
      }
      if (x1 - x0 < w * 0.1 || y1 - y0 < h * 0.1) return resolve(as);
      g.putImageData(data, 0, 0);
      const t = document.createElement('canvas');
      t.width = x1 - x0 + 1; t.height = y1 - y0 + 1;
      t.getContext('2d')!.drawImage(c, -x0, -y0);
      resolve({ src: t.toDataURL('image/webp', 0.9), clean: true });
    };
    img.src = uri;
  });
  cache.set(uri, job);
  return job;
}

export function useCutout(item?: { dataUri: string; cut?: string } | null) {
  const [made, setMade] = React.useState<{ of: string; src: string; clean: boolean } | null>(null);
  const uri = item?.dataUri;
  const ready = item?.cut;
  React.useEffect(() => {
    if (!uri || ready) return;
    let live = true;
    void cut(uri).then(r => live && setMade({ of: uri, ...r }));
    return () => { live = false; };
  }, [uri, ready]);
  if (ready) return { src: ready, clean: true };
  return made?.of === uri && made ? made : { src: uri ?? '', clean: false };
}
