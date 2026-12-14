import 'dotenv/config';
import express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const DATA_DIR = path.resolve(__dirname, 'data');
const AUTH_STORE_PATH = path.resolve(DATA_DIR, 'auth-store.json');
const CMS_STORE_PATH = path.resolve(DATA_DIR, 'cms-store.json');

interface StoredUser {
  id: string;
  username: string;
  displayName: string;
  email: string;
  role: 'user' | 'admin';
  passwordHash: string;
  salt: string;
  createdAt: string;
}

interface AuthStore {
  admin: {
    username: string;
    displayName: string;
    passwordHash: string;
    salt: string;
    claimedAt: string;
  } | null;
  users: StoredUser[];
}

interface SiteConfigData {
  siteTitle: string;
  brandName: string;
  brandAccent: string;
  logoUrl: string;
  faviconUrl: string;
  mastheadText: string;
  promoBannerText: string;
  promoBannerCta: string;
  heroSearchPlaceholder: string;
  primaryColor: string;
  accentColor: string;
  discoverTitle: string;
  discoverSubtitle: string;
  discoverCta: string;
  trustItems: { title: string; description: string }[];
  footerDescription: string;
  footerAddress: string;
  footerHelpline: string;
  footerEmail: string;
  footerCopyright: string;
  footerGateways: string[];
}

interface CmsStore {
  siteConfig: SiteConfigData;
  products: Record<string, unknown>[];
  categories: Record<string, unknown>[];
  frequentlySearched: Record<string, unknown>[];
  hotPickSlides: Record<string, unknown>[];
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const useSalt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, useSalt, 64).toString('hex');
  return { hash, salt: useSalt };
}

function verifyPassword(password: string, expectedHash: string, salt: string): boolean {
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expectedBuf = Buffer.from(expectedHash, 'hex');
    if (derived.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(derived, expectedBuf);
  } catch {
    return false;
  }
}

function safeStringCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    // Allow safe raster data URIs only (no svg+xml script risk)
    return /^data:image\/(png|jpeg|jpg|webp|gif|x-icon|vnd\.microsoft\.icon);base64,[A-Za-z0-9+/=]+$/.test(
      trimmed
    );
  }
}

function isValidHex(color: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(color);
}

function readAuthStore(): AuthStore {
  ensureDataDir();
  if (!fs.existsSync(AUTH_STORE_PATH)) {
    const initial: AuthStore = { admin: null, users: [] };
    fs.writeFileSync(AUTH_STORE_PATH, JSON.stringify(initial, null, 2));
    return initial;
  }
  try {
    return JSON.parse(fs.readFileSync(AUTH_STORE_PATH, 'utf8')) as AuthStore;
  } catch {
    return { admin: null, users: [] };
  }
}

function writeAuthStore(store: AuthStore): void {
  ensureDataDir();
  fs.writeFileSync(AUTH_STORE_PATH, JSON.stringify(store, null, 2));
}

function readCmsStore(): CmsStore | null {
  ensureDataDir();
  if (!fs.existsSync(CMS_STORE_PATH)) return null;
  try {
    return JSON.parse(fs.readFileSync(CMS_STORE_PATH, 'utf8')) as CmsStore;
  } catch {
    return null;
  }
}

function writeCmsStore(store: CmsStore): void {
  ensureDataDir();
  fs.writeFileSync(CMS_STORE_PATH, JSON.stringify(store, null, 2));
}

interface TokenPayload {
  uid: string;
  username: string;
  displayName: string;
  role: 'user' | 'admin';
  exp: number;
}

