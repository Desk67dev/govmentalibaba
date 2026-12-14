import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Palette,
  Type,
  Package,
  FolderTree,
  PanelBottom,
  Users,
  Save,
  RotateCcw,
  ExternalLink,
  Plus,
  Trash2,
  Edit3,
  Upload,
  Check,
  ShieldCheck,
  X,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  AuthUser,
  CategoryItem,
  CmsState,
  Product,
  ProductVisualType,
  SiteConfig,
} from '../types/marketplace';
import { ProductArtwork } from './ProductArtwork';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  cms: CmsState;
  authUser: AuthUser;
  authToken: string | null;
  onSaveCms: (nextCms: CmsState) => Promise<void>;
  onResetCms: () => Promise<void>;
  onNotify: (msg: string) => void;
}

type AdminTab =
  | 'branding'
  | 'header-hero'
  | 'showcase'
  | 'products'
  | 'categories'
  | 'footer'
  | 'users';

interface ManagedUser {
  id: string;
  username: string;
  displayName: string;
  email: string;
  role: 'user' | 'admin';
  createdAt: string;
}

const STUDIO_PRESET_IMAGES = [
  { label: 'Laptop Studio', url: '/src/assets/images/freq_laptop_studio_1797141174196.jpg' },
  { label: 'Sneakers Studio', url: '/src/assets/images/freq_sneakers_studio_1797141171403.jpg' },
  { label: 'Smartphone Studio', url: '/src/assets/images/freq_smartphone_studio_1797141174956.jpg' },
  { label: 'RFID Cards', url: '/src/assets/images/prod_rfid_cards_1797141174998.jpg' },
  { label: 'Smart Keychains', url: '/src/assets/images/prod_smart_keychain_1797141175928.jpg' },
  { label: 'BD Heritage Banner', url: '/src/assets/images/banner_bd_heritage_picks_1797141594264.jpg' },
];

const VISUAL_TYPES: ProductVisualType[] = [
  'jamdani-saree',
  'jute-basket',
  'nakshi-kantha',
  'biometric-padlock',
  'rfid-blocking-card',
  'jewelry-price-tags',
  'customized-qr-cards',
  'rfid-cards-img',
  'smart-keychain-img',
  'laptop-studio-img',
  'sneaker-studio-img',
  'smartphone-studio-img',
];

const BADGE_OPTIONS: ('BSTI' | 'BSCIC' | 'GI-BD' | 'SALE' | 'ECO')[] = [
  'BSTI',
  'BSCIC',
  'GI-BD',
  'SALE',
  'ECO',
];

