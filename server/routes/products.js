import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { supabase } from '../config/supabase.js';
import { cached, invalidateCache } from '../utils/cache.js';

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
      gender,
      search,
      sort = 'newest',
      min_price,
      max_price,
      minPrice,
      maxPrice,
      availability,
      sale,
      size,
      color,
      rating,
      tag,
      featured,
      slugs,
    } = req.query;

    const effMinPrice = min_price || minPrice || '';
    const effMaxPrice = max_price || maxPrice || '';
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 12));
    const offset = (pageNum - 1) * limitNum;

    const cacheKey = `products:list:${JSON.stringify({
      pageNum, limitNum, category, collection, gender, search, sort,
      effMinPrice, effMaxPrice, availability, sale, size, color, rating, tag, featured, slugs,
    })}`;

    const payload = await cached(cacheKey, PRODUCTS_TTL, async () => {
      // Optional variant filter (size / color)
      let variantProductIds = null;
      if (size || color) {
        let vQuery = supabase.from('product_variants').select('product_id');
        if (size) {
          vQuery = vQuery.eq('type', 'size').ilike('value', size.trim());
        }
        if (color) {
          vQuery = vQuery.eq('type', 'color').ilike('value', `%${color.trim()}%`);
        }
        const { data: vRows } = await vQuery;
        variantProductIds = [...new Set((vRows || []).map((r) => r.product_id))];
        if (variantProductIds.length === 0 && !color) {
          return {
            products: [],
            pagination: { page: pageNum, limit: limitNum, total: 0, pages: 0 },
          };
        }
      }

      let query = supabase
        .from('product_list_view')
        .select('id, title, slug, description, price, compare_at_price, sku, stock, is_featured, tags, created_at, category_name, category_slug, collection_name, collection_slug, primary_image, secondary_image, avg_rating, review_count', { count: 'exact' })
        .eq('is_active', true);

      if (slugs) {
        const slugArr = String(slugs).split(',').map((s) => s.trim()).filter(Boolean);
        if (slugArr.length === 0) {
          return { products: [], pagination: { page: 1, limit: limitNum, total: 0, pages: 0 } };
        }
        query = query.in('slug', slugArr);
      }

      if (variantProductIds && variantProductIds.length > 0) {
        query = query.in('id', variantProductIds);
      } else if (color) {
        query = query.or(`tags.ilike.%${color.trim()}%,title.ilike.%${color.trim()}%`);
      }

      if (category) {
        query = query.eq('category_slug', category);
      }

      if (gender) {
        const g = gender.toLowerCase().trim();
        query = query.or(`category_slug.eq.${g},tags.ilike.%${g}%,title.ilike.%${g}%`);
      }

      if (collection) {
        query = query.eq('collection_slug', collection);
      }

      if (search) {
        const term = `%${search}%`;
        query = query.or(`title.ilike.${term},description.ilike.${term},tags.ilike.${term}`);
      }

      if (effMinPrice) {
        query = query.gte('price', parseFloat(effMinPrice));
      }

      if (effMaxPrice) {
        query = query.lte('price', parseFloat(effMaxPrice));
      }

      if (sale === 'true' || sale === '1') {
        query = query.not('compare_at_price', 'is', null);
      }

      if (rating) {
        query = query.gte('avg_rating', parseFloat(rating));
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
        case 'rating_desc':
          query = query.order('avg_rating', { ascending: false }).order('review_count', { ascending: false });
          break;
        case 'bestseller':
        case 'bestsellers':
          query = query.order('is_featured', { ascending: false }).order('created_at', { ascending: false });
          break;
        default:
          query = query.order('created_at', { ascending: false });
      }

      // If filtering by sale=true, filter compare_at_price > price accurately
      if (sale === 'true' || sale === '1') {
        const { data: allSaleCandidates, error } = await query;
        if (error) throw error;
        const discounted = (allSaleCandidates || []).filter(
          (p) => p.compare_at_price && Number(p.compare_at_price) > Number(p.price)
        );
        const total = discounted.length;
        return {
          products: discounted.slice(offset, offset + limitNum),
          pagination: {
            page: pageNum,
            limit: limitNum,
            total,
            pages: Math.ceil(total / limitNum),
          },
        };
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

// POST /api/products/:slug/reviews — Submit customer review
router.post('/:slug/reviews', async (req, res) => {
  try {
    const { slug } = req.params;
    const { rating, comment, user_name } = req.body;

    const numRating = parseInt(rating, 10);
    if (!numRating || numRating < 1 || numRating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5 stars' });
    }
    if (!comment || comment.trim().length < 5) {
      return res.status(400).json({ error: 'Please write at least 5 characters in your review' });
    }

    const { data: product, error: prodErr } = await supabase
      .from('products')
      .select('id')
      .eq('slug', slug)
      .single();

    if (prodErr || !product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    let userId = null;
    let reviewerName = (user_name || '').trim();
    const authHeader = req.headers['authorization'];
    const token = (authHeader && authHeader.split(' ')[1]) || req.cookies?.token;

    if (token && process.env.JWT_SECRET) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        userId = decoded.id;
        if (!reviewerName) {
          reviewerName = [decoded.first_name, decoded.last_name].filter(Boolean).join(' ') || 'Verified Customer';
        }
      } catch { /* ignore */ }
    }

    if (!reviewerName) {
      return res.status(400).json({ error: 'Please enter your name' });
    }

    const { data: review, error } = await supabase
      .from('reviews')
      .insert({
        product_id: product.id,
        user_id: userId,
        user_name: reviewerName,
        rating: numRating,
        comment: comment.trim(),
        is_approved: true,
      })
      .select('id, user_name, rating, comment, created_at')
      .single();

    if (error) throw error;

    invalidateCache('products:');
    invalidateCache('settings:reviews');

    res.status(201).json({
      message: 'Thank you! Your review has been published.',
      review,
    });
  } catch (err) {
    console.error('[Products] Submit review error:', err.message);
    res.status(500).json({ error: 'Failed to submit review' });
  }
});

export default router;
