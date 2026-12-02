import {
  useEffect,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Download,
  Eye,
  EyeOff,
  ImagePlus,
  KeyRound,
  Lock,
  LogOut,
  Pencil,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { BRAND, GALLERY_CATEGORIES, type ProjectCategory } from '../data/content';
import {
  deleteStudioItemFromBackend,
  optimizeUploadedImage,
  resetStudioCatalog,
  uploadStudioAsset,
  useStudioCatalog,
  type StudioItem,
} from '../lib/studioStore';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { Wordmark } from './Wordmark';

interface AdminPageProps {
  onNavigateHome: () => void;
}

type AdminFilter = 'all' | 'design' | 'project' | 'uploaded';

const UPLOAD_CATEGORIES = GALLERY_CATEGORIES.filter(
  (c): c is Exclude<ProjectCategory, 'All'> => c !== 'All'
);

export function AdminPage({ onNavigateHome }: AdminPageProps) {
  // Supabase Auth state
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  // Password update panel
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [passwordStatus, setPasswordStatus] = useState<string | null>(null);

  const { catalog, updateCatalog } = useStudioCatalog();

  // Upload form state
  const [kind, setKind] = useState<'project' | 'design'>('project');
  const [category, setCategory] = useState<Exclude<ProjectCategory, 'All'>>('Furnishing Projects');
  const [highlightRef, setHighlightRef] =
    useState<(typeof BRAND.highlights)[number]>('PROJECTS');
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [altText, setAltText] = useState('');
  const [featured, setFeatured] = useState(false);
  const [assignHero, setAssignHero] = useState(false);
  const [assignAbout, setAssignAbout] = useState(false);
  const [addToGallery, setAddToGallery] = useState(true);
  const [previewData, setPreviewData] = useState<{
    dataUrl: string;
    blob: Blob;
    width: number;
    height: number;
    fileName: string;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Catalog management state
  const [filter, setFilter] = useState<AdminFilter>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCaption, setEditCaption] = useState('');
  const [editCategory, setEditCategory] =
    useState<Exclude<ProjectCategory, 'All'>>('Furnishing Projects');
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setLoginError(null);
    setSigningIn(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      if (error) {
        setLoginError(error.message);
      } else {
        setLoginPassword('');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setStatusMessage(null);
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    if (newPassword.length < 8) {
      setPasswordStatus('Password must be at least 8 characters.');
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      setPasswordStatus(error.message);
    } else {
      setNewPassword('');
      setPasswordStatus('Password updated successfully.');
      setShowPasswordModal(false);
    }
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }
    setUploadError(null);
    setIsProcessing(true);
    try {
      const optimized = await optimizeUploadedImage(file, 1600, 0.88);
      setPreviewData({
        ...optimized,
        fileName: file.name,
      });
      if (!title.trim()) {
        const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
        setTitle(cleanName);
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to process image.');
    } finally {
      setIsProcessing(false);
    }
  };

  const onFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    void handleFile(e.target.files?.[0]);
  };

  const onDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    void handleFile(e.dataTransfer.files?.[0]);
  };

  const handlePublish = async (e: FormEvent) => {
    e.preventDefault();
    setUploadError(null);
    setStatusMessage(null);

    if (!previewData) {
      setUploadError('Please upload an image first.');
      return;
    }
    if (!title.trim()) {
      setUploadError('Please provide a title or label.');
      return;
    }
    if (!addToGallery && !assignHero && !assignAbout) {
      setUploadError('Choose at least one placement (Gallery, Hero, or About).');
      return;
    }

    setIsPublishing(true);
    try {
      const cleanTitle = title.trim();
      const cleanCaption = caption.trim() || `${cleanTitle} — curated by ALVERA Interiors.`;
      const cleanAlt = altText.trim() || `${cleanTitle} interior photography by ALVERA Interiors.`;
      const aspectClass =
        previewData.width > previewData.height * 1.15
          ? 'aspect-[16/11]'
          : previewData.height > previewData.width * 1.15
            ? 'aspect-[4/5]'
            : 'aspect-square';

      const { publicUrl, storagePath } = await uploadStudioAsset(
        previewData.blob,
        kind,
        previewData.fileName
      );

      const newItem: StudioItem = {
        id: `upload-${Date.now()}`,
        label: cleanTitle,
        category,
        highlightRef,
        caption: cleanCaption,
        alt: cleanAlt,
        imageSrc: publicUrl,
        storagePath,
        width: previewData.width,
        height: previewData.height,
        aspectClass,
        featured,
        kind,
        source: 'uploaded',
        hidden: false,
        createdAt: Date.now(),
      };

      await updateCatalog((prev) => ({
        items: addToGallery ? [newItem, ...prev.items] : prev.items,
        overrides: {
          heroImageSrc: assignHero ? publicUrl : prev.overrides.heroImageSrc,
          heroAlt: assignHero ? cleanAlt : prev.overrides.heroAlt,
          aboutImageSrc: assignAbout ? publicUrl : prev.overrides.aboutImageSrc,
          aboutAlt: assignAbout ? cleanAlt : prev.overrides.aboutAlt,
        },
      }));

      setTitle('');
      setCaption('');
      setAltText('');
      setFeatured(false);
      setAssignHero(false);
      setAssignAbout(false);
      setAddToGallery(true);
      setPreviewData(null);
      setStatusMessage(`Published "${cleanTitle}" to Supabase & live studio catalog.`);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Failed to publish upload. Please try again.'
      );
    } finally {
      setIsPublishing(false);
    }
  };

  const filteredItems = catalog.items.filter((item) => {
    if (filter === 'design') return item.kind === 'design';
    if (filter === 'project') return item.kind === 'project';
    if (filter === 'uploaded') return item.source === 'uploaded';
    return true;
  });

  const moveItem = async (id: string, direction: -1 | 1) => {
    setUploadError(null);
    try {
      await updateCatalog((prev) => {
        const idx = prev.items.findIndex((i) => i.id === id);
        const targetIdx = idx + direction;
        if (idx === -1 || targetIdx < 0 || targetIdx >= prev.items.length) return prev;
        const next = [...prev.items];
        const [moved] = next.splice(idx, 1);
        next.splice(targetIdx, 0, moved);
        return { ...prev, items: next };
      });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to reorder items.');
    }
  };

  const toggleHidden = async (id: string) => {
    setUploadError(null);
    try {
      await updateCatalog((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.id === id ? { ...item, hidden: !item.hidden } : item
        ),
      }));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to update visibility.');
    }
  };

  const deleteItem = async (item: StudioItem) => {
    setUploadError(null);
    try {
      await deleteStudioItemFromBackend(item);
      await updateCatalog((prev) => ({
        items: prev.items.filter((i) => i.id !== item.id),
        overrides: {
          heroImageSrc:
            prev.overrides.heroImageSrc === item.imageSrc ? null : prev.overrides.heroImageSrc,
          heroAlt: prev.overrides.heroImageSrc === item.imageSrc ? null : prev.overrides.heroAlt,
          aboutImageSrc:
            prev.overrides.aboutImageSrc === item.imageSrc ? null : prev.overrides.aboutImageSrc,
          aboutAlt:
            prev.overrides.aboutImageSrc === item.imageSrc ? null : prev.overrides.aboutAlt,
        },
      }));
      setStatusMessage(`Deleted "${item.label}" from Supabase.`);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to delete item.');
    }
  };

  const startEdit = (item: StudioItem) => {
    setEditingId(item.id);
    setEditTitle(item.label);
    setEditCaption(item.caption);
    setEditCategory(item.category);
    setEditImageFile(null);
  };

  const saveEdit = async (item: StudioItem) => {
    setSavingEdit(true);
    setUploadError(null);
    try {
      let nextImageSrc = item.imageSrc;
      let nextStoragePath = item.storagePath ?? null;
      let nextWidth = item.width;
      let nextHeight = item.height;

      if (editImageFile) {
        const optimized = await optimizeUploadedImage(editImageFile, 1600, 0.88);
        const uploaded = await uploadStudioAsset(
          optimized.blob,
          item.kind,
          editImageFile.name
        );
        if (item.storagePath && supabase) {
          await supabase.storage.from('studio-media').remove([item.storagePath]);
        }
        nextImageSrc = uploaded.publicUrl;
        nextStoragePath = uploaded.storagePath;
        nextWidth = optimized.width;
        nextHeight = optimized.height;
      }

      await updateCatalog((prev) => ({
        ...prev,
        items: prev.items.map((existing) =>
          existing.id === item.id
            ? {
                ...existing,
                label: editTitle.trim() || existing.label,
                caption: editCaption.trim() || existing.caption,
                category: editCategory,
                imageSrc: nextImageSrc,
                storagePath: nextStoragePath,
                width: nextWidth,
                height: nextHeight,
              }
            : existing
        ),
      }));
      setEditingId(null);
      setEditImageFile(null);
      setStatusMessage(`Updated "${editTitle.trim() || item.label}" in Supabase.`);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to save item changes.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(catalog, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alvera-studio-catalog-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = async () => {
    setUploadError(null);
    try {
      await resetStudioCatalog();
      setConfirmReset(false);
      setStatusMessage('Restored default extracted ALVERA portfolio and design assets.');
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to reset studio catalog.');
    }
  };

  // Fail closed if Supabase environment variables are missing (e.g., dev server started before .env)
  if (!isSupabaseConfigured || !supabase) {
    return (
      <div className="min-h-screen bg-[#F5F2EC] text-[#292824] flex flex-col justify-between px-5 sm:px-8 py-8">
        <header className="mx-auto max-w-7xl w-full flex items-center justify-between">
          <Wordmark />
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-2 font-sans text-xs uppercase tracking-[0.18em] text-[#51463D] hover:text-[#292824] underline underline-offset-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Site</span>
          </button>
        </header>

        <main className="mx-auto max-w-md w-full my-12 bg-[#FFFFFF] border border-[#B7A99A]/40 p-8 sm:p-10 space-y-4">
          <div className="inline-flex items-center gap-2 font-sans text-[10px] uppercase tracking-[0.22em] text-[#8B2E2E]">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Access Locked</span>
          </div>
          <h1 className="font-serif text-3xl text-[#292824]">Authentication Unavailable</h1>
          <p className="font-sans text-sm font-light text-[#51463D] leading-relaxed">
            Supabase environment variables (<code className="text-[#292824]">VITE_SUPABASE_URL</code>{' '}
            and <code className="text-[#292824]">VITE_SUPABASE_ANON_KEY</code>) are not loaded in
            this runtime. Restart the dev server or configure them in your deployment settings.
          </p>
        </main>

        <footer className="mx-auto max-w-7xl w-full text-center font-sans text-xs text-[#51463D]">
          ALVERA Interiors · Protected Studio Access
        </footer>
      </div>
    );
  }

  // Loading state while checking Supabase session
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F5F2EC] flex items-center justify-center p-6">
        <p className="font-sans text-xs uppercase tracking-[0.2em] text-[#51463D]">
          Verifying Studio Session...
        </p>
      </div>
    );
  }

  // Supabase Auth Gate when unauthenticated
  if (!session) {
    return (
      <div className="min-h-screen bg-[#F5F2EC] text-[#292824] flex flex-col justify-between px-5 sm:px-8 py-8">
        <header className="mx-auto max-w-7xl w-full flex items-center justify-between">
          <Wordmark />
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-2 font-sans text-xs uppercase tracking-[0.18em] text-[#51463D] hover:text-[#292824] underline underline-offset-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Site</span>
          </button>
        </header>

        <main className="mx-auto max-w-md w-full my-12 bg-[#FFFFFF] border border-[#B7A99A]/40 p-8 sm:p-10 space-y-6">
          <div className="space-y-2 border-b border-[#B7A99A]/30 pb-5">
            <div className="inline-flex items-center gap-2 font-sans text-[10px] uppercase tracking-[0.22em] text-[#51463D]">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Protected Studio Access</span>
            </div>
            <h1 className="font-serif text-3xl text-[#292824]">ALVERA Studio Sign In</h1>
            <p className="font-sans text-xs font-light text-[#51463D] leading-relaxed">
              Sign in with your Supabase studio administrator account to upload designs and
              projects.
            </p>
          </div>

          <form onSubmit={(e) => void handleSignIn(e)} className="space-y-5">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-login-email"
                className="block font-sans text-[11px] uppercase tracking-[0.16em] text-[#51463D]"
              >
                Admin Email
              </label>
              <input
                id="admin-login-email"
                type="email"
                required
                autoComplete="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="Info@alverainteriors.com"
                className="w-full px-4 py-3 bg-[#F5F2EC] border border-[#B7A99A]/50 text-[#292824] font-sans text-sm focus:border-[#292824] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-login-password"
                className="block font-sans text-[11px] uppercase tracking-[0.16em] text-[#51463D]"
              >
                Password
              </label>
              <input
                id="admin-login-password"
                type="password"
                required
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-3 bg-[#F5F2EC] border border-[#B7A99A]/50 text-[#292824] font-sans text-sm focus:border-[#292824] focus:outline-none"
              />
            </div>

            {loginError && (
              <p role="alert" className="font-sans text-xs text-[#8B2E2E]">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={signingIn}
              className="w-full px-6 py-3.5 bg-[#292824] text-[#F5F2EC] hover:bg-[#51463D] disabled:opacity-50 transition-colors font-sans text-xs uppercase tracking-[0.2em]"
            >
              {signingIn ? 'Signing In...' : 'Sign In to Studio'}
            </button>
          </form>
        </main>

        <footer className="mx-auto max-w-7xl w-full text-center font-sans text-xs text-[#51463D]">
          ALVERA Interiors · Secured by Supabase Auth &amp; Row Level Security
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F2EC] text-[#292824]">
      {/* Studio Admin Top Bar */}
      <header className="sticky top-0 z-40 bg-[#F5F2EC]/95 backdrop-blur-md border-b border-[#B7A99A]/40">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12 h-20 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Wordmark />
            <span className="px-2.5 py-1 bg-[#E7DED2] font-sans text-[10px] uppercase tracking-[0.2em] text-[#51463D]">
              Studio Admin
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {session?.user?.email && (
              <span className="hidden md:inline font-sans text-xs text-[#51463D] mr-2">
                {session.user.email}
              </span>
            )}

            {isSupabaseConfigured && session && (
              <>
                <button
                  type="button"
                  onClick={() => setShowPasswordModal((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#B7A99A]/60 text-[#51463D] hover:text-[#292824] transition-colors font-sans text-[11px] uppercase tracking-[0.14em]"
                >
                  <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Password</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#B7A99A]/60 text-[#51463D] hover:text-[#292824] transition-colors font-sans text-[11px] uppercase tracking-[0.14em]"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={handleExportJson}
              className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 border border-[#B7A99A]/60 text-[#51463D] hover:text-[#292824] hover:border-[#292824] transition-colors font-sans text-[11px] uppercase tracking-[0.16em]"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export JSON</span>
            </button>

            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#292824] text-[#F5F2EC] hover:bg-[#51463D] transition-colors font-sans text-[11px] uppercase tracking-[0.18em]"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>View Live Site</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-14">
        {showPasswordModal && (
          <form
            onSubmit={(e) => void handleChangePassword(e)}
            className="bg-[#FFFFFF] border border-[#B7A99A]/50 p-6 flex flex-col sm:flex-row sm:items-end gap-4"
          >
            <div className="flex-1 space-y-1.5">
              <label
                htmlFor="new-admin-password"
                className="block font-sans text-[11px] uppercase tracking-[0.16em] text-[#51463D]"
              >
                New Admin Password (min 8 chars)
              </label>
              <input
                id="new-admin-password"
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#F5F2EC] border border-[#B7A99A]/50 text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#292824] text-[#F5F2EC] font-sans text-xs uppercase tracking-[0.16em]"
            >
              Update Password
            </button>
          </form>
        )}

        {passwordStatus && (
          <p role="status" className="font-sans text-xs text-[#51463D]">
            {passwordStatus}
          </p>
        )}

        {/* Intro & Storage Notice */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#B7A99A]/35">
          <div className="space-y-3 max-w-2xl">
            <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-[#51463D]">
              Content &amp; Asset Studio
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#292824]">
              Upload Designs &amp; Projects
            </h1>
            <p className="font-sans text-sm sm:text-base font-light text-[#51463D] leading-relaxed">
              Upload new interior projects, finish swatches, or studio photography directly into
              Supabase Storage &amp; Database. Changes publish immediately for all visitors.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#B7A99A]/60 text-[#51463D] hover:text-[#292824] font-sans text-[11px] uppercase tracking-[0.16em]"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset Defaults</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 bg-[#E7DED2] px-3 py-2 border border-[#B7A99A]">
                <span className="font-sans text-xs text-[#292824]">Reset all uploads?</span>
                <button
                  type="button"
                  onClick={() => void handleReset()}
                  className="px-2.5 py-1 bg-[#292824] text-[#F5F2EC] font-sans text-[10px] uppercase tracking-wider"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2 py-1 font-sans text-[10px] uppercase tracking-wider text-[#51463D]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {statusMessage && (
          <div
            role="status"
            className="p-4 bg-[#FFFFFF] border border-[#51463D]/40 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3 font-sans text-sm text-[#292824]">
              <Check className="w-4 h-4 text-[#51463D]" aria-hidden="true" />
              <span>{statusMessage}</span>
            </div>
            <button
              type="button"
              onClick={onNavigateHome}
              className="font-sans text-xs uppercase tracking-[0.16em] text-[#292824] underline underline-offset-4"
            >
              View on Site →
            </button>
          </div>
        )}

        {/* Upload Workspace */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <form
            onSubmit={(e) => void handlePublish(e)}
            className="lg:col-span-8 bg-[#FFFFFF] border border-[#B7A99A]/35 p-6 sm:p-8 space-y-6"
          >
            <div className="border-b border-[#B7A99A]/30 pb-4 flex items-center justify-between">
              <h2 className="font-serif text-2xl text-[#292824]">New Design or Project</h2>
              <div className="inline-flex border border-[#B7A99A]/50">
                {(['project', 'design'] as const).map((entryKind) => (
                  <button
                    key={entryKind}
                    type="button"
                    onClick={() => {
                      setKind(entryKind);
                      if (entryKind === 'design') {
                        setCategory('Design Details');
                        setHighlightRef('DESIGN');
                      } else {
                        setCategory('Furnishing Projects');
                        setHighlightRef('PROJECTS');
                      }
                    }}
                    className={`px-4 py-1.5 font-sans text-[11px] uppercase tracking-[0.16em] transition-colors ${
                      kind === entryKind
                        ? 'bg-[#292824] text-[#F5F2EC]'
                        : 'text-[#51463D] hover:text-[#292824]'
                    }`}
                  >
                    {entryKind}
                  </button>
                ))}
              </div>
            </div>

            {/* Drag & Drop Dropzone */}
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={onDrop}
              className={`block border border-dashed p-6 sm:p-8 text-center cursor-pointer transition-colors ${
                isDragging
                  ? 'border-[#292824] bg-[#E7DED2]/60'
                  : 'border-[#B7A99A] bg-[#F5F2EC]/60 hover:bg-[#E7DED2]/40'
              }`}
            >
              <input
                type="file"
                accept="image/*"
                onChange={onFileInputChange}
                className="sr-only"
              />
              {previewData ? (
                <div className="flex flex-col sm:flex-row items-center gap-6 text-left">
                  <img
                    src={previewData.dataUrl}
                    alt="Upload preview"
                    className="w-36 h-36 object-cover bg-[#E7DED2] shrink-0"
                  />
                  <div className="space-y-2">
                    <p className="font-serif text-xl text-[#292824]">{previewData.fileName}</p>
                    <p className="font-sans text-xs text-[#51463D]">
                      Optimized to {previewData.width} × {previewData.height}px JPEG
                    </p>
                    <span className="inline-block font-sans text-[11px] uppercase tracking-[0.16em] text-[#292824] underline underline-offset-4">
                      Click or drop another image to replace
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 py-4">
                  <ImagePlus className="w-8 h-8 mx-auto text-[#51463D]" aria-hidden="true" />
                  <p className="font-serif text-xl text-[#292824]">
                    {isProcessing ? 'Optimizing image...' : 'Drop an image here, or browse files'}
                  </p>
                  <p className="font-sans text-xs text-[#51463D]">
                    Supports JPG, PNG, and WebP. Automatically resized up to 1600px for crisp web
                    performance.
                  </p>
                </div>
              )}
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-title"
                  className="block font-sans text-[11px] uppercase tracking-[0.16em] text-[#51463D]"
                >
                  Title / Label *
                </label>
                <input
                  id="admin-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    kind === 'design'
                      ? 'e.g. Warm Linen & Travertine Finishes'
                      : 'e.g. Holiday Home Living Suite'
                  }
                  className="w-full px-4 py-3 bg-[#F5F2EC] border border-[#B7A99A]/50 text-[#292824] font-sans text-sm focus:border-[#292824] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-category"
                  className="block font-sans text-[11px] uppercase tracking-[0.16em] text-[#51463D]"
                >
                  Category *
                </label>
                <select
                  id="admin-category"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as Exclude<ProjectCategory, 'All'>)
                  }
                  className="w-full px-4 py-3 bg-[#F5F2EC] border border-[#B7A99A]/50 text-[#292824] font-sans text-sm focus:border-[#292824] focus:outline-none"
                >
                  {UPLOAD_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-highlight"
                  className="block font-sans text-[11px] uppercase tracking-[0.16em] text-[#51463D]"
                >
                  Highlight Tag
                </label>
                <select
                  id="admin-highlight"
                  value={highlightRef}
                  onChange={(e) =>
                    setHighlightRef(e.target.value as (typeof BRAND.highlights)[number])
                  }
                  className="w-full px-4 py-3 bg-[#F5F2EC] border border-[#B7A99A]/50 text-[#292824] font-sans text-sm focus:border-[#292824] focus:outline-none"
                >
                  {BRAND.highlights.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-alt"
                  className="block font-sans text-[11px] uppercase tracking-[0.16em] text-[#51463D]"
                >
                  Accessible Alt Text
                </label>
                <input
                  id="admin-alt"
                  type="text"
                  value={altText}
                  onChange={(e) => setAltText(e.target.value)}
                  placeholder="Describe what is visibly shown"
                  className="w-full px-4 py-3 bg-[#F5F2EC] border border-[#B7A99A]/50 text-[#292824] font-sans text-sm focus:border-[#292824] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-caption"
                className="block font-sans text-[11px] uppercase tracking-[0.16em] text-[#51463D]"
              >
                Editorial Caption
              </label>
              <textarea
                id="admin-caption"
                rows={3}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Restrained description of materials, finishes, or furnishing scope..."
                className="w-full px-4 py-3 bg-[#F5F2EC] border border-[#B7A99A]/50 text-[#292824] font-sans text-sm focus:border-[#292824] focus:outline-none"
              />
            </div>

            {/* Placement Options */}
            <div className="pt-2 border-t border-[#B7A99A]/30 space-y-3">
              <p className="font-sans text-[11px] uppercase tracking-[0.16em] text-[#51463D]">
                Placement on Website
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-sans text-sm text-[#292824]">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={addToGallery}
                    onChange={(e) => setAddToGallery(e.target.checked)}
                    className="accent-[#292824] w-4 h-4"
                  />
                  <span>Add to Projects &amp; Designs Gallery</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="accent-[#292824] w-4 h-4"
                  />
                  <span>Feature as wide editorial plate</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={assignHero}
                    onChange={(e) => setAssignHero(e.target.checked)}
                    className="accent-[#292824] w-4 h-4"
                  />
                  <span>Set as Hero showcase image</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={assignAbout}
                    onChange={(e) => setAssignAbout(e.target.checked)}
                    className="accent-[#292824] w-4 h-4"
                  />
                  <span>Set as About section image</span>
                </label>
              </div>
            </div>

            {uploadError && (
              <p role="alert" className="font-sans text-xs text-[#8B2E2E]">
                {uploadError}
              </p>
            )}

            <button
              type="submit"
              disabled={isProcessing || isPublishing}
              className="inline-flex items-center gap-2.5 px-7 py-4 bg-[#292824] text-[#F5F2EC] hover:bg-[#51463D] disabled:opacity-50 transition-colors font-sans text-xs uppercase tracking-[0.2em]"
            >
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>
                {isPublishing ? 'Uploading to Supabase...' : `Publish ${kind === 'design' ? 'Design' : 'Project'}`}
              </span>
            </button>
          </form>

          {/* Hero & About Override Status */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-[#FFFFFF] border border-[#B7A99A]/35 p-6 space-y-4">
              <h2 className="font-serif text-xl text-[#292824]">Active Key Visuals</h2>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="uppercase tracking-[0.16em] text-[#51463D]">Hero Image</span>
                  {catalog.overrides.heroImageSrc && (
                    <button
                      type="button"
                      onClick={() =>
                        void updateCatalog((prev) => ({
                          ...prev,
                          overrides: { ...prev.overrides, heroImageSrc: null, heroAlt: null },
                        }))
                      }
                      className="text-[11px] underline text-[#51463D] hover:text-[#292824]"
                    >
                      Revert
                    </button>
                  )}
                </div>
                <img
                  src={
                    catalog.overrides.heroImageSrc || '/images/hero/dining-boucle-suite.jpg'
                  }
                  alt="Active Hero preview"
                  className="w-full aspect-[16/10] object-cover bg-[#E7DED2]"
                />
              </div>

              <div className="space-y-3 pt-2 border-t border-[#B7A99A]/30">
                <div className="flex items-center justify-between text-xs">
                  <span className="uppercase tracking-[0.16em] text-[#51463D]">About Image</span>
                  {catalog.overrides.aboutImageSrc && (
                    <button
                      type="button"
                      onClick={() =>
                        void updateCatalog((prev) => ({
                          ...prev,
                          overrides: { ...prev.overrides, aboutImageSrc: null, aboutAlt: null },
                        }))
                      }
                      className="text-[11px] underline text-[#51463D] hover:text-[#292824]"
                    >
                      Revert
                    </button>
                  )}
                </div>
                <img
                  src={
                    catalog.overrides.aboutImageSrc ||
                    '/images/about/studio-curation-portrait.jpg'
                  }
                  alt="Active About preview"
                  className="w-full aspect-[16/10] object-cover object-top bg-[#E7DED2]"
                />
              </div>
            </div>

            <div className="bg-[#E7DED2]/80 border border-[#B7A99A]/40 p-5 space-y-2">
              <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#51463D]">
                Supabase Security Active
              </p>
              <p className="font-sans text-xs font-light leading-relaxed text-[#51463D]">
                Protected by Supabase Authentication, PostgreSQL Row Level Security (RLS), and
                authenticated-only Storage writes on bucket <code className="text-[#292824]">studio-media</code>.
              </p>
            </div>
          </aside>
        </section>

        {/* Manage Existing Catalog */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#B7A99A]/35 pb-4">
            <h2 className="font-serif text-3xl text-[#292824]">
              Manage Portfolio &amp; Designs ({filteredItems.length})
            </h2>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'project', label: 'Projects' },
                  { id: 'design', label: 'Designs' },
                  { id: 'uploaded', label: 'Uploaded' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-3.5 py-1.5 font-sans text-[11px] uppercase tracking-[0.16em] transition-colors ${
                    filter === tab.id
                      ? 'bg-[#292824] text-[#F5F2EC]'
                      : 'bg-[#FFFFFF] border border-[#B7A99A]/40 text-[#51463D] hover:text-[#292824]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => {
              const isEditing = editingId === item.id;
              return (
                <article
                  key={item.id}
                  className={`bg-[#FFFFFF] border border-[#B7A99A]/35 flex flex-col justify-between ${
                    item.hidden ? 'opacity-60' : ''
                  }`}
                >
                  <div className="relative bg-[#E7DED2] aspect-[4/3] overflow-hidden">
                    <img
                      src={item.imageSrc}
                      alt={item.alt}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 flex gap-1.5">
                      <span className="px-2.5 py-1 bg-[#F5F2EC]/95 font-sans text-[10px] uppercase tracking-[0.14em] text-[#292824]">
                        {item.kind}
                      </span>
                      <span className="px-2.5 py-1 bg-[#292824]/90 font-sans text-[10px] uppercase tracking-[0.14em] text-[#F5F2EC]">
                        {item.source === 'uploaded' ? 'Uploaded' : 'Curated'}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                    {isEditing ? (
                      <div className="space-y-3">
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full px-3 py-2 bg-[#F5F2EC] border border-[#B7A99A] text-sm"
                        />
                        <select
                          value={editCategory}
                          onChange={(e) =>
                            setEditCategory(e.target.value as Exclude<ProjectCategory, 'All'>)
                          }
                          className="w-full px-3 py-2 bg-[#F5F2EC] border border-[#B7A99A] text-xs"
                        >
                          {UPLOAD_CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                        <textarea
                          rows={2}
                          value={editCaption}
                          onChange={(e) => setEditCaption(e.target.value)}
                          className="w-full px-3 py-2 bg-[#F5F2EC] border border-[#B7A99A] text-xs"
                        />
                        <label className="block text-[11px] text-[#51463D] cursor-pointer">
                          <span className="underline">
                            {editImageFile ? `New image: ${editImageFile.name}` : 'Replace image file (optional)'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setEditImageFile(e.target.files?.[0] ?? null)}
                            className="sr-only"
                          />
                        </label>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={savingEdit}
                            onClick={() => void saveEdit(item)}
                            className="px-3 py-1.5 bg-[#292824] text-[#F5F2EC] disabled:opacity-50 text-[10px] uppercase tracking-wider"
                          >
                            {savingEdit ? 'Saving...' : 'Save'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(null);
                              setEditImageFile(null);
                            }}
                            className="px-3 py-1.5 border border-[#B7A99A] text-[10px] uppercase tracking-wider"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <p className="font-sans text-[10px] uppercase tracking-[0.16em] text-[#51463D]">
                          {item.category} · {item.highlightRef}
                        </p>
                        <h3 className="font-serif text-xl text-[#292824]">{item.label}</h3>
                        <p className="font-sans text-xs font-light text-[#51463D] line-clamp-2">
                          {item.caption}
                        </p>
                      </div>
                    )}

                    <div className="pt-3 border-t border-[#B7A99A]/30 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => void moveItem(item.id, -1)}
                          aria-label={`Move ${item.label} earlier`}
                          className="p-2 text-[#51463D] hover:text-[#292824] hover:bg-[#E7DED2]/60"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void moveItem(item.id, 1)}
                          aria-label={`Move ${item.label} later`}
                          className="p-2 text-[#51463D] hover:text-[#292824] hover:bg-[#E7DED2]/60"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          aria-label={`Edit ${item.label}`}
                          className="p-2 text-[#51463D] hover:text-[#292824] hover:bg-[#E7DED2]/60"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void toggleHidden(item.id)}
                          aria-label={item.hidden ? `Show ${item.label}` : `Hide ${item.label}`}
                          className="p-2 text-[#51463D] hover:text-[#292824] hover:bg-[#E7DED2]/60"
                        >
                          {item.hidden ? (
                            <Eye className="w-3.5 h-3.5" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5" />
                          )}
                        </button>
                        {item.source === 'uploaded' && (
                          <button
                            type="button"
                            onClick={() => void deleteItem(item)}
                            aria-label={`Delete ${item.label}`}
                            className="p-2 text-[#8B2E2E] hover:bg-[#E7DED2]/60"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
