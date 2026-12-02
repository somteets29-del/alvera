import { useCallback, useEffect, useState } from 'react';
import {
  ABOUT_MEDIA,
  GALLERY_ITEMS,
  HERO_MEDIA,
  type GalleryItem,
} from '../data/content';
import { isSupabaseConfigured, supabase } from './supabase';

export interface StudioItem extends GalleryItem {
  kind: 'project' | 'design';
  source: 'builtin' | 'uploaded';
  hidden?: boolean;
  storagePath?: string | null;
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
const STORAGE_BUCKET = 'studio-media';

function buildDefaultItems(): StudioItem[] {
  return GALLERY_ITEMS.map((item) => ({
    ...item,
    kind: item.category === 'Design Details' || item.highlightRef === 'DESIGN' ? 'design' : 'project',
    source: 'builtin' as const,
    hidden: false,
    storagePath: null,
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

async function loadLocalCatalog(): Promise<StudioCatalogState> {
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

async function saveLocalCatalog(state: StudioCatalogState): Promise<void> {
  const db = await openStudioDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(state, CATALOG_KEY);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error('Failed to save studio catalog.'));
  });
}

interface DbStudioItemRow {
  id: string;
  label: string;
  category: GalleryItem['category'];
  highlight_ref: GalleryItem['highlightRef'];
  caption: string;
  alt: string;
  image_src: string;
  storage_path: string | null;
  width: number;
  height: number;
  aspect_class: string;
  featured: boolean;
  kind: 'project' | 'design';
  source: 'builtin' | 'uploaded';
  hidden: boolean;
  sort_order: number;
  created_at: string;
}

function rowToStudioItem(row: DbStudioItemRow): StudioItem {
  return {
    id: row.id,
    label: row.label,
    category: row.category,
    highlightRef: row.highlight_ref,
    caption: row.caption,
    alt: row.alt,
    imageSrc: row.image_src,
    storagePath: row.storage_path,
    width: row.width,
    height: row.height,
    aspectClass: row.aspect_class,
    featured: row.featured,
    kind: row.kind,
    source: row.source,
    hidden: row.hidden,
    createdAt: new Date(row.created_at).getTime(),
  };
}

function studioItemToRow(item: StudioItem, sortOrder: number): Omit<DbStudioItemRow, 'created_at'> {
  return {
    id: item.id,
    label: item.label,
    category: item.category,
    highlight_ref: item.highlightRef,
    caption: item.caption,
    alt: item.alt,
    image_src: item.imageSrc,
    storage_path: item.storagePath ?? null,
    width: item.width,
    height: item.height,
    aspect_class: item.aspectClass,
    featured: Boolean(item.featured),
    kind: item.kind,
    source: item.source,
    hidden: Boolean(item.hidden),
    sort_order: sortOrder,
  };
}

export async function loadStudioCatalog(): Promise<StudioCatalogState> {
  if (!isSupabaseConfigured || !supabase) {
    return loadLocalCatalog();
  }

  try {
    const [{ data: rows, error: itemsErr }, { data: settings, error: settingsErr }] =
      await Promise.all([
        supabase
          .from('studio_items')
          .select('*')
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: false }),
        supabase.from('studio_settings').select('*').eq('id', 'default').maybeSingle(),
      ]);

    if (itemsErr || settingsErr) {
      return DEFAULT_CATALOG_STATE;
    }

    const dbItems = (rows as DbStudioItemRow[] | null)?.map(rowToStudioItem) ?? [];
    const dbIds = new Set(dbItems.map((i) => i.id));
    const missingBuiltins = buildDefaultItems().filter((b) => !dbIds.has(b.id));

    return {
      items: dbItems.length > 0 ? [...dbItems, ...missingBuiltins] : buildDefaultItems(),
      overrides: {
        heroImageSrc: settings?.hero_image_src ?? null,
        heroAlt: settings?.hero_alt ?? null,
        aboutImageSrc: settings?.about_image_src ?? null,
        aboutAlt: settings?.about_alt ?? null,
      },
    };
  } catch {
    return DEFAULT_CATALOG_STATE;
  }
}

export async function saveStudioCatalog(state: StudioCatalogState): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    await saveLocalCatalog(state);
    window.dispatchEvent(new CustomEvent(SYNC_EVENT));
    return;
  }

  const rows = state.items.map((item, idx) => studioItemToRow(item, idx));
  const { error: upsertItemsErr } = await supabase
    .from('studio_items')
    .upsert(rows, { onConflict: 'id' });
  if (upsertItemsErr) {
    throw new Error(upsertItemsErr.message);
  }

  const { error: upsertSettingsErr } = await supabase.from('studio_settings').upsert(
    {
      id: 'default',
      hero_image_src: state.overrides.heroImageSrc,
      hero_alt: state.overrides.heroAlt,
      about_image_src: state.overrides.aboutImageSrc,
      about_alt: state.overrides.aboutAlt,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );
  if (upsertSettingsErr) {
    throw new Error(upsertSettingsErr.message);
  }

  window.dispatchEvent(new CustomEvent(SYNC_EVENT));
}

export async function deleteStudioItemFromBackend(item: StudioItem): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  if (item.storagePath) {
    await supabase.storage.from(STORAGE_BUCKET).remove([item.storagePath]);
  }
  const { error } = await supabase.from('studio_items').delete().eq('id', item.id);
  if (error) {
    throw new Error(error.message);
  }
}

export async function resetStudioCatalog(): Promise<StudioCatalogState> {
  const fresh: StudioCatalogState = {
    items: buildDefaultItems(),
    overrides: { ...DEFAULT_CATALOG_STATE.overrides },
  };
  if (isSupabaseConfigured && supabase) {
    const { data: existing } = await supabase
      .from('studio_items')
      .select('id, source, storage_path')
      .eq('source', 'uploaded');
    if (existing && existing.length > 0) {
      const paths = existing
        .map((r: { storage_path: string | null }) => r.storage_path)
        .filter((p): p is string => Boolean(p));
      if (paths.length > 0) {
        await supabase.storage.from(STORAGE_BUCKET).remove(paths);
      }
      await supabase.from('studio_items').delete().eq('source', 'uploaded');
    }
  }
  await saveStudioCatalog(fresh);
  return fresh;
}

/**
 * Compresses & normalizes an uploaded image file client-side for crisp web rendering.
 * Also returns a JPEG Blob ready for Supabase Storage upload.
 */
export async function optimizeUploadedImage(
  file: File,
  maxDimension = 1600,
  quality = 0.88
): Promise<{ dataUrl: string; blob: Blob; width: number; height: number }> {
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
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Image compression failed.'))),
        'image/jpeg',
        quality
      );
    });
    return { dataUrl, blob, width, height };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function uploadStudioAsset(
  blob: Blob,
  kind: 'project' | 'design',
  fileName: string
): Promise<{ publicUrl: string; storagePath: string | null }> {
  if (!isSupabaseConfigured || !supabase) {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read image data.'));
      reader.readAsDataURL(blob);
    });
    return { publicUrl: dataUrl, storagePath: null };
  }

  const safeBase = fileName
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  const storagePath = `${kind}s/${Date.now()}-${safeBase || 'upload'}.jpg`;

  const { error: uploadErr } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(storagePath, blob, {
      contentType: 'image/jpeg',
      cacheControl: '31536000',
      upsert: false,
    });

  if (uploadErr) {
    throw new Error(uploadErr.message);
  }

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(storagePath);
  return { publicUrl: data.publicUrl, storagePath };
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
