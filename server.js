import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import { supabase } from './server/config/supabase.js';
import productRoutes from './server/routes/products.js';
import categoryRoutes from './server/routes/categories.js';
import collectionRoutes from './server/routes/collections.js';
import searchRoutes from './server/routes/search.js';
import settingsRoutes from './server/routes/settings.js';
import authRoutes from './server/routes/auth.js';
import orderRoutes from './server/routes/orders.js';
import paymentRoutes from './server/routes/payments.js';
import couponRoutes from './server/routes/coupons.js';
import addressRoutes from './server/routes/addresses.js';
import contactRoutes from './server/routes/contact.js';
import adminRoutes from './server/routes/admin.js';
import uploadRoutes from './server/routes/uploads.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
app.set('trust proxy', 1);

// ─── Security Middleware ─────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use(cors({
  origin: true,
  credentials: true,
}));
app.use(compression({
  level: 6,
  threshold: 512,
}));

// ─── Body Parsing ────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ─── Static Files — Storage with Caching ─────────────────────
app.use('/storage', express.static(path.join(__dirname, 'client', 'public', 'storage'), {
  maxAge: '30d',
  etag: true,
}));
app.use('/storage', express.static(path.join(__dirname, 'storage'), {
  maxAge: '30d',
  etag: true,
}));

// ─── Rate Limiters ──────────────────────────────────────────
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many attempts. Please wait a few minutes and try again.' },
});

const orderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many order requests. Please try again shortly.' },
});

// ─── API Routes ──────────────────────────────────────────────
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/collections', collectionRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/orders', orderLimiter, orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api/contact', authLimiter, contactRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/uploads', uploadRoutes);

// ─── SEO: robots.txt & sitemap.xml ───────────────────────────
app.get('/robots.txt', (req, res) => {
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /kavy-admin-x7\nDisallow: /api/\nSitemap: ${baseUrl}/sitemap.xml\n`
  );
});

app.get('/sitemap.xml', async (req, res) => {
  try {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const [{ data: products }, { data: categories }] = await Promise.all([
      supabase.from('products').select('slug, updated_at').eq('is_active', true),
      supabase.from('categories').select('slug'),
    ]);

    const staticPaths = ['/', '/shop', '/collections', '/track-order', '/contact', '/about', '/faqs', '/shipping-policy', '/refund-policy', '/privacy-policy', '/terms-and-conditions'];
    const urls = [
      ...staticPaths.map((p) => `<url><loc>${baseUrl}${p}</loc><changefreq>weekly</changefreq></url>`),
      ...(categories || []).map((c) => `<url><loc>${baseUrl}/shop/${c.slug}</loc><changefreq>weekly</changefreq></url>`),
      ...(products || []).map((p) => `<url><loc>${baseUrl}/product/${p.slug}</loc><lastmod>${new Date(p.updated_at || Date.now()).toISOString().slice(0, 10)}</lastmod></url>`),
    ];

    res.type('application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`
    );
  } catch {
    res.status(500).send('');
  }
});

// ─── Health Check ────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── Serve React App (Production) ────────────────────────────
if (process.env.NODE_ENV === 'production' && !process.env.VERCEL) {
  app.use('/assets', express.static(path.join(__dirname, 'dist', 'assets'), {
    maxAge: '1y',
    immutable: true,
  }));
  app.use(express.static(path.join(__dirname, 'dist'), {
    maxAge: '1h',
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-cache');
      }
    },
  }));
  app.get('*', (req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  });
}

// ─── Global Error Handler ────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('[ERROR]', err.message);
  if (process.env.NODE_ENV === 'development') {
    console.error(err.stack);
  }
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message,
  });
});

// ─── Start Server ────────────────────────────────────────────
if (!process.env.VERCEL) {
  app.listen(PORT, async () => {
    console.log(`\n  ✦ KAVY Shop Server`);
    console.log(`  → Running on http://localhost:${PORT}`);
    console.log(`  → Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`  → Database: Supabase (${process.env.SUPABASE_URL})\n`);
  });
}

export default app;
