import { useState, useEffect, useMemo, useRef } from 'react';
import { COUNTRIES, CURRENCIES } from './data/catalogData';
import { DEFAULT_CMS_STATE } from './data/defaultSiteConfig';
import { AuthUser, CartItem, CmsState, Product, SearchMode } from './types/marketplace';
import {
  auth,
  db,
  deleteDoc,
  doc,
  getDoc,
  googleProvider,
  handleFirestoreError,
  onAuthStateChanged,
  OperationType,
  serverTimestamp,
  setDoc,
  signInWithPopup,
  signOut,
} from './lib/firebase';
import { TopPromoBanner } from './components/TopPromoBanner';
import { Header } from './components/Header';
import { HeroSearchSection } from './components/HeroSearchSection';
import { TrustStrip } from './components/TrustStrip';
import { ShowcaseGrid } from './components/ShowcaseGrid';
import { ProductGrid } from './components/ProductGrid';
import { FloatingDock } from './components/FloatingDock';
import {
  ActiveModalType,
  CartDrawer,
  ProductDetailModal,
  UtilityModal,
} from './components/ModalsAndDrawers';
import { Footer } from './components/Footer';
import { AdminPanel } from './components/AdminPanel';

const ADMIN_EMAIL = 'xyzxyz012026@gmail.com';