export const AdminPanel: React.FC<AdminPanelProps> = ({
  isOpen,
  onClose,
  cms,
  authUser,
  authToken,
  onSaveCms,
  onResetCms,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('branding');
  const [draft, setDraft] = useState<CmsState>(cms);
  const [saving, setSaving] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [productFilter, setProductFilter] = useState('');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [newGateway, setNewGateway] = useState('');
  const [usersList, setUsersList] = useState<ManagedUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDraft(JSON.parse(JSON.stringify(cms)) as CmsState);
      setConfirmReset(false);
    }
  }, [isOpen, cms]);

  useEffect(() => {
    if (!isOpen || activeTab !== 'users' || !authToken) return;
    let active = true;
    setLoadingUsers(true);
    fetch('/api/admin/users', {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then((res) => (res.ok ? res.json() : { users: [] }))
      .then((data) => {
        if (active && Array.isArray(data.users)) {
          setUsersList(data.users);
        }
      })
      .catch(() => {
        if (active) setUsersList([]);
      })
      .finally(() => {
        if (active) setLoadingUsers(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, activeTab, authToken]);

  if (!isOpen) return null;

  const updateSiteConfig = <K extends keyof SiteConfig>(key: K, value: SiteConfig[K]) => {
    setDraft((prev) => ({
      ...prev,
      siteConfig: {
        ...prev.siteConfig,
        [key]: value,
      },
    }));
  };

  const handleImageFileUpload = (
    file: File | undefined,
    onLoaded: (dataUrl: string) => void
  ) => {
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/x-icon'].includes(file.type)) {
      onNotify('Please upload a PNG, JPG, WebP, GIF, or ICO image file.');
      return;
    }
    if (file.size > 250 * 1024) {
      onNotify('Image file must be under 250 KB for fast site performance.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoaded(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      await onSaveCms(draft);
      onNotify('All site changes saved & published live.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleStartNewProduct = () => {
    const firstCategory = draft.categories[0]?.name || 'RMG, Leather & Footwear';
    setIsNewProduct(true);
    setEditingProduct({
      id: `prod-${Date.now()}`,
      title: '',
      category: firstCategory,
      badges: ['BSTI'],
      highlightText: 'Govt. Verified SME',
      highlightIcon: 'check',
      priceMinBDT: 500,
      priceMaxBDT: 1200,
      moq: 10,
      moqUnit: 'pieces',
      soldCount: 0,
      verified: true,
      years: 3,
      origin: 'Dhaka, BD',
      supplierName: 'Registered Bangladeshi SME Ltd.',
      visualType: 'jamdani-saree',
      imageUrl: '',
      isHotPick: true,
      isDropshipping: false,
      description: '',
    });
  };

  const handleSaveProductModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setDraft((prev) => {
      const exists = prev.products.some((p) => p.id === editingProduct.id);
      const nextProducts = exists
        ? prev.products.map((p) => (p.id === editingProduct.id ? editingProduct : p))
        : [editingProduct, ...prev.products];
      return { ...prev, products: nextProducts };
    });
    setEditingProduct(null);
    setIsNewProduct(false);
  };

  const handleDeleteProduct = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
    }));
  };

  const handleToggleUserRole = async (u: ManagedUser) => {
    if (!authToken) return;
    const nextRole = u.role === 'admin' ? 'user' : 'admin';
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(u.id)}/role`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ role: nextRole }),
      });
      if (!res.ok) throw new Error('Failed to update role');
      setUsersList((prev) =>
        prev.map((item) => (item.id === u.id ? { ...item, role: nextRole } : item))
      );
      onNotify(`Updated ${u.username} role to ${nextRole}.`);
    } catch {
      onNotify('Unable to update user role.');
    }
  };

  const filteredProducts = draft.products.filter((p) => {
    const q = productFilter.trim().toLowerCase();
    if (!q) return true;
    return `${p.title} ${p.category} ${p.supplierName} ${p.origin}`.toLowerCase().includes(q);
  });

  const navTabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'branding', label: 'Branding & Favicon', icon: <Palette className="w-4 h-4" /> },
    { id: 'header-hero', label: 'Header, Hero & Trust', icon: <Type className="w-4 h-4" /> },
    { id: 'showcase', label: 'Showcase & Banners', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'products', label: `Products (${draft.products.length})`, icon: <Package className="w-4 h-4" /> },
    { id: 'categories', label: `Categories (${draft.categories.length})`, icon: <FolderTree className="w-4 h-4" /> },
    { id: 'footer', label: 'Footer & Gateways', icon: <PanelBottom className="w-4 h-4" /> },
    { id: 'users', label: 'Users & Roles', icon: <Users className="w-4 h-4" /> },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-[#F4F6F5] flex flex-col">
      {/* Top Admin Control Bar */}
      <header className="h-[60px] bg-white border-b border-[#DCE5E0] px-4 lg:px-6 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-[#006A4E] text-white flex items-center justify-center shrink-0">
            <LayoutDashboard className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-[15px] font-bold text-[#1D2421] truncate">
              Admin Control Panel
            </h1>
            <p className="text-[11.5px] text-[#5C6662] truncate">
              Signed in as <strong>{authUser.username}</strong> ({authUser.provider === 'firebase' ? 'Google Admin' : 'Admin'})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="h-[36px] px-3.5 rounded-lg border border-[#D4DFDA] text-[#3B4440] hover:bg-[#F5F8F6] text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset Defaults</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-1.5 bg-[#FEF2F2] border border-[#FECACA] px-2.5 py-1 rounded-lg">
              <span className="text-[11.5px] text-[#991B1B] font-medium">Restore all?</span>
              <button
                type="button"
                onClick={async () => {
                  await onResetCms();
                  setConfirmReset(false);
                  onNotify('Site restored to factory defaults.');
                }}
                className="text-[11.5px] font-bold text-[#DC2626] hover:underline cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-[11.5px] text-[#5C6662] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleSaveAll}
            disabled={saving}
            className="h-[36px] px-4 rounded-lg bg-[#006A4E] hover:bg-[#00543D] disabled:opacity-60 text-white text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save & Publish'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="h-[36px] px-3.5 rounded-lg border border-[#1D2421] text-[#1D2421] hover:bg-[#1D2421] hover:text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Site</span>
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Navigation Sidebar */}
        <aside className="w-[220px] sm:w-[240px] bg-white border-r border-[#DCE5E0] p-3 overflow-y-auto shrink-0 hidden md:block">
          <nav className="space-y-1">
            {navTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer text-left ${
                  activeTab === tab.id
                    ? 'bg-[#ECF7F3] text-[#006A4E] font-semibold'
                    : 'text-[#3B4440] hover:bg-[#F5F8F6]'
                }`}
              >
                {tab.icon}
                <span className="truncate">{tab.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Mobile Tab Strip */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="md:hidden bg-white border-b border-[#DCE5E0] px-3 py-2 flex items-center gap-2 overflow-x-auto">
            {navTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-[12px] font-medium whitespace-nowrap cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#006A4E] text-white'
                    : 'bg-[#F5F8F6] text-[#3B4440]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Editor Scroll Canvas */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            <div className="max-w-[960px] mx-auto space-y-6">
              {/* TAB 1: BRANDING, LOGO & FAVICON */}
              {activeTab === 'branding' && (
                <div className="bg-white rounded-2xl border border-[#DCE5E0] p-6 space-y-6">
                  <div>
                    <h2 className="text-[18px] font-bold text-[#1D2421]">
                      Branding, Logo &amp; Favicon
                    </h2>
                    <p className="text-[13px] text-[#5C6662] mt-0.5">
                      Control the browser tab title, site logo, favicon icon, and primary theme colors.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-[12.5px] font-semibold text-[#1D2421] mb-1">
                        Browser Page Title (&lt;title&gt;)
                      </label>
                      <input
                        type="text"
                        value={draft.siteConfig.siteTitle}
                        onChange={(e) => updateSiteConfig('siteTitle', e.target.value)}
                        className="w-full h-10 px-3.5 rounded-lg border border-[#D4DFDA] text-[13.5px] focus:outline-none focus:border-[#006A4E]"
                      />
                    </div>

                    <div>
                      <label className="block text-[12.5px] font-semibold text-[#1D2421] mb-1">
                        Brand Wordmark
                      </label>
                      <input
                        type="text"
                        value={draft.siteConfig.brandName}
                        onChange={(e) => updateSiteConfig('brandName', e.target.value)}
                        className="w-full h-10 px-3.5 rounded-lg border border-[#D4DFDA] text-[13.5px] focus:outline-none focus:border-[#006A4E]"
                      />
                    </div>

                    <div>
                      <label className="block text-[12.5px] font-semibold text-[#1D2421] mb-1">
                        Brand Accent Suffix
                      </label>
                      <input
                        type="text"
                        value={draft.siteConfig.brandAccent}
                        onChange={(e) => updateSiteConfig('brandAccent', e.target.value)}
                        placeholder=".gov.bd"
                        className="w-full h-10 px-3.5 rounded-lg border border-[#D4DFDA] text-[13.5px] focus:outline-none focus:border-[#006A4E]"
                      />
                    </div>

                    <div>
                      <label className="block text-[12.5px] font-semibold text-[#1D2421] mb-1">
                        Primary Color
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={draft.siteConfig.primaryColor}
                          onChange={(e) => updateSiteConfig('primaryColor', e.target.value)}
                          className="w-10 h-10 rounded-lg border border-[#D4DFDA] cursor-pointer p-0.5"
                        />
                        <input
                          type="text"
                          value={draft.siteConfig.primaryColor}
                          onChange={(e) => updateSiteConfig('primaryColor', e.target.value)}
                          className="flex-1 h-10 px-3 rounded-lg border border-[#D4DFDA] text-[13px] font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[12.5px] font-semibold text-[#1D2421] mb-1">
                        Accent Color
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={draft.siteConfig.accentColor}
                          onChange={(e) => updateSiteConfig('accentColor', e.target.value)}
                          className="w-10 h-10 rounded-lg border border-[#D4DFDA] cursor-pointer p-0.5"
                        />
                        <input
                          type="text"
                          value={draft.siteConfig.accentColor}
                          onChange={(e) => updateSiteConfig('accentColor', e.target.value)}
                          className="flex-1 h-10 px-3 rounded-lg border border-[#D4DFDA] text-[13px] font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Logo Editor */}
                  <div className="p-4 rounded-xl bg-[#F8FAF9] border border-[#E3EAE6] space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[13.5px] font-bold text-[#1D2421]">Custom Logo Image</p>
                        <p className="text-[12px] text-[#5C6662]">
                          Provide an image URL or upload a PNG/JPG logo. Leave blank for the default Government Seal.
                        </p>
                      </div>
                      {draft.siteConfig.logoUrl && (
                        <button
                          type="button"
                          onClick={() => updateSiteConfig('logoUrl', '')}
                          className="text-[12px] font-semibold text-[#F42A41] hover:underline cursor-pointer"
                        >
                          Restore Default Seal
                        </button>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                      <input
                        type="text"
                        value={draft.siteConfig.logoUrl}
                        onChange={(e) => updateSiteConfig('logoUrl', e.target.value)}
                        placeholder="https://... or upload an image file"
                        className="flex-1 h-10 px-3.5 rounded-lg bg-white border border-[#D4DFDA] text-[13px] focus:outline-none focus:border-[#006A4E]"
                      />
                      <label className="h-10 px-4 rounded-lg bg-white border border-[#D4DFDA] hover:border-[#006A4E] text-[12.5px] font-semibold text-[#1D2421] inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0">
                        <Upload className="w-4 h-4 text-[#006A4E]" />
                        <span>Upload Logo</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          className="hidden"
                          onChange={(e) =>
                            handleImageFileUpload(e.target.files?.[0], (dataUrl) =>
                              updateSiteConfig('logoUrl', dataUrl)
                            )
                          }
                        />
                      </label>
                    </div>

                    {draft.siteConfig.logoUrl && (
                      <div className="pt-2 flex items-center gap-3">
                        <span className="text-[11.5px] text-[#5C6662]">Preview:</span>
                        <img
                          src={draft.siteConfig.logoUrl}
                          alt="Custom Logo Preview"
                          referrerPolicy="no-referrer"
                          className="h-9 w-auto object-contain rounded border border-[#E3EAE6] bg-white px-2 py-1"
                        />
                      </div>
                    )}
                  </div>

                  {/* Favicon Editor */}
                  <div className="p-4 rounded-xl bg-[#F8FAF9] border border-[#E3EAE6] space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[13.5px] font-bold text-[#1D2421]">Site Favicon</p>
                        <p className="text-[12px] text-[#5C6662]">
                          Updates the browser tab icon immediately upon saving.
                        </p>
                      </div>
                      {draft.siteConfig.faviconUrl && (
                        <button
                          type="button"
                          onClick={() => updateSiteConfig('faviconUrl', '')}
                          className="text-[12px] font-semibold text-[#F42A41] hover:underline cursor-pointer"
                        >
                          Clear Favicon
                        </button>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                      <input
                        type="text"
                        value={draft.siteConfig.faviconUrl}
                        onChange={(e) => updateSiteConfig('faviconUrl', e.target.value)}
                        placeholder="https://.../favicon.png or upload icon"
                        className="flex-1 h-10 px-3.5 rounded-lg bg-white border border-[#D4DFDA] text-[13px] focus:outline-none focus:border-[#006A4E]"
                      />
                      <label className="h-10 px-4 rounded-lg bg-white border border-[#D4DFDA] hover:border-[#006A4E] text-[12.5px] font-semibold text-[#1D2421] inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0">
                        <Upload className="w-4 h-4 text-[#006A4E]" />
                        <span>Upload Favicon</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/x-icon"
                          className="hidden"
                          onChange={(e) =>
                            handleImageFileUpload(e.target.files?.[0], (dataUrl) =>
                              updateSiteConfig('faviconUrl', dataUrl)
                            )
                          }
                        />
                      </label>
                    </div>

                    {draft.siteConfig.faviconUrl && (
                      <div className="pt-2 flex items-center gap-3">
                        <span className="text-[11.5px] text-[#5C6662]">Tab Icon Preview:</span>
                        <img
                          src={draft.siteConfig.faviconUrl}
                          alt="Favicon Preview"
                          referrerPolicy="no-referrer"
                          className="w-7 h-7 object-contain rounded border border-[#E3EAE6] bg-white p-0.5"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: HEADER, HERO & TRUST STRIP */}
              {activeTab === 'header-hero' && (
                <div className="bg-white rounded-2xl border border-[#DCE5E0] p-6 space-y-6">
                  <div>
                    <h2 className="text-[18px] font-bold text-[#1D2421]">
                      Header, Promo Banner &amp; Trust Strip
                    </h2>
                    <p className="text-[13px] text-[#5C6662] mt-0.5">
                      Customize top announcement copy, institutional masthead, hero search prompt, and trust guarantees.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-[12.5px] font-semibold text-[#1D2421] mb-1">
                        Top Institutional Masthead Text
                      </label>
                      <input
                        type="text"
                        value={draft.siteConfig.mastheadText}
                        onChange={(e) => updateSiteConfig('mastheadText', e.target.value)}
                        className="w-full h-10 px-3.5 rounded-lg border border-[#D4DFDA] text-[13.5px] focus:outline-none focus:border-[#006A4E]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-[12.5px] font-semibold text-[#1D2421] mb-1">
                          Top Promotional Banner Copy
                        </label>
                        <input
                          type="text"
                          value={draft.siteConfig.promoBannerText}
                          onChange={(e) => updateSiteConfig('promoBannerText', e.target.value)}
                          className="w-full h-10 px-3.5 rounded-lg border border-[#D4DFDA] text-[13.5px] focus:outline-none focus:border-[#006A4E]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12.5px] font-semibold text-[#1D2421] mb-1">
                          Banner CTA Label
                        </label>
                        <input
                          type="text"
                          value={draft.siteConfig.promoBannerCta}
                          onChange={(e) => updateSiteConfig('promoBannerCta', e.target.value)}
                          className="w-full h-10 px-3.5 rounded-lg border border-[#D4DFDA] text-[13.5px] focus:outline-none focus:border-[#006A4E]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[12.5px] font-semibold text-[#1D2421] mb-1">
                        Hero Search Input Placeholder
                      </label>
                      <input
                        type="text"
                        value={draft.siteConfig.heroSearchPlaceholder}
                        onChange={(e) => updateSiteConfig('heroSearchPlaceholder', e.target.value)}
                        className="w-full h-10 px-3.5 rounded-lg border border-[#D4DFDA] text-[13.5px] focus:outline-none focus:border-[#006A4E]"
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#EEF2F0] space-y-4">
                    <h3 className="text-[14.5px] font-bold text-[#1D2421]">
                      Trust Proposition Strip (3 Columns)
                    </h3>
                    {draft.siteConfig.trustItems.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#E3EAE6] grid grid-cols-1 sm:grid-cols-2 gap-3"
                      >
                        <div>
                          <label className="block text-[11.5px] font-semibold text-[#5C6662] mb-1">
                            Item {idx + 1} Title
                          </label>
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) => {
                              const next = [...draft.siteConfig.trustItems];
                              next[idx] = { ...next[idx], title: e.target.value };
                              updateSiteConfig('trustItems', next);
                            }}
                            className="w-full h-9 px-3 rounded-lg bg-white border border-[#D4DFDA] text-[13px]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11.5px] font-semibold text-[#5C6662] mb-1">
                            Item {idx + 1} Description
                          </label>
                          <input
                            type="text"
                            value={item.description}
                            onChange={(e) => {
                              const next = [...draft.siteConfig.trustItems];
                              next[idx] = { ...next[idx], description: e.target.value };
                              updateSiteConfig('trustItems', next);
                            }}
                            className="w-full h-9 px-3 rounded-lg bg-white border border-[#D4DFDA] text-[13px]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: SHOWCASE & BANNERS */}
              {activeTab === 'showcase' && (
                <div className="bg-white rounded-2xl border border-[#DCE5E0] p-6 space-y-6">
                  <div>
                    <h2 className="text-[18px] font-bold text-[#1D2421]">
                      Showcase Cards &amp; Promotional Slides
                    </h2>
                    <p className="text-[13px] text-[#5C6662] mt-0.5">
                      Edit the Discover popup, Frequently Searched tiles, and Hot Picks banner slides.
                    </p>
                  </div>

                  {/* Discover Popup */}
                  <div className="p-4 rounded-xl bg-[#F8FAF9] border border-[#E3EAE6] grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11.5px] font-semibold text-[#5C6662] mb-1">
                        Discover Card Title
                      </label>
                      <input
                        type="text"
                        value={draft.siteConfig.discoverTitle}
                        onChange={(e) => updateSiteConfig('discoverTitle', e.target.value)}
                        className="w-full h-9 px-3 rounded-lg bg-white border border-[#D4DFDA] text-[13px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11.5px] font-semibold text-[#5C6662] mb-1">
                        Discover Subtitle
                      </label>
                      <input
                        type="text"
                        value={draft.siteConfig.discoverSubtitle}
                        onChange={(e) => updateSiteConfig('discoverSubtitle', e.target.value)}
                        className="w-full h-9 px-3 rounded-lg bg-white border border-[#D4DFDA] text-[13px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11.5px] font-semibold text-[#5C6662] mb-1">
                        Discover Button Label
                      </label>
                      <input
                        type="text"
                        value={draft.siteConfig.discoverCta}
                        onChange={(e) => updateSiteConfig('discoverCta', e.target.value)}
                        className="w-full h-9 px-3 rounded-lg bg-white border border-[#D4DFDA] text-[13px]"
                      />
                    </div>
                  </div>

                  {/* Frequently Searched */}
                  <div className="space-y-3">
                    <h3 className="text-[14.5px] font-bold text-[#1D2421]">
                      Frequently Searched Cards
                    </h3>
                    {draft.frequentlySearched.map((card, idx) => (
                      <div
                        key={card.id}
                        className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#E3EAE6] grid grid-cols-1 sm:grid-cols-4 gap-3"
                      >
                        <input
                          type="text"
                          value={card.title}
                          onChange={(e) => {
                            const next = [...draft.frequentlySearched];
                            next[idx] = { ...next[idx], title: e.target.value };
                            setDraft((prev) => ({ ...prev, frequentlySearched: next }));
                          }}
                          placeholder="Header"
                          className="h-9 px-3 rounded-lg bg-white border border-[#D4DFDA] text-[13px]"
                        />
                        <input
                          type="text"
                          value={card.subtitle}
                          onChange={(e) => {
                            const next = [...draft.frequentlySearched];
                            next[idx] = { ...next[idx], subtitle: e.target.value };
                            setDraft((prev) => ({ ...prev, frequentlySearched: next }));
                          }}
                          placeholder="Subtitle"
                          className="h-9 px-3 rounded-lg bg-white border border-[#D4DFDA] text-[13px]"
                        />
                        <input
                          type="text"
                          value={card.query}
                          onChange={(e) => {
                            const next = [...draft.frequentlySearched];
                            next[idx] = { ...next[idx], query: e.target.value };
                            setDraft((prev) => ({ ...prev, frequentlySearched: next }));
                          }}
                          placeholder="Filter keyword"
                          className="h-9 px-3 rounded-lg bg-white border border-[#D4DFDA] text-[13px]"
                        />
                        <input
                          type="text"
                          value={card.image}
                          onChange={(e) => {
                            const next = [...draft.frequentlySearched];
                            next[idx] = { ...next[idx], image: e.target.value };
                            setDraft((prev) => ({ ...prev, frequentlySearched: next }));
                          }}
                          placeholder="Image URL"
                          className="h-9 px-3 rounded-lg bg-white border border-[#D4DFDA] text-[13px]"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Hot Picks Carousel Slides */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-[14.5px] font-bold text-[#1D2421]">
                        Banner Carousel Slides ({draft.hotPickSlides.length})
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            hotPickSlides: [
                              ...prev.hotPickSlides,
                              {
                                id: `slide-${Date.now()}`,
                                title: 'New Highlight',
                                subtitle: 'Verified SME deals',
                                ctaLabel: 'View more',
                                accentColor: draft.siteConfig.primaryColor,
                                bgGradient: 'linear-gradient(135deg, #E2F5EE 0%, #C6EBD9 100%)',
                                image: '/src/assets/images/banner_bd_heritage_picks_1797141594264.jpg',
                                filterQuery: 'Hot Picks',
                              },
                            ],
                          }))
                        }
                        className="h-8 px-3 rounded-lg bg-[#006A4E] text-white text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Slide</span>
                      </button>
                    </div>

                    {draft.hotPickSlides.map((slide, idx) => (
                      <div
                        key={slide.id}
                        className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#E3EAE6] grid grid-cols-1 sm:grid-cols-5 gap-2.5 items-center"
                      >
                        <input
                          type="text"
                          value={slide.title}
                          onChange={(e) => {
                            const next = [...draft.hotPickSlides];
                            next[idx] = { ...next[idx], title: e.target.value };
                            setDraft((prev) => ({ ...prev, hotPickSlides: next }));
                          }}
                          placeholder="Title"
                          className="h-9 px-3 rounded-lg bg-white border border-[#D4DFDA] text-[13px]"
                        />
                        <input
                          type="text"
                          value={slide.ctaLabel}
                          onChange={(e) => {
                            const next = [...draft.hotPickSlides];
                            next[idx] = { ...next[idx], ctaLabel: e.target.value };
                            setDraft((prev) => ({ ...prev, hotPickSlides: next }));
                          }}
                          placeholder="Button label"
                          className="h-9 px-3 rounded-lg bg-white border border-[#D4DFDA] text-[13px]"
                        />
                        <input
                          type="text"
                          value={slide.filterQuery}
                          onChange={(e) => {
                            const next = [...draft.hotPickSlides];
                            next[idx] = { ...next[idx], filterQuery: e.target.value };
                            setDraft((prev) => ({ ...prev, hotPickSlides: next }));
                          }}
                          placeholder="Filter keyword"
                          className="h-9 px-3 rounded-lg bg-white border border-[#D4DFDA] text-[13px]"
                        />
                        <input
                          type="text"
                          value={slide.image || ''}
                          onChange={(e) => {
                            const next = [...draft.hotPickSlides];
                            next[idx] = { ...next[idx], image: e.target.value };
                            setDraft((prev) => ({ ...prev, hotPickSlides: next }));
                          }}
                          placeholder="Banner image URL"
                          className="h-9 px-3 rounded-lg bg-white border border-[#D4DFDA] text-[13px]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              hotPickSlides: prev.hotPickSlides.filter((_, i) => i !== idx),
                            }))
                          }
                          disabled={draft.hotPickSlides.length <= 1}
                          className="h-9 px-3 rounded-lg border border-[#FECACA] text-[#DC2626] hover:bg-[#FEF2F2] disabled:opacity-40 text-[12px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: PRODUCTS CATALOG CRUD */}
              {activeTab === 'products' && (
                <div className="bg-white rounded-2xl border border-[#DCE5E0] p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-[18px] font-bold text-[#1D2421]">
                        Products Catalog ({draft.products.length})
                      </h2>
                      <p className="text-[13px] text-[#5C6662] mt-0.5">
                        Add, edit, price, verify, or remove marketplace listings. Remember to click Save &amp; Publish.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleStartNewProduct}
                      className="h-9 px-4 rounded-lg bg-[#006A4E] hover:bg-[#00543D] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Product</span>
                    </button>
                  </div>

                  <div className="relative">
                    <Search className="w-4 h-4 text-[#767676] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={productFilter}
                      onChange={(e) => setProductFilter(e.target.value)}
                      placeholder="Filter products by title, supplier, category, or district..."
                      className="w-full h-10 pl-10 pr-4 rounded-lg border border-[#D4DFDA] text-[13px] focus:outline-none focus:border-[#006A4E]"
                    />
                  </div>

                  <div className="divide-y divide-[#EEF2F0] border border-[#E3EAE6] rounded-xl overflow-hidden">
                    {filteredProducts.map((product) => (
                      <div
                        key={product.id}
                        className="p-3.5 bg-white hover:bg-[#F8FAF9] flex items-center gap-3.5"
                      >
                        <div className="w-14 h-14 rounded-lg overflow-hidden bg-[#F5F8F6] border border-[#E3EAE6] shrink-0">
                          <ProductArtwork product={product} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13.5px] font-semibold text-[#1D2421] truncate">
                            {product.title}
                          </p>
                          <p className="text-[12px] text-[#5C6662] truncate tabular-nums">
                            ৳{product.priceMinBDT} · MOQ {product.moq} {product.moqUnit} · {product.category} · {product.origin}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setIsNewProduct(false);
                              setEditingProduct({ ...product });
                            }}
                            className="h-8 px-3 rounded-lg border border-[#D4DFDA] hover:border-[#006A4E] text-[12px] font-semibold text-[#1D2421] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product.id)}
                            className="h-8 w-8 rounded-lg border border-[#FECACA] text-[#DC2626] hover:bg-[#FEF2F2] flex items-center justify-center cursor-pointer"
                            aria-label={`Delete ${product.title}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: CATEGORIES */}
              {activeTab === 'categories' && (
                <div className="bg-white rounded-2xl border border-[#DCE5E0] p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-[18px] font-bold text-[#1D2421]">
                        Categories &amp; Subcategories
                      </h2>
                      <p className="text-[13px] text-[#5C6662] mt-0.5">
                        Manage the left category sidebar and navigation dropdown items.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          categories: [
                            ...prev.categories,
                            {
                              id: `cat-${Date.now()}`,
                              name: 'New Category',
                              iconKey: 'star',
                              subcategories: ['Item A', 'Item B'],
                            },
                          ],
                        }))
                      }
                      className="h-9 px-4 rounded-lg bg-[#006A4E] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Category</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {draft.categories.map((cat, idx) => (
                      <div
                        key={cat.id}
                        className="p-4 rounded-xl bg-[#F8FAF9] border border-[#E3EAE6] grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
                      >
                        <div className="sm:col-span-4">
                          <label className="block text-[11px] font-semibold text-[#5C6662] mb-1">
                            Category Name
                          </label>
                          <input
                            type="text"
                            value={cat.name}
                            onChange={(e) => {
                              const next = [...draft.categories];
                              next[idx] = { ...next[idx], name: e.target.value };
                              setDraft((prev) => ({ ...prev, categories: next }));
                            }}
                            className="w-full h-9 px-3 rounded-lg bg-white border border-[#D4DFDA] text-[13px]"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-semibold text-[#5C6662] mb-1">
                            Icon
                          </label>
                          <select
                            value={cat.iconKey}
                            onChange={(e) => {
                              const next = [...draft.categories];
                              next[idx] = {
                                ...next[idx],
                                iconKey: e.target.value as CategoryItem['iconKey'],
                              };
                              setDraft((prev) => ({ ...prev, categories: next }));
                            }}
                            className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#D4DFDA] text-[13px]"
                          >
                            {['star', 'apparel', 'electronics', 'sports', 'jewelry', 'packaging', 'home', 'toys'].map(
                              (k) => (
                                <option key={k} value={k}>
                                  {k}
                                </option>
                              )
                            )}
                          </select>
                        </div>
                        <div className="sm:col-span-5">
                          <label className="block text-[11px] font-semibold text-[#5C6662] mb-1">
                            Subcategories (comma-separated)
                          </label>
                          <input
                            type="text"
                            value={cat.subcategories.join(', ')}
                            onChange={(e) => {
                              const next = [...draft.categories];
                              next[idx] = {
                                ...next[idx],
                                subcategories: e.target.value
                                  .split(',')
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              };
                              setDraft((prev) => ({ ...prev, categories: next }));
                            }}
                            className="w-full h-9 px-3 rounded-lg bg-white border border-[#D4DFDA] text-[13px]"
                          />
                        </div>
                        <div className="sm:col-span-1 flex justify-end pt-4 sm:pt-0">
                          <button
                            type="button"
                            onClick={() =>
                              setDraft((prev) => ({
                                ...prev,
                                categories: prev.categories.filter((_, i) => i !== idx),
                              }))
                            }
                            className="h-9 w-9 rounded-lg border border-[#FECACA] text-[#DC2626] hover:bg-[#FEF2F2] flex items-center justify-center cursor-pointer"
                            aria-label={`Delete category ${cat.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 6: FOOTER & GATEWAYS */}
              {activeTab === 'footer' && (
                <div className="bg-white rounded-2xl border border-[#DCE5E0] p-6 space-y-5">
                  <div>
                    <h2 className="text-[18px] font-bold text-[#1D2421]">
                      Footer Text &amp; Contact Information
                    </h2>
                    <p className="text-[13px] text-[#5C6662] mt-0.5">
                      Edit footer description, office address, helpline numbers, copyright, and payment badges.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-[12.5px] font-semibold text-[#1D2421] mb-1">
                        Footer Description
                      </label>
                      <textarea
                        rows={3}
                        value={draft.siteConfig.footerDescription}
                        onChange={(e) => updateSiteConfig('footerDescription', e.target.value)}
                        className="w-full p-3 rounded-lg border border-[#D4DFDA] text-[13px] focus:outline-none focus:border-[#006A4E]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[12.5px] font-semibold text-[#1D2421] mb-1">
                          Office / Secretariat Address
                        </label>
                        <input
                          type="text"
                          value={draft.siteConfig.footerAddress}
                          onChange={(e) => updateSiteConfig('footerAddress', e.target.value)}
                          className="w-full h-10 px-3.5 rounded-lg border border-[#D4DFDA] text-[13px]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12.5px] font-semibold text-[#1D2421] mb-1">
                          Helpline Line
                        </label>
                        <input
                          type="text"
                          value={draft.siteConfig.footerHelpline}
                          onChange={(e) => updateSiteConfig('footerHelpline', e.target.value)}
                          className="w-full h-10 px-3.5 rounded-lg border border-[#D4DFDA] text-[13px]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12.5px] font-semibold text-[#1D2421] mb-1">
                          Support Email
                        </label>
                        <input
                          type="text"
                          value={draft.siteConfig.footerEmail}
                          onChange={(e) => updateSiteConfig('footerEmail', e.target.value)}
                          className="w-full h-10 px-3.5 rounded-lg border border-[#D4DFDA] text-[13px]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12.5px] font-semibold text-[#1D2421] mb-1">
                          Bottom Copyright Text
                        </label>
                        <input
                          type="text"
                          value={draft.siteConfig.footerCopyright}
                          onChange={(e) => updateSiteConfig('footerCopyright', e.target.value)}
                          className="w-full h-10 px-3.5 rounded-lg border border-[#D4DFDA] text-[13px]"
                        />
                      </div>
                    </div>

                    {/* Authorized Gateways */}
                    <div className="pt-2 border-t border-[#EEF2F0]">
                      <label className="block text-[12.5px] font-semibold text-[#1D2421] mb-2">
                        Authorized Payment &amp; Logistics Gateways
                      </label>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {draft.siteConfig.footerGateways.map((gw, i) => (
                          <span
                            key={`${gw}-${i}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#F5F8F6] border border-[#D4DFDA] text-[12.5px] font-medium text-[#1D2421]"
                          >
                            <span>{gw}</span>
                            <button
                              type="button"
                              onClick={() =>
                                updateSiteConfig(
                                  'footerGateways',
                                  draft.siteConfig.footerGateways.filter((_, idx) => idx !== i)
                                )
                              }
                              className="text-[#767676] hover:text-[#F42A41] cursor-pointer"
                              aria-label={`Remove ${gw}`}
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </span>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newGateway}
                          onChange={(e) => setNewGateway(e.target.value)}
                          placeholder="Add gateway (e.g. Upay, SSLCommerz)"
                          className="flex-1 h-9 px-3 rounded-lg border border-[#D4DFDA] text-[13px]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!newGateway.trim()) return;
                            updateSiteConfig('footerGateways', [
                              ...draft.siteConfig.footerGateways,
                              newGateway.trim(),
                            ]);
                            setNewGateway('');
                          }}
                          className="h-9 px-4 rounded-lg bg-[#006A4E] text-white text-[12.5px] font-semibold cursor-pointer"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 7: REGISTERED USERS & ROLES */}
              {activeTab === 'users' && (
                <div className="bg-white rounded-2xl border border-[#DCE5E0] p-6 space-y-4">
                  <div>
                    <h2 className="text-[18px] font-bold text-[#1D2421]">
                      Registered Users &amp; Access Control
                    </h2>
                    <p className="text-[13px] text-[#5C6662] mt-0.5">
                      Manage registered accounts and grant or revoke administrator privileges.
                    </p>
                  </div>

                  {!authToken ? (
                    <p className="text-[13px] text-[#5C6662] bg-[#F8FAF9] p-4 rounded-xl border border-[#E3EAE6]">
                      Sign in with your username &amp; password Admin account to view and manage local user roles.
                    </p>
                  ) : loadingUsers ? (
                    <p className="text-[13px] text-[#5C6662]">Loading registered users...</p>
                  ) : usersList.length === 0 ? (
                    <p className="text-[13px] text-[#5C6662] bg-[#F8FAF9] p-4 rounded-xl border border-[#E3EAE6]">
                      No regular user accounts registered yet. Users who register via the Sign Up tab at the top of the site will appear here.
                    </p>
                  ) : (
                    <div className="overflow-x-auto border border-[#E3EAE6] rounded-xl">
                      <table className="w-full text-left text-[13px]">
                        <thead className="bg-[#F8FAF9] text-[#5C6662] border-b border-[#E3EAE6]">
                          <tr>
                            <th className="py-2.5 px-4 font-semibold">Username</th>
                            <th className="py-2.5 px-4 font-semibold">Display Name</th>
                            <th className="py-2.5 px-4 font-semibold">Role</th>
                            <th className="py-2.5 px-4 font-semibold text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EEF2F0]">
                          {usersList.map((u) => (
                            <tr key={u.id}>
                              <td className="py-2.5 px-4 font-medium text-[#1D2421]">{u.username}</td>
                              <td className="py-2.5 px-4 text-[#3B4440]">{u.displayName}</td>
                              <td className="py-2.5 px-4">
                                <span
                                  className={`font-semibold ${
                                    u.role === 'admin' ? 'text-[#006A4E]' : 'text-[#5C6662]'
                                  }`}
                                >
                                  {u.role === 'admin' ? 'Admin' : 'Regular User'}
                                </span>
                              </td>
                              <td className="py-2.5 px-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleToggleUserRole(u)}
                                  className="px-3 py-1 rounded-lg border border-[#D4DFDA] hover:border-[#006A4E] text-[12px] font-semibold cursor-pointer"
                                >
                                  {u.role === 'admin' ? 'Demote to User' : 'Make Admin'}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Product Add/Edit Modal */}
      {editingProduct && (
        <div
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
          onClick={() => setEditingProduct(null)}
        >
          <form
            onSubmit={handleSaveProductModal}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-[680px] w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-[#DCE5E0] space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#EEF2F0] pb-3">
              <h3 className="text-[17px] font-bold text-[#1D2421]">
                {isNewProduct ? 'Add New Product' : 'Edit Product'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="p-1 text-[#767676] hover:text-[#1D2421] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-[12px] font-semibold text-[#1D2421] mb-1">
                  Product Title
                </label>
                <input
                  type="text"
                  required
                  value={editingProduct.title}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, title: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#D4DFDA] text-[13px]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#1D2421] mb-1">
                  Category
                </label>
                <select
                  value={editingProduct.category}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, category: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#D4DFDA] text-[13px]"
                >
                  {draft.categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#1D2421] mb-1">
                  Supplier Name
                </label>
                <input
                  type="text"
                  required
                  value={editingProduct.supplierName}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, supplierName: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#D4DFDA] text-[13px]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#1D2421] mb-1">
                  Min Price (BDT)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={editingProduct.priceMinBDT}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      priceMinBDT: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#D4DFDA] text-[13px] tabular-nums"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#1D2421] mb-1">
                  Max Price (BDT, optional)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={editingProduct.priceMaxBDT ?? ''}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      priceMaxBDT: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#D4DFDA] text-[13px] tabular-nums"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#1D2421] mb-1">
                  MOQ Quantity
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={editingProduct.moq}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      moq: Math.max(1, Number(e.target.value) || 1),
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#D4DFDA] text-[13px] tabular-nums"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#1D2421] mb-1">
                  MOQ Unit
                </label>
                <input
                  type="text"
                  required
                  value={editingProduct.moqUnit}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, moqUnit: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#D4DFDA] text-[13px]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#1D2421] mb-1">
                  Origin District / Country
                </label>
                <input
                  type="text"
                  required
                  value={editingProduct.origin}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, origin: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#D4DFDA] text-[13px]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#1D2421] mb-1">
                  Highlight Text (optional)
                </label>
                <input
                  type="text"
                  value={editingProduct.highlightText || ''}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, highlightText: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#D4DFDA] text-[13px]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[12px] font-semibold text-[#1D2421] mb-1">
                  Product Image URL (or pick studio asset / upload)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editingProduct.imageUrl || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, imageUrl: e.target.value })
                    }
                    placeholder="Leave blank to use selected vector artwork below"
                    className="flex-1 h-10 px-3 rounded-lg border border-[#D4DFDA] text-[13px]"
                  />
                  <label className="h-10 px-3.5 rounded-lg border border-[#D4DFDA] hover:border-[#006A4E] text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5 text-[#006A4E]" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) =>
                        handleImageFileUpload(e.target.files?.[0], (dataUrl) =>
                          setEditingProduct({ ...editingProduct, imageUrl: dataUrl })
                        )
                      }
                    />
                  </label>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {STUDIO_PRESET_IMAGES.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() =>
                        setEditingProduct({ ...editingProduct, imageUrl: preset.url })
                      }
                      className="px-2 py-1 rounded bg-[#F5F8F6] hover:bg-[#ECF7F3] border border-[#DCE5E0] text-[11px] font-medium cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#1D2421] mb-1">
                  Fallback Artwork Template
                </label>
                <select
                  value={editingProduct.visualType}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      visualType: e.target.value as ProductVisualType,
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#D4DFDA] text-[13px]"
                >
                  {VISUAL_TYPES.map((vt) => (
                    <option key={vt} value={vt}>
                      {vt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#1D2421] mb-1">
                  Badges
                </label>
                <div className="flex flex-wrap gap-2 pt-1.5">
                  {BADGE_OPTIONS.map((b) => {
                    const active = editingProduct.badges?.includes(b) || false;
                    return (
                      <button
                        key={b}
                        type="button"
                        onClick={() => {
                          const current = editingProduct.badges || [];
                          const next = active
                            ? current.filter((x) => x !== b)
                            : [...current, b];
                          setEditingProduct({ ...editingProduct, badges: next });
                        }}
                        className={`px-2.5 py-1 rounded text-[11px] font-bold border cursor-pointer ${
                          active
                            ? 'bg-[#006A4E] text-white border-[#006A4E]'
                            : 'bg-white text-[#3B4440] border-[#D4DFDA]'
                        }`}
                      >
                        {b}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="sm:col-span-2 flex flex-wrap gap-4 pt-1">
                <label className="inline-flex items-center gap-2 text-[13px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.verified}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, verified: e.target.checked })
                    }
                    className="accent-[#006A4E]"
                  />
                  <ShieldCheck className="w-4 h-4 text-[#006A4E]" />
                  <span>Govt. Verified Supplier</span>
                </label>
                <label className="inline-flex items-center gap-2 text-[13px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct.isHotPick)}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, isHotPick: e.target.checked })
                    }
                    className="accent-[#006A4E]"
                  />
                  <span>Featured Hot Pick</span>
                </label>
                <label className="inline-flex items-center gap-2 text-[13px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct.isDropshipping)}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        isDropshipping: e.target.checked,
                      })
                    }
                    className="accent-[#006A4E]"
                  />
                  <span>GI &amp; Heritage Eligible</span>
                </label>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[12px] font-semibold text-[#1D2421] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editingProduct.description}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, description: e.target.value })
                  }
                  className="w-full p-3 rounded-lg border border-[#D4DFDA] text-[13px]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#EEF2F0]">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="h-9 px-4 rounded-lg border border-[#D4DFDA] text-[13px] font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 px-5 rounded-lg bg-[#006A4E] hover:bg-[#00543D] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{isNewProduct ? 'Add to Catalog' : 'Apply Changes'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
