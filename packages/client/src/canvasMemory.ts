/**
 * iOS WKWebView / Mobile Canvas Backing-Store Memory Management
 *
 * Older iPhones (SE / 11 / 12 mini) enforce strict WKWebView GPU surface limits (Jetsam).
 * Simply deleting an HTMLCanvasElement from a Map leaves its CoreGraphics/IOSurface
 * backing store resident until JS GC runs. Zeroing `width = 0; height = 0` on eviction
 * — and releasing any paired 2x sharp-bilinear companion canvas — frees GPU RAM immediately.
 */

type SharpCanvasReleaser = (src: HTMLCanvasElement) => void;

const sharpReleasers = new Set<SharpCanvasReleaser>();

/**
 * Returns true on iOS/mobile touch devices or low-memory devices where tighter
 * offscreen sprite cache caps prevent WebContent Jetsam crashes.
 */
export function isConstrainedMobileDevice(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIosOrMobile =
    /iPhone|iPad|iPod|Android|Mobile/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isIosOrMobile) return true;
  const devMem = (navigator as unknown as { deviceMemory?: number }).deviceMemory;
  if (typeof devMem === 'number' && devMem > 0 && devMem <= 4) return true;
  return false;
}

/**
 * Registers a renderer callback that zeroes and deletes any paired 2x sharp-bilinear
 * canvas when a source sprite canvas is evicted.
 */
export function registerSharpCanvasReleaser(releaser: SharpCanvasReleaser): () => void {
  sharpReleasers.add(releaser);
  return () => {
    sharpReleasers.delete(releaser);
  };
}

/**
 * Immediately frees the GPU backing store of an evicted offscreen HTMLCanvasElement
 * and notifies any registered sharp-bilinear companion caches to release their 2x copy too.
 */
export function releaseCanvasBackingStore(canvas: HTMLCanvasElement | null | undefined): void {
  if (!canvas) return;
  for (const releaser of sharpReleasers) {
    try {
      releaser(canvas);
    } catch {
      // Ignore individual releaser errors
    }
  }
  try {
    canvas.width = 0;
    canvas.height = 0;
  } catch {
    // Ignore read-only mock canvases in headless tests
  }
}

/**
 * Inserts into a Map-based LRU cache, evicting oldest entries above `limit` and
 * zeroing their canvas backing stores immediately.
 */
export function lruSetCanvas(
  cache: Map<string, HTMLCanvasElement>,
  key: string,
  canvas: HTMLCanvasElement,
  limit: number
): void {
  if (cache.has(key)) {
    const prev = cache.get(key);
    cache.delete(key);
    if (prev && prev !== canvas) {
      releaseCanvasBackingStore(prev);
    }
  }
  while (cache.size >= Math.max(1, limit)) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey === undefined) break;
    const evicted = cache.get(oldestKey);
    cache.delete(oldestKey);
    releaseCanvasBackingStore(evicted);
  }
  cache.set(key, canvas);
}

/**
 * Trims a canvas LRU cache down to `targetSize`, releasing evicted backing stores immediately.
 */
export function trimCanvasMap(cache: Map<string, HTMLCanvasElement>, targetSize: number): number {
  const safeTarget = Math.max(0, Math.floor(targetSize));
  let evictedCount = 0;
  while (cache.size > safeTarget) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey === undefined) break;
    const evicted = cache.get(oldestKey);
    cache.delete(oldestKey);
    releaseCanvasBackingStore(evicted);
    evictedCount++;
  }
  return evictedCount;
}