function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  if (
    /^data:image\/(png|jpeg|jpg|webp|gif|x-icon|vnd\.microsoft\.icon);base64,[A-Za-z0-9+/=]+$/.test(
      trimmed
    )
  ) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export default function App() {
  const [cms, setCms] = useState<CmsState>(DEFAULT_CMS_STATE);
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchMode, setSearchMode] = useState<SearchMode>('products');
  const [searchQuery, setSearchQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState(COUNTRIES[0]);
  const [selectedCurrency, setSelectedCurrency] = useState(CURRENCIES[0]);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeNavFilter, setActiveNavFilter] = useState<'all' | 'verified' | 'dropshipping'>('all');

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activeModal, setActiveModal] = useState<ActiveModalType>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Authentication & Admin Panel state (token kept strictly in React memory)
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [adminConfigured, setAdminConfigured] = useState<boolean>(true);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);

  const productSectionRef = useRef<HTMLDivElement>(null);

  // Load persisted CMS state and auth status on mount
  useEffect(() => {
    fetch('/api/cms')
      .then((res) => (res.ok ? res.json() : null))
      .then(async (data) => {
        if (data?.cms?.siteConfig) {
          setCms({
            siteConfig: { ...DEFAULT_CMS_STATE.siteConfig, ...data.cms.siteConfig },
            products:
              Array.isArray(data.cms.products) && data.cms.products.length > 0
                ? data.cms.products
                : DEFAULT_CMS_STATE.products,
            categories:
              Array.isArray(data.cms.categories) && data.cms.categories.length > 0
                ? data.cms.categories
                : DEFAULT_CMS_STATE.categories,
            frequentlySearched:
              Array.isArray(data.cms.frequentlySearched) &&
              data.cms.frequentlySearched.length > 0
                ? data.cms.frequentlySearched
                : DEFAULT_CMS_STATE.frequentlySearched,
            hotPickSlides:
              Array.isArray(data.cms.hotPickSlides) && data.cms.hotPickSlides.length > 0
                ? data.cms.hotPickSlides
                : DEFAULT_CMS_STATE.hotPickSlides,
          });
          return;
        }
        // Fallback to Firestore public siteConfig if local Express store is empty
        try {
          const snap = await getDoc(doc(db, 'siteConfig', 'main'));
          if (snap.exists()) {
            const fsConfig = snap.data();
            setCms((prev) => ({
              ...prev,
              siteConfig: {
                ...prev.siteConfig,
                siteTitle: fsConfig.siteTitle || prev.siteConfig.siteTitle,
                brandName: fsConfig.brandName || prev.siteConfig.brandName,
                brandAccent: fsConfig.brandAccent ?? prev.siteConfig.brandAccent,
                logoUrl: fsConfig.logoUrl ?? prev.siteConfig.logoUrl,
                faviconUrl: fsConfig.faviconUrl ?? prev.siteConfig.faviconUrl,
                mastheadText: fsConfig.mastheadText ?? prev.siteConfig.mastheadText,
                promoBannerText: fsConfig.promoBannerText ?? prev.siteConfig.promoBannerText,
                promoBannerCta: fsConfig.promoBannerCta ?? prev.siteConfig.promoBannerCta,
                heroSearchPlaceholder:
                  fsConfig.heroSearchPlaceholder ?? prev.siteConfig.heroSearchPlaceholder,
                primaryColor: fsConfig.primaryColor || prev.siteConfig.primaryColor,
                accentColor: fsConfig.accentColor || prev.siteConfig.accentColor,
                footerDescription: fsConfig.footerDescription ?? prev.siteConfig.footerDescription,
                footerAddress: fsConfig.footerAddress ?? prev.siteConfig.footerAddress,
                footerHelpline: fsConfig.footerHelpline ?? prev.siteConfig.footerHelpline,
                footerEmail: fsConfig.footerEmail ?? prev.siteConfig.footerEmail,
                footerCopyright: fsConfig.footerCopyright || prev.siteConfig.footerCopyright,
              },
            }));
          }
        } catch {
          // Non-fatal fallback to defaults
        }
      })
      .catch(() => {
        // Fallback smoothly to DEFAULT_CMS_STATE
      });

    fetch('/api/auth/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (typeof data?.adminConfigured === 'boolean') {
          setAdminConfigured(data.adminConfigured);
        }
      })
      .catch(() => {});
  }, []);

  // Listen to Firebase Auth state (Google Sign-In)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        const isAdmin =
          fbUser.email === ADMIN_EMAIL && fbUser.emailVerified === true;
        setAuthUser({
          uid: fbUser.uid,
          username: fbUser.email || fbUser.displayName || 'google-user',
          displayName: fbUser.displayName || fbUser.email || 'Citizen Buyer',
          email: fbUser.email || undefined,
          role: isAdmin ? 'admin' : 'user',
          provider: 'firebase',
        });
      }
    });
    return unsubscribe;
  }, []);

  // Dynamically update document <title> and <link rel="icon"> whenever SiteConfig updates
  useEffect(() => {
    document.title = cms.siteConfig.siteTitle || DEFAULT_CMS_STATE.siteConfig.siteTitle;

    let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    if (cms.siteConfig.faviconUrl && isSafeImageUrl(cms.siteConfig.faviconUrl)) {
      link.href = cms.siteConfig.faviconUrl;
    } else {
      const safePrimary = /^#[0-9A-Fa-f]{6}$/.test(cms.siteConfig.primaryColor)
        ? cms.siteConfig.primaryColor
        : '#006A4E';
      const safeAccent = /^#[0-9A-Fa-f]{6}$/.test(cms.siteConfig.accentColor)
        ? cms.siteConfig.accentColor
        : '#F42A41';
      const svgIcon = encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><circle cx="18" cy="18" r="17" fill="${safePrimary}"/><circle cx="18" cy="18" r="8" fill="${safeAccent}"/></svg>`
      );
      link.href = `data:image/svg+xml,${svgIcon}`;
    }
  }, [
    cms.siteConfig.siteTitle,
    cms.siteConfig.faviconUrl,
    cms.siteConfig.primaryColor,
    cms.siteConfig.accentColor,
  ]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 190);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 3400);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const activeCategoryObj = useMemo(
    () => cms.categories.find((c) => c.id === activeCategory) || null,
    [cms.categories, activeCategory]
  );

  const filteredProducts = useMemo(() => {
    const q = submittedQuery.trim().toLowerCase();

    return cms.products.filter((p) => {
      if (activeNavFilter === 'verified' && !p.verified) return false;
      if (activeNavFilter === 'dropshipping' && !p.badges?.includes('GI-BD') && !p.isDropshipping)
        return false;
      if (searchMode === 'manufacturers' && !p.verified) return false;

      if (activeCategoryObj && activeCategoryObj.id !== 'for-you') {
        if (p.category !== activeCategoryObj.name) return false;
      }

      if (q) {
        if (q === 'hot picks') return Boolean(p.isHotPick);
        if (q === 'sale') return Boolean(p.badges?.includes('SALE'));

        const haystack =
          `${p.title} ${p.category} ${p.supplierName} ${p.origin} ${p.description} ${p.brandBadge || ''}`.toLowerCase();
        return haystack.includes(q);
      }

      return true;
    });
  }, [cms.products, submittedQuery, activeCategoryObj, activeNavFilter, searchMode]);

  const scrollToFeed = () => {
    productSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSearchSubmit = () => {
    setSubmittedQuery(searchQuery);
    if (searchQuery.trim()) {
      scrollToFeed();
    }
  };

  const handleSelectSearchTerm = (term: string) => {
    setSearchQuery(term);
    setSubmittedQuery(term);
    scrollToFeed();
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSubmittedQuery('');
    setActiveCategory(null);
    setActiveNavFilter('all');
    setSearchMode('products');
  };

  const handleAddToCart = (product: Product, qty: number) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + qty }
            : item
        );
      }
      return [...prev, { product, quantity: qty }];
    });
    setToastMsg(`Added ${qty} ${product.moqUnit} to your procurement cart.`);
  };

  const handleGoogleAuth = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const fbUser = result.user;
      const isAdmin = fbUser.email === ADMIN_EMAIL && fbUser.emailVerified === true;
      setAuthUser({
        uid: fbUser.uid,
        username: fbUser.email || 'google-user',
        displayName: fbUser.displayName || fbUser.email || 'Buyer',
        email: fbUser.email || undefined,
        role: isAdmin ? 'admin' : 'user',
        provider: 'firebase',
      });
      if (isAdmin) {
        setIsAdminPanelOpen(true);
        setToastMsg('Signed in as Firebase Admin. Admin Panel unlocked.');
      } else {
        setToastMsg(`Signed in as ${fbUser.displayName || fbUser.email}`);
      }
    } catch {
      setToastMsg('Google sign-in was cancelled or blocked by popup settings.');
    }
  };

  const handleLocalAuthSuccess = (
    user: AuthUser,
    token: string,
    openedFromAdminSetup?: boolean
  ) => {
    setAuthUser(user);
    setAuthToken(token);
    if (openedFromAdminSetup) {
      setAdminConfigured(true);
    }
    if (user.role === 'admin') {
      setIsAdminPanelOpen(true);
      setToastMsg(`Welcome ${user.displayName} — Admin Panel opened.`);
    } else {
      setToastMsg(`Signed in as ${user.displayName}.`);
    }
  };

  const handleSignOut = async () => {
    if (authUser?.provider === 'firebase') {
      await signOut(auth);
    }
    setAuthUser(null);
    setAuthToken(null);
    setIsAdminPanelOpen(false);
    setToastMsg('Signed out successfully.');
  };

  const handleSaveCms = async (nextCms: CmsState) => {
    // 1. Save to Express server when local Admin token exists
    if (authToken) {
      const res = await fetch('/api/cms', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(nextCms),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to persist site changes.');
      }
      setCms(data.cms);
    } else {
      setCms(nextCms);
    }

    // 2. Also persist SiteConfig in Firestore when signed in as Firebase Admin
    if (authUser?.provider === 'firebase' && authUser.role === 'admin') {
      const path = 'siteConfig/main';
      try {
        const safeLogoForFirestore =
          nextCms.siteConfig.logoUrl.length <= 2000 ? nextCms.siteConfig.logoUrl : '';
        const safeFaviconForFirestore =
          nextCms.siteConfig.faviconUrl.length <= 2000 ? nextCms.siteConfig.faviconUrl : '';
        await setDoc(doc(db, 'siteConfig', 'main'), {
          siteTitle: nextCms.siteConfig.siteTitle,
          brandName: nextCms.siteConfig.brandName,
          brandAccent: nextCms.siteConfig.brandAccent,
          logoUrl: safeLogoForFirestore,
          faviconUrl: safeFaviconForFirestore,
          mastheadText: nextCms.siteConfig.mastheadText,
          promoBannerText: nextCms.siteConfig.promoBannerText,
          promoBannerCta: nextCms.siteConfig.promoBannerCta,
          heroSearchPlaceholder: nextCms.siteConfig.heroSearchPlaceholder,
          primaryColor: nextCms.siteConfig.primaryColor,
          accentColor: nextCms.siteConfig.accentColor,
          footerDescription: nextCms.siteConfig.footerDescription,
          footerAddress: nextCms.siteConfig.footerAddress,
          footerHelpline: nextCms.siteConfig.footerHelpline,
          footerEmail: nextCms.siteConfig.footerEmail,
          footerCopyright: nextCms.siteConfig.footerCopyright,
          updatedAt: serverTimestamp(),
          updatedBy: authUser.uid,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    }
  };

  const handleResetCms = async () => {
    if (authToken) {
      await fetch('/api/cms', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
    }
    if (authUser?.provider === 'firebase' && authUser.role === 'admin') {
      try {
        await deleteDoc(doc(db, 'siteConfig', 'main'));
      } catch {
        // Non-fatal if doc doesn't exist
      }
    }
    setCms(DEFAULT_CMS_STATE);
  };

  const cartCount = cart.length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F5] text-[#1D2421]">
      {/* Dynamic Top Promo Banner */}
      <TopPromoBanner
        text={cms.siteConfig.promoBannerText}
        ctaLabel={cms.siteConfig.promoBannerCta}
        primaryColor={cms.siteConfig.primaryColor}
        onGetNow={() => {
          handleSelectSearchTerm('SALE');
        }}
      />

      {/* Dynamic Main / Sticky Header with Login, Signup & Admin Trigger */}
      <Header
        siteConfig={cms.siteConfig}
        authUser={authUser}
        onOpenAdminPanel={() => setIsAdminPanelOpen(true)}
        onSignOut={handleSignOut}
        isScrolled={isScrolled}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          if (!q.trim()) setSubmittedQuery('');
        }}
        onSearchSubmit={handleSearchSubmit}
        onOpenImageSearch={() => setActiveModal({ type: 'lens', mode: 'image' })}
        onOpenFileSearch={() => setActiveModal({ type: 'lens', mode: 'file' })}
        selectedCountry={selectedCountry}
        onSelectCountry={setSelectedCountry}
        selectedCurrency={selectedCurrency}
        onSelectCurrency={setSelectedCurrency}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAuth={(mode) => setActiveModal({ type: 'auth', mode })}
        categories={cms.categories}
        activeCategory={activeCategory}
        onSelectCategory={(catId) => {
          setActiveCategory(catId);
          if (catId) scrollToFeed();
        }}
        activeNavFilter={activeNavFilter}
        onSelectNavFilter={(filter) => {
          setActiveNavFilter(filter);
          if (filter !== 'all') scrollToFeed();
        }}
        onShowInfoToast={(msg) => setToastMsg(msg)}
        onResetHome={() => {
          handleClearFilters();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <main className="flex-1">
        {/* Hero Search Box & Tabs */}
        <HeroSearchSection
          searchMode={searchMode}
          onChangeMode={setSearchMode}
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            if (!q.trim()) setSubmittedQuery('');
          }}
          onSearchSubmit={handleSearchSubmit}
          onOpenImageSearch={() => setActiveModal({ type: 'lens', mode: 'image' })}
          onOpenFileSearch={() => setActiveModal({ type: 'lens', mode: 'file' })}
          placeholder={cms.siteConfig.heroSearchPlaceholder}
          primaryColor={cms.siteConfig.primaryColor}
        />

        {/* Dynamic Trust Value Proposition Strip */}
        <TrustStrip
          items={cms.siteConfig.trustItems}
          onSelectTrustItem={(type) => {
            if (type === 'verified') {
              setActiveNavFilter('verified');
              scrollToFeed();
            } else if (type === 'protection') {
              setToastMsg(
                'Ministry of Commerce Central Escrow: Funds held securely until BSTI & delivery verification.'
              );
            } else {
              setToastMsg(
                'Bangladesh Post Subsidy: Up to ৳2,000 shipping discount across all 64 districts.'
              );
            }
          }}
        />

        {/* Dynamic Categories Sidebar + Frequently Searched + Banner Showcase */}
        <ShowcaseGrid
          categories={cms.categories}
          activeCategory={activeCategory}
          onSelectCategory={(catId) => {
            setActiveCategory(catId);
            if (catId) scrollToFeed();
          }}
          frequentlySearched={cms.frequentlySearched}
          onSelectSearchTerm={handleSelectSearchTerm}
          hotPickSlides={cms.hotPickSlides}
          onExploreVerified={() => {
            setActiveNavFilter('verified');
            scrollToFeed();
          }}
          discoverTitle={cms.siteConfig.discoverTitle}
          discoverSubtitle={cms.siteConfig.discoverSubtitle}
          discoverCta={cms.siteConfig.discoverCta}
          primaryColor={cms.siteConfig.primaryColor}
        />

        {/* Dynamic 6-Column Product Feed */}
        <div ref={productSectionRef}>
          <ProductGrid
            products={filteredProducts}
            currency={selectedCurrency}
            searchQuery={submittedQuery}
            activeCategoryName={activeCategoryObj ? activeCategoryObj.name : null}
            activeNavFilter={activeNavFilter}
            onClearFilters={handleClearFilters}
            onSelectProduct={(prod) => setSelectedProduct(prod)}
            onFindSimilar={(prod) =>
              setActiveModal({ type: 'lens', mode: 'image', presetProduct: prod })
            }
          />
        </div>
      </main>

      {/* Dynamic Comprehensive Government Footer */}
      <Footer
        siteConfig={cms.siteConfig}
        onSelectFilter={(filter) => {
          setActiveNavFilter(filter);
          scrollToFeed();
        }}
        onSelectSearchTerm={handleSelectSearchTerm}
        onOpenRFQ={() => setActiveModal({ type: 'rfq' })}
        onOpenMessenger={() => setActiveModal({ type: 'messenger' })}
        onOpenAuth={(mode) => setActiveModal({ type: 'auth', mode })}
        onShowInfo={(msg) => setToastMsg(msg)}
      />

      {/* Floating Right Dock */}
      <FloatingDock
        isScrolled={isScrolled}
        onOpenMessenger={() => setActiveModal({ type: 'messenger' })}
        onOpenRFQ={() => setActiveModal({ type: 'rfq' })}
        onOpenLens={() => setActiveModal({ type: 'lens', mode: 'image' })}
        onBackToTop={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />

      {/* Full-Featured Admin Control Panel */}
      {authUser?.role === 'admin' && (
        <AdminPanel
          isOpen={isAdminPanelOpen}
          onClose={() => setIsAdminPanelOpen(false)}
          cms={cms}
          authUser={authUser}
          authToken={authToken}
          onSaveCms={handleSaveCms}
          onResetCms={handleResetCms}
          onNotify={(msg) => setToastMsg(msg)}
        />
      )}

      {/* Interactive Modals & Cart Drawer */}
      <ProductDetailModal
        product={selectedProduct}
        currency={selectedCurrency}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onContactSupplier={(prod) => setActiveModal({ type: 'messenger', product: prod })}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        currency={selectedCurrency}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={(id, qty) =>
          setCart((prev) =>
            prev.map((item) =>
              item.product.id === id ? { ...item, quantity: qty } : item
            )
          )
        }
        onRemoveItem={(id) =>
          setCart((prev) => prev.filter((item) => item.product.id !== id))
        }
        onClearCart={() => setCart([])}
      />

      <UtilityModal
        modal={activeModal}
        adminConfigured={adminConfigured}
        onClose={() => setActiveModal(null)}
        onApplyLensQuery={(q) => handleSelectSearchTerm(q)}
        onNotify={(msg) => setToastMsg(msg)}
        onLocalAuthSuccess={handleLocalAuthSuccess}
        onGoogleAuthClick={handleGoogleAuth}
      />

      {/* Lightweight Feedback Toast */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] bg-[#004D38] text-white text-[13px] font-medium px-5 py-2.5 rounded-full shadow-lg flex items-center gap-2 max-w-[90vw]"
        >
          <span className="truncate">{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
