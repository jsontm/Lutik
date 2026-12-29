import { describe, expect, it, vi } from 'vitest';
import { isStaleChunkLoadError, renderLazyPanelWithLoader } from '../ui/modals';
import type { ModalContext } from '../ui/modalShared';

interface FakeButton {
  listeners: Record<string, Array<(ev: { stopPropagation: () => void; target?: unknown }) => void>>;
  addEventListener: (type: string, cb: (ev: { stopPropagation: () => void; target?: unknown }) => void) => void;
  click: () => void;
}

function makeFakeButton(): FakeButton {
  const listeners: FakeButton['listeners'] = {};
  return {
    listeners,
    addEventListener(type, cb) {
      (listeners[type] ||= []).push(cb);
    },
    click() {
      for (const cb of listeners.click ?? []) {
        cb({ stopPropagation: () => {} });
      }
    }
  };
}

function makeFakeContainer() {
  let html = '';
  const buttons: Record<string, FakeButton[]> = {};

  const rebuildSelectors = () => {
    for (const k of Object.keys(buttons)) delete buttons[k];
    for (const attr of ['data-lazy-close', 'data-lazy-retry', 'data-lazy-reload', 'data-lazy-backdrop']) {
      const re = new RegExp(`${attr}="1"`, 'g');
      const matches = html.match(re) ?? [];
      buttons[`[${attr}]`] = matches.map(() => makeFakeButton());
    }
  };

  const container = {
    dataset: {} as Record<string, string | undefined>,
    isConnected: true,
    get innerHTML() {
      return html;
    },
    set innerHTML(next: string) {
      html = next;
      rebuildSelectors();
    },
    querySelector(sel: string) {
      return buttons[sel]?.[0] ?? null;
    },
    querySelectorAll(sel: string) {
      return buttons[sel] ?? [];
    }
  };

  return container;
}

function flushMicrotasks(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

describe('Lazy modal chunk error recovery & fullscreen World Map escapability', () => {
  it('detects stale-deploy dynamic import errors across Safari, Chrome, Firefox, and Vite', () => {
    expect(isStaleChunkLoadError(new TypeError('Importing a module script failed.'))).toBe(true);
    expect(
      isStaleChunkLoadError(
        new TypeError('Failed to fetch dynamically imported module: https://lutik.app/assets/atlasPanel-old.js')
      )
    ).toBe(true);
    expect(isStaleChunkLoadError(new TypeError('error loading dynamically imported module'))).toBe(true);
    expect(isStaleChunkLoadError(Object.assign(new Error('Loading chunk 4 failed'), { name: 'ChunkLoadError' }))).toBe(
      true
    );
    expect(isStaleChunkLoadError(new Error('Unable to preload CSS for assets/atlasPanel.css'))).toBe(true);
    expect(isStaleChunkLoadError(new Error('Cannot read properties of undefined'))).toBe(false);
    expect(isStaleChunkLoadError(null)).toBe(false);
  });

  it('keeps fullscreen world_map escapable while loading, shows update recovery card on chunk 404, stops tick spam, and retries cleanly', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const container = makeFakeContainer();
      const onClose = vi.fn();
      const ctx = { onClose } as unknown as ModalContext;

      let rejectFirst!: (err: unknown) => void;
      let loadCalls = 0;
      let shouldSucceed = false;
      const loader = () => {
        loadCalls += 1;
        if (shouldSucceed) {
          return Promise.resolve({ render: (el: HTMLElement) => { el.innerHTML = '<div id="wm-ok">Atlas Loaded</div>'; } });
        }
        return new Promise<{ render: (el: HTMLElement) => void }>((_resolve, reject) => {
          rejectFirst = reject;
        });
      };

      // 1. Initial open: fullscreen loading state MUST include Close controls and never duplicate in-flight loads on ticks
      renderLazyPanelWithLoader(container as unknown as HTMLElement, 'world_map', ctx, null, loader, (m, el) =>
        m.render(el)
      );
      expect(loadCalls).toBe(1);
      expect(container.innerHTML).toContain('is-fullscreen-modal');
      expect(container.querySelectorAll('[data-lazy-close]').length).toBeGreaterThanOrEqual(2);

      // Snapshot tick while loading should NOT trigger another import
      renderLazyPanelWithLoader(container as unknown as HTMLElement, 'world_map', ctx, null, loader, (m, el) =>
        m.render(el)
      );
      expect(loadCalls).toBe(1);

      // Close button works immediately even while loading
      container.querySelector('[data-lazy-close]')!.click();
      expect(onClose).toHaveBeenCalledTimes(1);

      // 2. Simulate stale GitHub Pages chunk 404 (Safari error string)
      rejectFirst(new TypeError('Importing a module script failed.'));
      await flushMicrotasks();

      expect(container.dataset.lazyFailed).toBe('world_map');
      expect(container.innerHTML).toContain('Game Update Available');
      expect(container.innerHTML).toContain('Refresh Game');
      expect(container.querySelectorAll('[data-lazy-close]').length).toBe(2);
      expect(container.querySelector('[data-lazy-reload]')).not.toBeNull();
      expect(container.querySelector('[data-lazy-retry]')).not.toBeNull();

      // Snapshot ticks after failure must NOT overwrite the recovery card or spam 404 fetches
      renderLazyPanelWithLoader(container as unknown as HTMLElement, 'world_map', ctx, null, loader, (m, el) =>
        m.render(el)
      );
      expect(loadCalls).toBe(1);

      // Close button in recovery card exits cleanly
      container.querySelector('[data-lazy-close]')!.click();
      expect(onClose).toHaveBeenCalledTimes(2);

      // 3. Clicking Retry clears lazyFailed and renders the loaded map once available
      shouldSucceed = true;
      container.querySelector('[data-lazy-retry]')!.click();
      await flushMicrotasks();

      expect(loadCalls).toBe(2);
      expect(container.dataset.lazyFailed).toBeUndefined();
      expect(container.innerHTML).toContain('Atlas Loaded');
    } finally {
      errSpy.mockRestore();
    }
  });

  it('catches synchronous render failures on cached modules and still exposes an escapable recovery screen', () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const container = makeFakeContainer();
      const onClose = vi.fn();
      const ctx = { onClose } as unknown as ModalContext;

      renderLazyPanelWithLoader(
        container as unknown as HTMLElement,
        'world_map',
        ctx,
        { ok: true },
        () => Promise.resolve({ ok: true }),
        () => {
          throw new Error('Unexpected render crash');
        }
      );

      expect(container.dataset.lazyFailed).toBe('world_map');
      expect(container.innerHTML).toContain('Could not load Realm Atlas &amp; Fast Travel');
      expect(container.querySelectorAll('[data-lazy-close]').length).toBe(2);

      container.querySelector('[data-lazy-close]')!.click();
      expect(onClose).toHaveBeenCalledTimes(1);
    } finally {
      errSpy.mockRestore();
    }
  });
});
