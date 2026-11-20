import { Router } from 'express';
import { supabase } from '../config/supabase.js';
import { cached } from '../utils/cache.js';

const router = Router();
const CAT_TTL = 5 * 60 * 1000; // 5 minutes

// GET /api/categories — All categories
router.get('/', async (req, res) => {
  try {
    const categories = await cached('categories:all', CAT_TTL, async () => {
      const { data, error } = await supabase
        .from('category_list_view')
        .select('*')
        .order('position', { ascending: true });

      if (error) throw error;
      return data || [];
    });

    res.set('Cache-Control', 'public, max-age=120, stale-while-revalidate=600');
    res.json({ categories });
  } catch (err) {
    console.error('[Categories] List error:', err.message);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// GET /api/categories/:slug — Single category with product count
router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    const category = await cached(`categories:slug:${slug}`, CAT_TTL, async () => {
      const { data, error } = await supabase
        .from('category_list_view')
        .select('id, name, slug, description, image, product_count')
        .eq('slug', slug)
        .single();

      if (error || !data) return null;
      return data;
    });

    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }

    res.set('Cache-Control', 'public, max-age=120, stale-while-revalidate=600');
    res.json({ category });
  } catch (err) {
    console.error('[Categories] Detail error:', err.message);
    res.status(500).json({ error: 'Failed to fetch category' });
  }
});

export default router;
