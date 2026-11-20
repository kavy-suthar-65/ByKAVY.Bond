import { Router } from 'express';
import { supabase } from '../config/supabase.js';
import { cached } from '../utils/cache.js';

const router = Router();
const PRODUCTS_TTL = 60 * 1000; // 1 minute

// GET /api/products — List products with filtering, sorting, pagination
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      collection,
      search,
      sort = 'newest',
      min_price,
      max_price,
      availability,
      tag,
      featured,
    } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    const cacheKey = `products:list:${JSON.stringify({ pageNum, limitNum, category, collection, search, sort, min_price, max_price, availability, tag, featured })}`;

    const payload = await cached(cacheKey, PRODUCTS_TTL, async () => {
      let query = supabase
        .from('product_list_view')
        .select('id, title, slug, description, price, compare_at_price, sku, stock, is_featured, tags, created_at, category_name, category_slug, collection_name, primary_image, secondary_image, avg_rating, review_count', { count: 'exact' })
        .eq('is_active', true);

      if (category) {
        query = query.eq('category_slug', category);
      }

      if (collection) {
        query = query.eq('collection_slug', collection);
      }

      if (search) {
        const term = `%${search}%`;
        query = query.or(`title.ilike.${term},description.ilike.${term},tags.ilike.${term}`);
      }

      if (min_price) {
        query = query.gte('price', parseFloat(min_price));
      }

      if (max_price) {
        query = query.lte('price', parseFloat(max_price));
      }

      if (availability === 'in_stock') {
        query = query.gt('stock', 0);
      } else if (availability === 'out_of_stock') {
        query = query.eq('stock', 0);
      }

      if (tag) {
        query = query.ilike('tags', `%${tag}%`);
      }

      if (featured === '1' || featured === 'true') {
        query = query.eq('is_featured', true);
      }

      // Handle hide_when_out_of_stock
      query = query.or('stock.gt.0,hide_when_out_of_stock.eq.false');

      // Sorting
      switch (sort) {
        case 'price_asc':
          query = query.order('price', { ascending: true });
          break;
        case 'price_desc':
          query = query.order('price', { ascending: false });
          break;
        case 'name_asc':
          query = query.order('title', { ascending: true });
          break;
        case 'name_desc':
          query = query.order('title', { ascending: false });
          break;
        case 'oldest':
          query = query.order('created_at', { ascending: true });
          break;
        case 'bestseller':
          query = query.order('is_featured', { ascending: false }).order('created_at', { ascending: false });
          break;
        default:
          query = query.order('created_at', { ascending: false });
      }

      query = query.range(offset, offset + limitNum - 1);

      const { data: products, count: total, error } = await query;
      if (error) throw error;

      return {
        products: products || [],
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: total || 0,
          pages: Math.ceil((total || 0) / limitNum),
        },
      };
    });

    res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=120');
    res.json(payload);
  } catch (err) {
    console.error('[Products] List error:', err.message);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// GET /api/products/home — Single combined endpoint for homepage sections + reviews
router.get('/home', async (req, res) => {
  try {
    const payload = await cached('products:home', PRODUCTS_TTL, async () => {
      const [featRes, newRes, bestRes, revRes] = await Promise.all([
        supabase
          .from('product_list_view')
          .select('id, title, slug, price, compare_at_price, stock, is_featured, tags, category_name, category_slug, primary_image, secondary_image, avg_rating, review_count')
          .eq('is_active', true)
          .eq('is_featured', true)
          .order('created_at', { ascending: false })
          .limit(8),
        supabase
          .from('product_list_view')
          .select('id, title, slug, price, compare_at_price, stock, tags, category_name, category_slug, primary_image, secondary_image, avg_rating, review_count')
          .eq('is_active', true)
          .order('created_at', { ascending: false })
          .limit(8),
        supabase
          .from('product_list_view')
          .select('id, title, slug, price, compare_at_price, stock, tags, category_name, category_slug, primary_image, secondary_image, avg_rating, review_count')
          .eq('is_active', true)
          .order('is_featured', { ascending: false })
          .order('review_count', { ascending: false })
          .order('created_at', { ascending: false })
          .limit(8),
        supabase
          .from('approved_reviews_view')
          .select('*')
          .order('rating', { ascending: false })
          .order('created_at', { ascending: false })
          .limit(6),
      ]);

      if (featRes.error) throw featRes.error;
      if (newRes.error) throw newRes.error;
      if (bestRes.error) throw bestRes.error;

      return {
        featured: featRes.data || [],
        newArrivals: newRes.data || [],
        bestSellers: bestRes.data || [],
        reviews: revRes.data || [],
      };
    });

    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.json(payload);
  } catch (err) {
    console.error('[Products] Home bundle error:', err.message);
    res.status(500).json({ error: 'Failed to fetch homepage data' });
  }
});

// GET /api/products/featured — Featured products for homepage
router.get('/featured', async (req, res) => {
  try {
    const limitNum = parseInt(req.query.limit || 8);
    const products = await cached(`products:featured:${limitNum}`, PRODUCTS_TTL, async () => {
      const { data, error } = await supabase
        .from('product_list_view')
        .select('id, title, slug, price, compare_at_price, stock, is_featured, tags, category_name, category_slug, primary_image, secondary_image, avg_rating, review_count')
        .eq('is_active', true)
        .eq('is_featured', true)
        .order('created_at', { ascending: false })
        .limit(limitNum);

      if (error) throw error;
      return data || [];
    });

    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.json({ products });
  } catch (err) {
    console.error('[Products] Featured error:', err.message);
    res.status(500).json({ error: 'Failed to fetch featured products' });
  }
});

// GET /api/products/new-arrivals — Latest products
router.get('/new-arrivals', async (req, res) => {
  try {
    const limitNum = parseInt(req.query.limit || 8);
    const products = await cached(`products:new:${limitNum}`, PRODUCTS_TTL, async () => {
      const { data, error } = await supabase
        .from('product_list_view')
        .select('id, title, slug, price, compare_at_price, stock, tags, category_name, category_slug, primary_image, secondary_image, avg_rating, review_count')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(limitNum);

      if (error) throw error;
      return data || [];
    });

    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.json({ products });
  } catch (err) {
    console.error('[Products] New arrivals error:', err.message);
    res.status(500).json({ error: 'Failed to fetch new arrivals' });
  }
});

// GET /api/products/best-sellers — Best sellers (highest reviewed + featured)
router.get('/best-sellers', async (req, res) => {
  try {
    const limitNum = parseInt(req.query.limit || 8);
    const products = await cached(`products:best:${limitNum}`, PRODUCTS_TTL, async () => {
      const { data, error } = await supabase
        .from('product_list_view')
        .select('id, title, slug, price, compare_at_price, stock, tags, category_name, category_slug, primary_image, secondary_image, avg_rating, review_count')
        .eq('is_active', true)
        .order('is_featured', { ascending: false })
        .order('review_count', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(limitNum);

      if (error) throw error;
      return data || [];
    });

    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.json({ products });
  } catch (err) {
    console.error('[Products] Best sellers error:', err.message);
    res.status(500).json({ error: 'Failed to fetch best sellers' });
  }
});

// GET /api/products/:slug — Single product with full detail
router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;

    const payload = await cached(`products:detail:${slug}`, PRODUCTS_TTL, async () => {
      const { data: product, error: productError } = await supabase
        .from('product_list_view')
        .select('*')
        .eq('slug', slug)
        .eq('is_active', true)
        .single();

      if (productError || !product) {
        return null;
      }

      // Run images, variants, reviews, and related queries in parallel
      const [imagesRes, variantsRes, reviewsRes, relatedRes] = await Promise.all([
        supabase
          .from('product_images')
          .select('id, url, alt_text, position, is_primary')
          .eq('product_id', product.id)
          .order('position', { ascending: true }),
        supabase
          .from('product_variants')
          .select('id, name, type, value, price_modifier, stock, sku')
          .eq('product_id', product.id)
          .order('type', { ascending: true })
          .order('name', { ascending: true }),
        supabase
          .from('reviews')
          .select('id, user_name, rating, comment, created_at')
          .eq('product_id', product.id)
          .eq('is_approved', true)
          .order('created_at', { ascending: false })
          .limit(10),
        supabase
          .from('product_list_view')
          .select('id, title, slug, price, compare_at_price, stock, primary_image, secondary_image, avg_rating, review_count')
          .eq('category_id', product.category_id)
          .neq('id', product.id)
          .eq('is_active', true)
          .limit(4),
      ]);

      return {
        product: {
          ...product,
          images: imagesRes.data || [],
          variants: variantsRes.data || [],
          reviews: reviewsRes.data || [],
        },
        related: relatedRes.data || [],
      };
    });

    if (!payload) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.json(payload);
  } catch (err) {
    console.error('[Products] Detail error:', err.message);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

export default router;
