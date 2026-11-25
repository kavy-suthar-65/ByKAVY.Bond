import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { supabase } from '../config/supabase.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SITE_URL = (process.env.SITE_URL || 'https://kavystore.bond').replace(/\/+$/, '');
const OUTPUT_PATH = path.resolve(__dirname, '../../client/public/sitemap.xml');

const STATIC_ROUTES = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/shop', changefreq: 'daily', priority: '0.9' },
  { path: '/collections', changefreq: 'weekly', priority: '0.8' },
  { path: '/about', changefreq: 'monthly', priority: '0.6' },
  { path: '/contact', changefreq: 'monthly', priority: '0.6' },
  { path: '/faqs', changefreq: 'monthly', priority: '0.6' },
  { path: '/track-order', changefreq: 'monthly', priority: '0.5' },
  { path: '/shipping-policy', changefreq: 'monthly', priority: '0.4' },
  { path: '/refund-policy', changefreq: 'monthly', priority: '0.4' },
  { path: '/privacy-policy', changefreq: 'monthly', priority: '0.4' },
  { path: '/terms-and-conditions', changefreq: 'monthly', priority: '0.4' },
];

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatDate(dateInput) {
  const d = dateInput ? new Date(dateInput) : new Date();
  return Number.isNaN(d.getTime()) ? new Date().toISOString().slice(0, 10) : d.toISOString().slice(0, 10);
}

function buildUrlEntry({ loc, lastmod, changefreq, priority }) {
  const lines = [
    '  <url>',
    `    <loc>${escapeXml(loc)}</loc>`,
  ];
  if (lastmod) lines.push(`    <lastmod>${lastmod}</lastmod>`);
  if (changefreq) lines.push(`    <changefreq>${changefreq}</changefreq>`);
  if (priority) lines.push(`    <priority>${priority}</priority>`);
  lines.push('  </url>');
  return lines.join('\n');
}

async function generateSitemap() {
  const [{ data: categories, error: catErr }, { data: products, error: prodErr }] = await Promise.all([
    supabase.from('categories').select('slug').order('position', { ascending: true }),
    supabase.from('products').select('slug, updated_at, created_at').eq('is_active', true).order('id', { ascending: true }),
  ]);

  if (catErr) throw new Error(`Failed to fetch categories: ${catErr.message}`);
  if (prodErr) throw new Error(`Failed to fetch products: ${prodErr.message}`);

  const today = formatDate();
  const seenLocs = new Set();
  const entries = [];

  const addEntry = (entry) => {
    if (!entry.loc || seenLocs.has(entry.loc)) return;
    seenLocs.add(entry.loc);
    entries.push(buildUrlEntry(entry));
  };

  for (const route of STATIC_ROUTES) {
    addEntry({
      loc: `${SITE_URL}${route.path}`,
      lastmod: today,
      changefreq: route.changefreq,
      priority: route.priority,
    });
  }

  for (const cat of categories || []) {
    if (!cat.slug) continue;
    addEntry({
      loc: `${SITE_URL}/shop/${encodeURIComponent(cat.slug)}`,
      lastmod: today,
      changefreq: 'weekly',
      priority: '0.8',
    });
  }

  for (const prod of products || []) {
    if (!prod.slug) continue;
    addEntry({
      loc: `${SITE_URL}/product/${encodeURIComponent(prod.slug)}`,
      lastmod: formatDate(prod.updated_at || prod.created_at),
      changefreq: 'weekly',
      priority: '0.7',
    });
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, xml, 'utf8');

  console.log(`Generated ${OUTPUT_PATH} with ${entries.length} URLs (${(categories || []).length} categories, ${(products || []).length} products).`);
}

generateSitemap().catch((err) => {
  console.error('[generate_sitemap]', err.message);
  process.exit(1);
});
