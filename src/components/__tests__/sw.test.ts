/**
 * Service Worker unit tests
 *
 * The SW runs in ServiceWorkerGlobalScope (not jsdom/Node). To test the
 * fetch handler logic, we:
 *  1. Build mock objects for self.addEventListener, caches, and fetch
 *  2. Evaluate public/sw.js in a synthetic scope via Function()
 *  3. Capture the registered event handlers
 *  4. Invoke them with mock events and assert behavior
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';

// Load the sw.js source once
const SW_PATH = path.resolve(__dirname, '../../../public/sw.js');
const swSource = fs.readFileSync(SW_PATH, 'utf-8');

// ─── helpers ───────────────────────────────────────────────────────────────

type Handler = (event: unknown) => void;

interface MockCache {
  addAll: ReturnType<typeof vi.fn>;
  put: ReturnType<typeof vi.fn>;
  match: ReturnType<typeof vi.fn>;
  keys: ReturnType<typeof vi.fn>;
  delete: ReturnType<typeof vi.fn>;
}

interface MockCaches {
  open: ReturnType<typeof vi.fn>;
  match: ReturnType<typeof vi.fn>;
  keys: ReturnType<typeof vi.fn>;
  delete: ReturnType<typeof vi.fn>;
  _store: Map<string, MockCache>;
}

function makeMockCache(): MockCache {
  const store = new Map<string, Response>();
  return {
    addAll: vi.fn().mockResolvedValue(undefined),
    put: vi.fn().mockImplementation((req: Request | string, res: Response) => {
      store.set(typeof req === 'string' ? req : req.url, res);
      return Promise.resolve();
    }),
    match: vi.fn().mockResolvedValue(undefined),
    keys: vi.fn().mockResolvedValue([]),
    delete: vi.fn().mockResolvedValue(true),
  };
}

function makeMockCaches(): MockCaches {
  const cacheStore = new Map<string, MockCache>();

  const mockCaches: MockCaches = {
    _store: cacheStore,
    open: vi.fn().mockImplementation((name: string) => {
      if (!cacheStore.has(name)) cacheStore.set(name, makeMockCache());
      return Promise.resolve(cacheStore.get(name));
    }),
    match: vi.fn().mockResolvedValue(undefined),
    keys: vi.fn().mockResolvedValue([]),
    delete: vi.fn().mockResolvedValue(true),
  };

  return mockCaches;
}

interface SwScope {
  handlers: Map<string, Handler>;
  mockCaches: MockCaches;
  mockFetch: ReturnType<typeof vi.fn>;
  mockSelf: Record<string, unknown>;
}

function loadSW(): SwScope {
  const handlers = new Map<string, Handler>();
  const mockCaches = makeMockCaches();
  const mockFetch = vi.fn();

  const mockSelf = {
    addEventListener: vi.fn().mockImplementation((type: string, handler: Handler) => {
      handlers.set(type, handler);
    }),
    skipWaiting: vi.fn().mockResolvedValue(undefined),
    clients: {
      claim: vi.fn().mockResolvedValue(undefined),
    },
  };

  // Execute sw.js in a controlled scope
  // eslint-disable-next-line no-new-func
  const swFn = new Function('self', 'caches', 'fetch', swSource);
  swFn(mockSelf, mockCaches, mockFetch);

  return { handlers, mockCaches, mockFetch, mockSelf };
}

// Build a mock FetchEvent
function makeFetchEvent(url: string, method = 'GET') {
  let capturedPromise: Promise<Response> | undefined;
  return {
    request: new Request(url, { method }),
    respondWith: vi.fn().mockImplementation((p: Promise<Response>) => {
      capturedPromise = p;
    }),
    waitUntil: vi.fn(),
    get _capturedResponse() {
      return capturedPromise;
    },
  };
}

// Build a mock ExtendableEvent (for install/activate)
function makeExtendableEvent() {
  let capturedPromise: Promise<unknown> | undefined;
  return {
    waitUntil: vi.fn().mockImplementation((p: Promise<unknown>) => {
      capturedPromise = p;
    }),
    get _promise() {
      return capturedPromise;
    },
  };
}

// ─── tests ──────────────────────────────────────────────────────────────────

describe('Service Worker', () => {
  let sw: SwScope;

  beforeEach(() => {
    sw = loadSW();
  });

  // ── Test 1: install caches all 4 shell URLs ────────────────────────────

  it('install event caches all 4 SHELL_URLS', async () => {
    const installHandler = sw.handlers.get('install') as Handler;
    expect(installHandler).toBeDefined();

    const event = makeExtendableEvent();
    installHandler(event);
    await event._promise;

    // caches.open was called
    expect(sw.mockCaches.open).toHaveBeenCalledWith('taper-shell-v2');

    // cache.addAll was called with all 4 routes
    const cache = await sw.mockCaches.open('taper-shell-v2');
    expect(cache.addAll).toHaveBeenCalledWith(
      expect.arrayContaining(['/', '/settings', '/history', '/progress'])
    );
  });

  // ── Test 2: activate deletes old caches ───────────────────────────────

  it('activate event deletes caches with names different from current CACHE_NAME', async () => {
    const staleKey = 'taper-shell-v1';
    sw.mockCaches.keys = vi.fn().mockResolvedValue([staleKey, 'taper-shell-v2']);

    const activateHandler = sw.handlers.get('activate') as Handler;
    expect(activateHandler).toBeDefined();

    const event = makeExtendableEvent();
    activateHandler(event);
    await event._promise;

    // Should delete the old cache but NOT the current one
    expect(sw.mockCaches.delete).toHaveBeenCalledWith(staleKey);
    expect(sw.mockCaches.delete).not.toHaveBeenCalledWith('taper-shell-v2');
  });

  // ── Test 3: fetch returns cached response for _next/static (cache-first) ─

  it('fetch handler returns cached response for _next/static requests (cache-first)', async () => {
    const cachedResponse = new Response('cached js', { status: 200 });
    const openedCache = await sw.mockCaches.open('taper-shell-v2');
    openedCache.match = vi.fn().mockResolvedValue(cachedResponse);
    sw.mockCaches.match = vi.fn().mockResolvedValue(cachedResponse);

    const fetchHandler = sw.handlers.get('fetch') as Handler;
    const event = makeFetchEvent('https://example.com/_next/static/chunks/app.js');
    fetchHandler(event);

    expect(event.respondWith).toHaveBeenCalled();
    const result = await event._capturedResponse!;
    expect(result).toBe(cachedResponse);
    // Network was NOT called because response was cached
    expect(sw.mockFetch).not.toHaveBeenCalled();
  });

  // ── Test 4: fetch caches _next/static responses on first fetch ────────

  it('fetch handler caches _next/static responses on first fetch (runtime caching)', async () => {
    // Nothing in cache initially
    sw.mockCaches.match = vi.fn().mockResolvedValue(undefined);

    // open returns a real mock cache
    const openedCache = makeMockCache();
    openedCache.match = vi.fn().mockResolvedValue(undefined);
    sw.mockCaches.open = vi.fn().mockResolvedValue(openedCache);

    const networkResponse = new Response('fresh js', { status: 200 });
    // Response.clone() must return a second Response
    const clonedResponse = new Response('fresh js', { status: 200 });
    const cloneSpy = vi.spyOn(networkResponse, 'clone').mockReturnValue(clonedResponse);
    sw.mockFetch = vi.fn().mockResolvedValue(networkResponse);

    // Re-load the SW so it picks up the new mockFetch
    const sw2 = loadSW();
    sw2.mockCaches.match = vi.fn().mockResolvedValue(undefined);
    sw2.mockCaches.open = vi.fn().mockResolvedValue(openedCache);
    sw2.mockFetch.mockResolvedValue(networkResponse);
    // Patch fetch in the loaded SW scope  — the SW has already bound fetch from the
    // function argument, so we verify by checking that mockFetch was called.
    // We need to re-evaluate with the patched fetch:
    const sw2Fresh = loadSWWithFetch(vi.fn().mockResolvedValue(networkResponse), openedCache);

    const fetchHandler = sw2Fresh.handlers.get('fetch') as Handler;
    const event = makeFetchEvent('https://example.com/_next/static/chunks/app.js');
    fetchHandler(event);

    const result = await event._capturedResponse!;
    expect(result).toBe(networkResponse);
    // cache.put was called to store the response
    expect(openedCache.put).toHaveBeenCalled();

    // Suppress unused variable warnings
    void cloneSpy;
    void clonedResponse;
  });

  // ── Test 5: navigation HTML uses network-first with cache fallback ─────

  it('fetch handler uses network-first with cache fallback for navigation HTML requests', async () => {
    const cachedHtml = new Response('<html>cached</html>', { status: 200 });

    // Network fails
    const sw2 = loadSWWithFetch(
      vi.fn().mockRejectedValue(new Error('offline')),
      undefined,
      cachedHtml
    );

    const fetchHandler = sw2.handlers.get('fetch') as Handler;
    const event = makeFetchEvent('https://example.com/settings');
    fetchHandler(event);

    const result = await event._capturedResponse!;
    expect(result).toBe(cachedHtml);
  });

  it('fetch handler uses network response for navigation HTML when online', async () => {
    const networkHtml = new Response('<html>fresh</html>', { status: 200 });
    const sw2 = loadSWWithFetch(vi.fn().mockResolvedValue(networkHtml));

    const fetchHandler = sw2.handlers.get('fetch') as Handler;
    const event = makeFetchEvent('https://example.com/');
    fetchHandler(event);

    const result = await event._capturedResponse!;
    expect(result).toBe(networkHtml);
  });

  // ── Test 6: skips non-GET requests ────────────────────────────────────

  it('fetch handler skips non-GET requests', () => {
    const fetchHandler = sw.handlers.get('fetch') as Handler;
    const event = makeFetchEvent('https://example.com/api/dose', 'POST');
    fetchHandler(event);

    // respondWith should NOT be called for non-GET
    expect(event.respondWith).not.toHaveBeenCalled();
  });

  // ── Test 7: skips webpack HMR requests ────────────────────────────────

  it('fetch handler skips webpack HMR requests', () => {
    const fetchHandler = sw.handlers.get('fetch') as Handler;
    const event = makeFetchEvent('https://example.com/_next/webpack-hmr?page=/');
    fetchHandler(event);

    expect(event.respondWith).not.toHaveBeenCalled();
  });

  // ── Test 8: icon and manifest files served cache-first ─────────────────

  it('fetch handler serves icon and manifest files cache-first', async () => {
    const cachedIcon = new Response('icon bytes', { status: 200 });
    sw.mockCaches.match = vi.fn().mockResolvedValue(cachedIcon);

    // Re-evaluate with this mock so caches.match returns the icon
    const swIcon = loadSWWithMatch(vi.fn().mockResolvedValue(cachedIcon));
    const fetchHandler = swIcon.handlers.get('fetch') as Handler;

    const event = makeFetchEvent('https://example.com/icon-192.png');
    fetchHandler(event);

    expect(event.respondWith).toHaveBeenCalled();
    const result = await event._capturedResponse!;
    expect(result).toBe(cachedIcon);
    expect(swIcon.mockFetch).not.toHaveBeenCalled();
  });

  it('fetch handler serves manifest.webmanifest cache-first', async () => {
    const cachedManifest = new Response('{}', { status: 200 });

    const swManifest = loadSWWithMatch(vi.fn().mockResolvedValue(cachedManifest));
    const fetchHandler = swManifest.handlers.get('fetch') as Handler;

    const event = makeFetchEvent('https://example.com/manifest.webmanifest');
    fetchHandler(event);

    const result = await event._capturedResponse!;
    expect(result).toBe(cachedManifest);
    expect(swManifest.mockFetch).not.toHaveBeenCalled();
  });
});

// ─── helpers that vary fetch/match per test ────────────────────────────────

function loadSWWithFetch(
  mockFetch: ReturnType<typeof vi.fn>,
  openedCache?: MockCache,
  matchResponse?: Response
): SwScope {
  const handlers = new Map<string, Handler>();
  const mockCaches = makeMockCaches();

  if (openedCache) {
    mockCaches.open = vi.fn().mockResolvedValue(openedCache);
    mockCaches.match = vi.fn().mockResolvedValue(undefined);
  }

  if (matchResponse) {
    mockCaches.match = vi.fn().mockResolvedValue(matchResponse);
  }

  const mockSelf = {
    addEventListener: vi.fn().mockImplementation((type: string, handler: Handler) => {
      handlers.set(type, handler);
    }),
    skipWaiting: vi.fn().mockResolvedValue(undefined),
    clients: { claim: vi.fn().mockResolvedValue(undefined) },
  };

  // eslint-disable-next-line no-new-func
  const swFn = new Function('self', 'caches', 'fetch', swSource);
  swFn(mockSelf, mockCaches, mockFetch);

  return { handlers, mockCaches, mockFetch, mockSelf };
}

function loadSWWithMatch(cacheMatchFn: ReturnType<typeof vi.fn>): SwScope {
  const handlers = new Map<string, Handler>();
  const mockCaches = makeMockCaches();
  mockCaches.match = cacheMatchFn;

  const mockFetch = vi.fn();
  const mockSelf = {
    addEventListener: vi.fn().mockImplementation((type: string, handler: Handler) => {
      handlers.set(type, handler);
    }),
    skipWaiting: vi.fn().mockResolvedValue(undefined),
    clients: { claim: vi.fn().mockResolvedValue(undefined) },
  };

  // eslint-disable-next-line no-new-func
  const swFn = new Function('self', 'caches', 'fetch', swSource);
  swFn(mockSelf, mockCaches, mockFetch);

  return { handlers, mockCaches, mockFetch, mockSelf };
}
