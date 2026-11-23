import { Router } from 'express';
import { supabase } from '../config/supabase.js';
import { cached } from '../utils/cache.js';

const router = Router();
const TTL = 5 * 60 * 1000;

// GET /api/collections — All collections with active product counts
router.get('/', async (req, res) => {
  try {
    const collections = await cached('collections:all', TTL, async () => {
      const { data: cols, error } = await supabase
        .from('collections')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const enriched = await Promise.all(
        (cols || []).map(async (c) => {
          const { count } = await supabase
            .from('products')
            .select('*', { count: 'exact', head: true })
            .eq('collection_id', c.id)
            .eq('is_active', true);

          return { ...c, product_count: count || 0 };
        })
      );

      return enriched;
    });

    res.set('Cache-Control', 'public, max-age=120, stale-while-revalidate=600');
    res.json({ collections });
  } catch (err) {
    console.error('[Collections] List error:', err.message);
    res.status(500).json({ error: 'Failed to fetch collections' });
  }
});

export default router;
