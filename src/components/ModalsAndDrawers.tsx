import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShieldCheck,
  CheckCircle2,
  Upload,
  Camera,
  FileText,
  Send,
  ShoppingCart,
  Lock,
  UserPlus,
  KeyRound,
} from 'lucide-react';
import { AuthUser, CartItem, CurrencyConfig, Product } from '../types/marketplace';
import { formatProductPrice, formatSinglePrice } from '../data/catalogData';
import { ProductArtwork } from './ProductArtwork';

/* 1. Product Detail & Bulk Order Modal */
interface ProductModalProps {
  product: Product | null;
  currency: CurrencyConfig;
  onClose: () => void;
  onAddToCart: (product: Product, qty: number) => void;
  onContactSupplier: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductModalProps> = ({
  product,
  currency,
  onClose,
  onAddToCart,
  onContactSupplier,
}) => {
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (product) setQty(product.moq);
  }, [product]);

  if (!product) return null;

  const subtotalBDT = product.priceMinBDT * qty;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-[780px] w-full overflow-hidden shadow-2xl border border-[#E3EAE6] grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#F5F8F6] p-6 flex items-center justify-center">
          <div className="aspect-square w-full max-w-[300px] rounded-xl overflow-hidden bg-white shadow-sm">
            <ProductArtwork product={product} />
          </div>
        </div>

        <div className="p-6 flex flex-col">
          <div className="flex items-start justify-between gap-3">
            <span className="text-[11.5px] font-semibold text-[#006A4E]">
              {product.category}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-1 text-[#767676] hover:text-[#1D2421] rounded-full hover:bg-[#F4F6F5] cursor-pointer"
              aria-label="Close product details"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <h2 className="text-[17px] font-bold text-[#1D2421] leading-snug mt-1">
            {product.title}
          </h2>

          <p className="text-[12px] text-[#5C6662] mt-1.5 flex items-center gap-1.5 flex-wrap">
            {product.verified && (
              <span className="font-extrabold text-[#006A4E]">Govt. Verified</span>
            )}
            <span>{product.supplierName}</span>
            <span>· {product.years} yrs · {product.origin}</span>
          </p>

          <div className="mt-4 py-3 border-y border-[#EEF2F0]">
            <p className="text-[22px] font-extrabold text-[#1D2421] tabular-nums">
              {formatProductPrice(product, currency)}
            </p>
            <p className="text-[12px] text-[#5C6662] mt-0.5 tabular-nums">
              Minimum Order Quantity: {product.moq} {product.moqUnit}
            </p>
          </div>

          <p className="text-[13px] text-[#3B4440] leading-relaxed mt-3">
            {product.description}
          </p>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-[13px] font-semibold text-[#1D2421]">
              Order Quantity ({product.moqUnit})
            </span>
            <div className="inline-flex items-center border border-[#D4DFDA] rounded-full overflow-hidden">
              <button
                type="button"
                onClick={() =>
                  setQty((prev) =>
                    Math.max(product.moq, prev - Math.max(1, Math.floor(product.moq / 5)))
                  )
                }
                className="w-8 h-8 flex items-center justify-center hover:bg-[#ECF7F3] cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <input
                type="number"
                min={product.moq}
                value={qty}
                onChange={(e) =>
                  setQty(Math.max(product.moq, Number(e.target.value) || product.moq))
                }
                className="w-16 text-center text-[13px] font-bold tabular-nums focus:outline-none"
              />
              <button
                type="button"
                onClick={() =>
                  setQty((prev) => prev + Math.max(1, Math.floor(product.moq / 5)))
                }
                className="w-8 h-8 flex items-center justify-center hover:bg-[#ECF7F3] cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between text-[13px] bg-[#F5F8F6] rounded-lg px-3 py-2">
            <span className="text-[#5C6662]">Estimated subtotal</span>
            <span className="font-extrabold text-[#1D2421] tabular-nums">
              {formatSinglePrice(subtotalBDT, currency)}
            </span>
          </div>

          <div className="mt-auto pt-5 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onAddToCart(product, qty);
                onClose();
              }}
              className="flex-1 h-[40px] rounded-full bg-[#006A4E] hover:bg-[#00543D] text-white text-[13.5px] font-semibold transition-colors cursor-pointer"
            >
              Add to Order Cart
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onContactSupplier(product);
              }}
              className="h-[40px] px-4 rounded-full border border-[#006A4E] text-[#006A4E] hover:bg-[#ECF7F3] text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Contact SME
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 2. Wholesale Cart Drawer */
interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  currency: CurrencyConfig;
  onClose: () => void;
  onUpdateQty: (productId: string, qty: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  currency,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) => {
  const [orderPlacedId, setOrderPlacedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const totalBDT = items.reduce(
    (sum, item) => sum + item.product.priceMinBDT * item.quantity,
    0
  );

  const handleCheckout = () => {
    const newOrder = `BD-GOV-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderPlacedId(newOrder);
    onClearCart();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex justify-end" onClick={onClose}>
      <div
        className="w-full max-w-[420px] bg-white h-full shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#E3EAE6] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-[#006A4E]" />
            <h2 className="text-[16px] font-bold text-[#1D2421]">
              Procurement Cart ({items.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setOrderPlacedId(null);
              onClose();
            }}
            className="p-1.5 text-[#767676] hover:text-[#1D2421] rounded-full hover:bg-[#F4F6F5] cursor-pointer"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {orderPlacedId ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-[#006A4E] mx-auto" />
              <h3 className="text-[17px] font-bold text-[#1D2421]">
                Escrow Procurement Order Submitted
              </h3>
              <p className="text-[13px] text-[#5C6662]">
                Reference <strong className="text-[#1D2421]">{orderPlacedId}</strong> has been
                registered under Ministry of Commerce Central Escrow for BSCIC supplier dispatch.
              </p>
              <button
                type="button"
                onClick={() => {
                  setOrderPlacedId(null);
                  onClose();
                }}
                className="mt-2 h-[38px] px-6 rounded-full bg-[#006A4E] text-white text-[13px] font-semibold cursor-pointer"
              >
                Continue Sourcing
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <p className="text-[15px] font-semibold text-[#1D2421]">Your cart is empty</p>
              <p className="text-[13px] text-[#5C6662]">
                Select any Bangladeshi SME or GI product card to choose MOQ quantity.
              </p>
            </div>
          ) : (
            items.map(({ product, quantity }) => (
              <div key={product.id} className="flex gap-3 pb-4 border-b border-[#EEF2F0]">
                <div className="w-16 h-16 rounded-lg overflow-hidden bg-[#F5F8F6] shrink-0">
                  <ProductArtwork product={product} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-[#1D2421] line-clamp-2">
                    {product.title}
                  </p>
                  <p className="text-[13px] font-bold text-[#006A4E] mt-1 tabular-nums">
                    {formatSinglePrice(product.priceMinBDT * quantity, currency)}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <div className="inline-flex items-center border border-[#D4DFDA] rounded-full">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateQty(product.id, Math.max(product.moq, quantity - 1))
                        }
                        className="w-6 h-6 flex items-center justify-center text-[#3B4440] cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2 text-[12px] font-semibold tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, quantity + 1)}
                        className="w-6 h-6 flex items-center justify-center text-[#3B4440] cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(product.id)}
                      className="text-[#888888] hover:text-[#F42A41] p-1 cursor-pointer"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-5 border-t border-[#E3EAE6] bg-[#F8FAF9] space-y-3">
            <div className="flex items-center justify-between text-[14px]">
              <span className="text-[#5C6662]">Estimated Total</span>
              <span className="text-[18px] font-extrabold text-[#1D2421] tabular-nums">
                {formatSinglePrice(totalBDT, currency)}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11.5px] text-[#3B4440]">
              <ShieldCheck className="w-4 h-4 text-[#006A4E] shrink-0" />
              <span>Protected by Ministry of Commerce Central Escrow</span>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              className="w-full h-[42px] rounded-full bg-[#006A4E] hover:bg-[#00543D] text-white text-[14px] font-semibold transition-colors cursor-pointer"
            >
              Confirm Escrow Order
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* 3. RFQ / Helpdesk / Visual Search / Unified Login & Signup Modal */
export type ActiveModalType =
  | null
  | { type: 'rfq'; product?: Product }
  | { type: 'messenger'; product?: Product }
  | { type: 'lens'; mode: 'image' | 'file'; presetProduct?: Product }
  | { type: 'auth'; mode: 'signin' | 'register' };

interface UtilityModalProps {
  modal: ActiveModalType;
  adminConfigured: boolean;
  onClose: () => void;
  onApplyLensQuery: (query: string) => void;
  onNotify: (msg: string) => void;
  onLocalAuthSuccess: (user: AuthUser, token: string, openedFromAdminSetup?: boolean) => void;
  onGoogleAuthClick: () => Promise<void>;
}

export const UtilityModal: React.FC<UtilityModalProps> = ({
  modal,
  adminConfigured,
  onClose,
  onApplyLensQuery,
  onNotify,
  onLocalAuthSuccess,
  onGoogleAuthClick,
}) => {
  const [rfqProduct, setRfqProduct] = useState('');
  const [rfqQty, setRfqQty] = useState('500');
  const [chatMessage, setChatMessage] = useState('');

  // Unified Auth state
  const [authTab, setAuthTab] = useState<'login' | 'signup' | 'admin-setup'>('login');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  useEffect(() => {
    if (modal?.type === 'rfq' && modal.product) {
      setRfqProduct(modal.product.title);
    } else if (modal?.type === 'rfq') {
      setRfqProduct('');
    }
    if (modal?.type === 'messenger' && modal.product) {
      setChatMessage(
        `Assalamu Alaikum ${modal.product.supplierName}, I'd like a bulk quotation for ${modal.product.moq} ${modal.product.moqUnit} of "${modal.product.title}".`
      );
    }
    if (modal?.type === 'auth') {
      setAuthTab(modal.mode === 'register' ? 'signup' : 'login');
      setAuthError(null);
      setPassword('');
    }
  }, [modal]);

  if (!modal) return null;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Invalid username or password.');
        return;
      }
      onLocalAuthSuccess(
        {
          uid: data.user.uid,
          username: data.user.username,
          displayName: data.user.displayName,
          role: data.user.role,
          provider: 'local',
        },
        data.token
      );
      onClose();
    } catch {
      setAuthError('Network error while signing in.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, displayName, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Could not create account.');
        return;
      }
      onLocalAuthSuccess(
        {
          uid: data.user.uid,
          username: data.user.username,
          displayName: data.user.displayName,
          role: 'user',
          provider: 'local',
        },
        data.token
      );
      onClose();
    } catch {
      setAuthError('Network error while registering.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAdminBootstrapSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const res = await fetch('/api/auth/admin-bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username || 'admin',
          displayName: displayName || 'Portal Administrator',
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Admin setup failed.');
        return;
      }
      onLocalAuthSuccess(
        {
          uid: data.user.uid,
          username: data.user.username,
          displayName: data.user.displayName,
          role: 'admin',
          provider: 'local',
        },
        data.token,
        true
      );
      onClose();
    } catch {
      setAuthError('Network error during admin setup.');
    } finally {
      setAuthBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-[460px] w-full p-6 shadow-2xl border border-[#E3EAE6]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[17px] font-bold text-[#1D2421]">
            {modal.type === 'rfq' && 'Govt. Bulk Tender / RFQ'}
            {modal.type === 'messenger' && 'National Helpdesk (333) & SME Chat'}
            {modal.type === 'lens' &&
              (modal.mode === 'image'
                ? 'Visual Product Search'
                : 'Search with Tender / Specification File')}
            {modal.type === 'auth' &&
              (authTab === 'login'
                ? 'Log In (User & Admin)'
                : authTab === 'signup'
                ? 'Create User Account'
                : 'Claim Initial Admin Account')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#767676] hover:text-[#1D2421] rounded-full hover:bg-[#F4F6F5] cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {modal.type === 'rfq' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onNotify(
                'Tender RFQ published to BSCIC & DBID verified Bangladeshi manufacturers.'
              );
              onClose();
            }}
            className="space-y-3.5"
          >
            <div>
              <label className="block text-[12.5px] font-semibold text-[#3B4440] mb-1">
                Product Name or Specification
              </label>
              <input
                type="text"
                required
                value={rfqProduct}
                onChange={(e) => setRfqProduct(e.target.value)}
                placeholder="e.g. Dhakai Jamdani, Savar Leather Footwear, Jute Bags"
                className="w-full h-10 px-3.5 rounded-lg border border-[#D4DFDA] text-[13.5px] focus:outline-none focus:border-[#006A4E]"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-semibold text-[#3B4440] mb-1">
                Required Quantity (units)
              </label>
              <input
                type="number"
                required
                min={1}
                value={rfqQty}
                onChange={(e) => setRfqQty(e.target.value)}
                className="w-full h-10 px-3.5 rounded-lg border border-[#D4DFDA] text-[13.5px] tabular-nums focus:outline-none focus:border-[#006A4E]"
              />
            </div>
            <button
              type="submit"
              className="w-full h-10 rounded-full bg-[#006A4E] hover:bg-[#00543D] text-white text-[13.5px] font-semibold cursor-pointer"
            >
              Publish Bulk Tender / RFQ
            </button>
          </form>
        )}

        {modal.type === 'messenger' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onNotify('Message routed to verified Bangladeshi SME representative.');
              onClose();
            }}
            className="space-y-3.5"
          >
            <p className="text-[12.5px] text-[#5C6662]">
              Connect directly with BSCIC/BSTI-certified producers or dial 333 for citizen assistance.
            </p>
            <textarea
              rows={4}
              required
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              placeholder="Ask about GI certification, bulk delivery via Bangladesh Post, or export documentation..."
              className="w-full p-3 rounded-lg border border-[#D4DFDA] text-[13px] focus:outline-none focus:border-[#006A4E]"
            />
            <button
              type="submit"
              className="w-full h-10 rounded-full bg-[#006A4E] hover:bg-[#00543D] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Send Inquiry</span>
            </button>
          </form>
        )}

        {modal.type === 'lens' && (
          <div className="space-y-4">
            {modal.presetProduct && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F5F8F6] border border-[#E3EAE6]">
                <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0">
                  <ProductArtwork product={modal.presetProduct} />
                </div>
                <div className="min-w-0">
                  <p className="text-[12px] text-[#5C6662]">Finding local BD matches similar to:</p>
                  <p className="text-[13px] font-semibold text-[#1D2421] truncate">
                    {modal.presetProduct.title}
                  </p>
                </div>
              </div>
            )}

            <div className="border-2 border-dashed border-[#CBE0D6] rounded-xl p-6 text-center bg-[#F8FAF9]">
              {modal.mode === 'image' ? (
                <Camera className="w-8 h-8 text-[#006A4E] mx-auto mb-2" />
              ) : (
                <FileText className="w-8 h-8 text-[#006A4E] mx-auto mb-2" />
              )}
              <p className="text-[13.5px] font-semibold text-[#1D2421]">
                {modal.mode === 'image'
                  ? 'Upload a product photo to match local SMEs'
                  : 'Upload e-GP Tender PDF, BOM, or CSV list'}
              </p>
              <p className="text-[12px] text-[#5C6662] mt-1">
                Or select a popular Bangladeshi category:
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
                {['Jamdani', 'Jute', 'Savar', 'Laptop', 'RFID'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      onApplyLensQuery(preset);
                      onClose();
                    }}
                    className="px-3.5 py-1.5 rounded-full bg-white border border-[#D4DFDA] hover:border-[#006A4E] hover:text-[#006A4E] text-[12.5px] font-medium transition-colors cursor-pointer"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <label className="w-full h-10 rounded-full bg-[#006A4E] hover:bg-[#00543D] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>{modal.mode === 'image' ? 'Choose Photo' : 'Upload Tender Document'}</span>
              <input
                type="file"
                className="hidden"
                onChange={() => {
                  onApplyLensQuery(
                    modal.presetProduct ? modal.presetProduct.title.split(' ')[0] : 'Jamdani'
                  );
                  onNotify('Match complete — showing certified Bangladeshi producers.');
                  onClose();
                }}
              />
            </label>
          </div>
        )}

        {modal.type === 'auth' && (
          <div className="space-y-4">
            {/* Mode Switcher Tabs */}
            <div className="flex items-center gap-1 p-1 bg-[#F4F6F5] rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('login');
                  setAuthError(null);
                }}
                className={`flex-1 py-2 px-3 rounded-lg text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  authTab === 'login'
                    ? 'bg-white text-[#006A4E] shadow-sm'
                    : 'text-[#5C6662] hover:text-[#1D2421]'
                }`}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Log In</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('signup');
                  setAuthError(null);
                }}
                className={`flex-1 py-2 px-3 rounded-lg text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  authTab === 'signup'
                    ? 'bg-white text-[#006A4E] shadow-sm'
                    : 'text-[#5C6662] hover:text-[#1D2421]'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Sign Up</span>
              </button>
              {!adminConfigured && (
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('admin-setup');
                    setUsername('admin');
                    setAuthError(null);
                  }}
                  className={`flex-1 py-2 px-2.5 rounded-lg text-[12px] font-semibold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                    authTab === 'admin-setup'
                      ? 'bg-[#006A4E] text-white shadow-sm'
                      : 'text-[#006A4E] hover:bg-white/70'
                  }`}
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Admin Setup</span>
                </button>
              )}
            </div>

            {authError && (
              <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-[12.5px]">
                {authError}
              </div>
            )}

            {authTab === 'login' && (
              <>
                <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                  <p className="text-[12px] text-[#5C6662]">
                    Regular users and site administrators log in here with username and password.
                  </p>
                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#3B4440] mb-1">
                      Username
                    </label>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Enter username (or admin)"
                      className="w-full h-10 px-3.5 rounded-lg border border-[#D4DFDA] text-[13.5px] focus:outline-none focus:border-[#006A4E]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#3B4440] mb-1">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full h-10 px-3.5 rounded-lg border border-[#D4DFDA] text-[13.5px] focus:outline-none focus:border-[#006A4E]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={authBusy}
                    className="w-full h-10 rounded-full bg-[#006A4E] hover:bg-[#00543D] disabled:opacity-60 text-white text-[13.5px] font-semibold cursor-pointer"
                  >
                    {authBusy ? 'Signing in...' : 'Log In'}
                  </button>
                </form>

                {!adminConfigured && (
                  <p className="text-[12px] text-[#006A4E] bg-[#ECF7F3] px-3 py-2 rounded-lg border border-[#BCE2D2]">
                    First time here? Switch to the <strong>Admin Setup</strong> tab above to set your initial administrator username &amp; password.
                  </p>
                )}

                <div className="relative py-1">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-[#E3EAE6]" />
                  </div>
                  <div className="relative flex justify-center text-[11px] uppercase">
                    <span className="bg-white px-2 text-[#767676]">Or</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    await onGoogleAuthClick();
                    onClose();
                  }}
                  className="w-full h-10 rounded-full border border-[#D4DFDA] hover:border-[#006A4E] text-[#1D2421] text-[13px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Continue with Google (Firebase)</span>
                </button>
              </>
            )}

            {authTab === 'signup' && (
              <form onSubmit={handleSignupSubmit} className="space-y-3">
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#3B4440] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g. Tanvir Rahman"
                    className="w-full h-10 px-3.5 rounded-lg border border-[#D4DFDA] text-[13.5px] focus:outline-none focus:border-[#006A4E]"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#3B4440] mb-1">
                    Username
                  </label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="3–32 chars (letters, numbers, _)"
                    className="w-full h-10 px-3.5 rounded-lg border border-[#D4DFDA] text-[13.5px] focus:outline-none focus:border-[#006A4E]"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#3B4440] mb-1">
                    Email (optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com.bd"
                    className="w-full h-10 px-3.5 rounded-lg border border-[#D4DFDA] text-[13.5px] focus:outline-none focus:border-[#006A4E]"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#3B4440] mb-1">
                    Password (min 6 characters)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create password"
                    className="w-full h-10 px-3.5 rounded-lg border border-[#D4DFDA] text-[13.5px] focus:outline-none focus:border-[#006A4E]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full h-10 rounded-full bg-[#006A4E] hover:bg-[#00543D] disabled:opacity-60 text-white text-[13.5px] font-semibold cursor-pointer"
                >
                  {authBusy ? 'Creating account...' : 'Create User Account'}
                </button>
              </form>
            )}

            {authTab === 'admin-setup' && !adminConfigured && (
              <form onSubmit={handleAdminBootstrapSubmit} className="space-y-3">
                <p className="text-[12px] text-[#3B4440] bg-[#ECF7F3] p-3 rounded-lg border border-[#BCE2D2]">
                  Claim your initial Administrator credentials. This one-time setup locks automatically once saved.
                </p>
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#3B4440] mb-1">
                    Admin Username
                  </label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="admin"
                    className="w-full h-10 px-3.5 rounded-lg border border-[#D4DFDA] text-[13.5px] focus:outline-none focus:border-[#006A4E]"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#3B4440] mb-1">
                    Admin Password (min 6 characters)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Choose a strong admin password"
                    className="w-full h-10 px-3.5 rounded-lg border border-[#D4DFDA] text-[13.5px] focus:outline-none focus:border-[#006A4E]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full h-10 rounded-full bg-[#006A4E] hover:bg-[#00543D] disabled:opacity-60 text-white text-[13.5px] font-semibold cursor-pointer"
                >
                  {authBusy ? 'Saving Admin...' : 'Claim Admin & Open Panel'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
