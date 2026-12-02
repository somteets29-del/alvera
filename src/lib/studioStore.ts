import { useCallback, useEffect, useState } from 'react';
import {
  ABOUT_MEDIA,
  GALLERY_ITEMS,
  HERO_MEDIA,
  type GalleryItem,
} from '../data/content';

export interface StudioItem extends GalleryItem {
  kind: 'project' | 'design';
  source: 'builtin' | 'uploaded';
  hidden?: boolean;
  createdAt?: number;
}

export interface StudioMediaOverrides {
  heroImageSrc: string | null;
  heroAlt: string | null;
  aboutImageSrc: string | null;
  aboutAlt: string | null;
}

export interface StudioCatalogState {
  items: StudioItem[];
  overrides: StudioMediaOverrides;
}

const DB_NAME = 'alvera_studio_db';
const DB_VERSION = 1;
const STORE_NAME = 'catalog';
const CATALOG_KEY = 'studio_state_v1';
const SYNC_EVENT = 'alvera-studio-catalog-updated';

function buildDefaultItems(): StudioItem[] {
  return GALLERY_ITEMS.map((item) => ({
    ...item,
    kind: item.category === 'Design Details' || item.highlightRef === 'DESIGN' ? 'design' : 'project',
    source: 'builtin' as const,
    hidden: false,
  }));
}

export const DEFAULT_CATALOG_STATE: StudioCatalogState = {
  items: buildDefaultItems(),
  overrides: {
    heroImageSrc: null,
    heroAlt: null,
    aboutImageSrc: null,
    aboutAlt: null,
  },
};

function openStudioDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this browser.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open studio database.'));
  });
}

export async function loadStudioCatalog(): Promise<StudioCatalogState> {
  try {
    const db = await openStudioDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(CATALOG_KEY);
      req.onsuccess = () => {
        const stored = req.result as StudioCatalogState | undefined;
        if (!stored || !Array.isArray(stored.items)) {
          resolve(DEFAULT_CATALOG_STATE);
          return;
        }
        // Ensure any newly added builtin items are merged if missing
        const storedIds = new Set(stored.items.map((i) => i.id));
        const missingBuiltins = buildDefaultItems().filter((b) => !storedIds.has(b.id));
        resolve({
          items: [...stored.items, ...missingBuiltins],
          overrides: {
            ...DEFAULT_CATALOG_STATE.overrides,
            ...(stored.overrides ?? {}),
          },
        });
      };
      req.onerror = () => resolve(DEFAULT_CATALOG_STATE);
    });
  } catch {
    return DEFAULT_CATALOG_STATE;
  }
}

export async function saveStudioCatalog(state: StudioCatalogState): Promise<void> {
  const db = await openStudioDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(state, CATALOG_KEY);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error('Failed to save studio catalog.'));
  });
  window.dispatchEvent(new CustomEvent(SYNC_EVENT));
}

export async function resetStudioCatalog(): Promise<StudioCatalogState> {
  const fresh: StudioCatalogState = {
    items: buildDefaultItems(),
    overrides: { ...DEFAULT_CATALOG_STATE.overrides },
  };
  await saveStudioCatalog(fresh);
  return fresh;
}

/**
 * Compresses & normalizes an uploaded image file client-side for crisp web rendering.
 */
export async function optimizeUploadedImage(
  file: File,
  maxDimension = 1600,
  quality = 0.88
): Promise<{ dataUrl: string; width: number; height: number }> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image file.'));
      el.src = objectUrl;
    });

    const scale = Math.min(1, maxDimension / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context is unavailable.');
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);

    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    return { dataUrl, width, height };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function useStudioCatalog() {
  const [catalog, setCatalog] = useState<StudioCatalogState>(DEFAULT_CATALOG_STATE);
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(async () => {
    const data = await loadStudioCatalog();
    setCatalog(data);
    setLoaded(true);
  }, []);

  useEffect(() => {
    void refresh();
    const onSync = () => {
      void refresh();
    };
    window.addEventListener(SYNC_EVENT, onSync);
    return () => window.removeEventListener(SYNC_EVENT, onSync);
  }, [refresh]);

  const updateCatalog = useCallback(
    async (updater: (prev: StudioCatalogState) => StudioCatalogState) => {
      const latest = await loadStudioCatalog();
      const next = updater(latest);
      await saveStudioCatalog(next);
      setCatalog(next);
    },
    []
  );

  const heroMedia = {
    imageSrc: catalog.overrides.heroImageSrc || HERO_MEDIA.imageSrc,
    alt: catalog.overrides.heroAlt || HERO_MEDIA.alt,
  };

  const aboutMedia = {
    imageSrc: catalog.overrides.aboutImageSrc || ABOUT_MEDIA.imageSrc,
    alt: catalog.overrides.aboutAlt || ABOUT_MEDIA.alt,
  };

  const visibleGalleryItems = catalog.items.filter((item) => !item.hidden);

  return {
    catalog,
    loaded,
    visibleGalleryItems,
    heroMedia,
    aboutMedia,
    updateCatalog,
    refresh,
  };
}