function signToken(payload: Omit<TokenPayload, 'exp'>): string {
  const fullPayload: TokenPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24, // 24 hours
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  try {
    const [encoded, sig] = token.split('.');
    if (!encoded || !sig) return null;
    const expectedSig = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(encoded)
      .digest('base64url');
    if (!safeStringCompare(sig, expectedSig)) return null;
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function extractBearerUser(req: express.Request): TokenPayload | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  return verifyToken(authHeader.slice(7).trim());
}

function requireAuth(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
): void {
  const user = extractBearerUser(req);
  if (!user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  (req as express.Request & { authUser: TokenPayload }).authUser = user;
  next();
}

function requireAdmin(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
): void {
  const user = extractBearerUser(req);
  if (!user) {
    res.status(401).json({ error: 'Admin sign-in required.' });
    return;
  }
  if (user.role !== 'admin') {
    res.status(403).json({ error: 'Admin privileges required.' });
    return;
  }
  (req as express.Request & { authUser: TokenPayload }).authUser = user;
  next();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Auth Status (never reveals passwords or hashes)
  app.get('/api/auth/status', (_req, res) => {
    const store = readAuthStore();
    const envAdminPassword = (process.env.ADMIN_PASSWORD || '').trim();
    const envAdminUsername = (process.env.ADMIN_USERNAME || 'admin').trim();
    const adminConfigured = Boolean(envAdminPassword) || Boolean(store.admin);
    res.json({
      adminConfigured,
      envConfigured: Boolean(envAdminPassword),
      adminUsernameHint: envAdminPassword
        ? envAdminUsername
        : store.admin?.username || null,
    });
  });

  // One-time Admin Claim when ADMIN_PASSWORD env var is not set
  app.post('/api/auth/admin-bootstrap', (req, res) => {
    const envAdminPassword = (process.env.ADMIN_PASSWORD || '').trim();
    if (envAdminPassword) {
      res.status(409).json({
        error: 'Admin credentials are already configured via environment secrets.',
      });
      return;
    }

    const store = readAuthStore();
    if (store.admin) {
      res.status(409).json({
        error: 'Admin account has already been claimed. Please sign in normally.',
      });
      return;
    }

    const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const displayName =
      typeof req.body?.displayName === 'string' && req.body.displayName.trim()
        ? req.body.displayName.trim().slice(0, 60)
        : 'Portal Administrator';

    if (!/^[a-zA-Z0-9_.-]{3,32}$/.test(username)) {
      res.status(400).json({
        error: 'Admin username must be 3–32 characters (letters, numbers, _, ., -).',
      });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
      return;
    }

    const { hash, salt } = hashPassword(password);
    store.admin = {
      username,
      displayName,
      passwordHash: hash,
      salt,
      claimedAt: new Date().toISOString(),
    };
    writeAuthStore(store);

    const userObj = {
      uid: 'admin-local',
      username,
      displayName,
      role: 'admin' as const,
    };
    const token = signToken(userObj);
    res.status(201).json({ token, user: userObj });
  });

  // Regular User Signup
  app.post('/api/auth/register', (req, res) => {
    const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const displayName =
      typeof req.body?.displayName === 'string' && req.body.displayName.trim()
        ? req.body.displayName.trim().slice(0, 80)
        : username;
    const email =
      typeof req.body?.email === 'string' ? req.body.email.trim().slice(0, 120) : '';

    if (!/^[a-zA-Z0-9_.-]{3,32}$/.test(username)) {
      res.status(400).json({
        error: 'Username must be 3–32 characters (letters, numbers, _, ., -).',
      });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be 6–128 characters.' });
      return;
    }

    const store = readAuthStore();
    const envAdminUsername = (process.env.ADMIN_USERNAME || 'admin').trim();

    if (
      username.toLowerCase() === envAdminUsername.toLowerCase() ||
      (store.admin && username.toLowerCase() === store.admin.username.toLowerCase()) ||
      store.users.some((u) => u.username.toLowerCase() === username.toLowerCase())
    ) {
      res.status(409).json({ error: 'That username is already taken.' });
      return;
    }

    const { hash, salt } = hashPassword(password);
    const newUser: StoredUser = {
      id: `usr-${crypto.randomUUID()}`,
      username,
      displayName,
      email,
      role: 'user', // Strictly forced server-side
      passwordHash: hash,
      salt,
      createdAt: new Date().toISOString(),
    };
    store.users.push(newUser);
    writeAuthStore(store);

    const userObj = {
      uid: newUser.id,
      username: newUser.username,
      displayName: newUser.displayName,
      role: 'user' as const,
    };
    const token = signToken(userObj);
    res.status(201).json({ token, user: userObj });
  });

  // Unified Login (works for both Admin username/password AND Regular users)
  app.post('/api/auth/login', (req, res) => {
    const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!username || !password) {
      res.status(400).json({ error: 'Username and password are required.' });
      return;
    }

    const envAdminPassword = (process.env.ADMIN_PASSWORD || '').trim();
    const envAdminUsername = (process.env.ADMIN_USERNAME || 'admin').trim();
    const store = readAuthStore();

    // 1. Check configured env Admin credentials first (overrides claimed fallback)
    if (envAdminPassword && safeStringCompare(username, envAdminUsername)) {
      if (safeStringCompare(password, envAdminPassword)) {
        const adminUser = {
          uid: 'admin-env',
          username: envAdminUsername,
          displayName: 'Portal Administrator',
          role: 'admin' as const,
        };
        res.json({ token: signToken(adminUser), user: adminUser });
        return;
      }
      res.status(401).json({ error: 'Invalid username or password.' });
      return;
    }

    // 2. Check claimed local Admin account (if env var wasn't set)
    if (!envAdminPassword && store.admin && safeStringCompare(username, store.admin.username)) {
      if (verifyPassword(password, store.admin.passwordHash, store.admin.salt)) {
        const adminUser = {
          uid: 'admin-local',
          username: store.admin.username,
          displayName: store.admin.displayName,
          role: 'admin' as const,
        };
        res.json({ token: signToken(adminUser), user: adminUser });
        return;
      }
      res.status(401).json({ error: 'Invalid username or password.' });
      return;
    }

    // 3. Check registered users
    const foundUser = store.users.find(
      (u) => u.username.toLowerCase() === username.toLowerCase()
    );
    if (!foundUser || !verifyPassword(password, foundUser.passwordHash, foundUser.salt)) {
      res.status(401).json({ error: 'Invalid username or password.' });
      return;
    }

    const userObj = {
      uid: foundUser.id,
      username: foundUser.username,
      displayName: foundUser.displayName,
      role: foundUser.role,
    };
    res.json({ token: signToken(userObj), user: userObj });
  });

  app.get('/api/auth/me', requireAuth, (req, res) => {
    const user = (req as express.Request & { authUser: TokenPayload }).authUser;
    res.json({ user });
  });

  // CMS Read Endpoint (Public)
  app.get('/api/cms', (_req, res) => {
    const store = readCmsStore();
    res.json({ cms: store });
  });

  // CMS Full Save / Seed by Admin
  app.put('/api/cms', requireAdmin, (req, res) => {
    const incoming = req.body as Partial<CmsStore>;
    if (!incoming || !incoming.siteConfig || !Array.isArray(incoming.products)) {
      res.status(400).json({ error: 'Invalid CMS payload.' });
      return;
    }

    const sc = incoming.siteConfig;
    if (!isSafeImageUrl(sc.logoUrl || '') || !isSafeImageUrl(sc.faviconUrl || '')) {
      res.status(400).json({ error: 'Logo and favicon URLs must use http, https, /, or safe image data.' });
      return;
    }
    if (
      (sc.primaryColor && !isValidHex(sc.primaryColor)) ||
      (sc.accentColor && !isValidHex(sc.accentColor))
    ) {
      res.status(400).json({ error: 'Colors must be valid 6-digit hex codes.' });
      return;
    }

    const sanitizedProducts = incoming.products.slice(0, 200).map((p) => {
      const img = typeof p.imageUrl === 'string' ? p.imageUrl : '';
      return {
        ...p,
        imageUrl: isSafeImageUrl(img) ? img : '',
      };
    });

    const updated: CmsStore = {
      siteConfig: {
        siteTitle: String(sc.siteTitle || 'ekHaat.gov.bd').slice(0, 140),
        brandName: String(sc.brandName || 'ekHaat').slice(0, 60),
        brandAccent: String(sc.brandAccent || '.gov.bd').slice(0, 40),
        logoUrl: String(sc.logoUrl || '').slice(0, 400000),
        faviconUrl: String(sc.faviconUrl || '').slice(0, 400000),
        mastheadText: String(sc.mastheadText || '').slice(0, 240),
        promoBannerText: String(sc.promoBannerText || '').slice(0, 240),
        promoBannerCta: String(sc.promoBannerCta || 'Explore now').slice(0, 60),
        heroSearchPlaceholder: String(sc.heroSearchPlaceholder || '').slice(0, 160),
        primaryColor: isValidHex(sc.primaryColor) ? sc.primaryColor : '#006A4E',
        accentColor: isValidHex(sc.accentColor) ? sc.accentColor : '#F42A41',
        discoverTitle: String(sc.discoverTitle || 'Discover SME Producers').slice(0, 80),
        discoverSubtitle: String(sc.discoverSubtitle || '').slice(0, 160),
        discoverCta: String(sc.discoverCta || 'Explore').slice(0, 40),
        trustItems: Array.isArray(sc.trustItems) ? sc.trustItems.slice(0, 3) : [],
        footerDescription: String(sc.footerDescription || '').slice(0, 500),
        footerAddress: String(sc.footerAddress || '').slice(0, 240),
        footerHelpline: String(sc.footerHelpline || '').slice(0, 120),
        footerEmail: String(sc.footerEmail || '').slice(0, 120),
        footerCopyright: String(sc.footerCopyright || '').slice(0, 240),
        footerGateways: Array.isArray(sc.footerGateways)
          ? sc.footerGateways.map((g) => String(g).slice(0, 40)).slice(0, 12)
          : [],
      },
      products: sanitizedProducts,
      categories: Array.isArray(incoming.categories) ? incoming.categories.slice(0, 40) : [],
      frequentlySearched: Array.isArray(incoming.frequentlySearched)
        ? incoming.frequentlySearched.slice(0, 6)
        : [],
      hotPickSlides: Array.isArray(incoming.hotPickSlides)
        ? incoming.hotPickSlides.slice(0, 10)
        : [],
    };

    writeCmsStore(updated);
    res.json({ cms: updated });
  });

  // Reset CMS back to factory defaults
  app.delete('/api/cms', requireAdmin, (_req, res) => {
    if (fs.existsSync(CMS_STORE_PATH)) {
      fs.unlinkSync(CMS_STORE_PATH);
    }
    res.json({ reset: true });
  });

  // Admin Users List & Role Management
  app.get('/api/admin/users', requireAdmin, (_req, res) => {
    const store = readAuthStore();
    const safeUsers = store.users.map((u) => ({
      id: u.id,
      username: u.username,
      displayName: u.displayName,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
    }));
    res.json({ users: safeUsers });
  });

  app.patch('/api/admin/users/:id/role', requireAdmin, (req, res) => {
    const targetId = req.params.id;
    const nextRole = req.body?.role === 'admin' ? 'admin' : 'user';
    const store = readAuthStore();
    const idx = store.users.findIndex((u) => u.id === targetId);
    if (idx === -1) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    store.users[idx].role = nextRole;
    writeAuthStore(store);
    res.json({
      user: {
        id: store.users[idx].id,
        username: store.users[idx].username,
        displayName: store.users[idx].displayName,
        role: store.users[idx].role,
      },
    });
  });

  // Dev Vite middleware or Production static files
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
