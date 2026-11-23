import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { supabase } from '../config/supabase.js';

const router = Router();
router.use(authenticateToken);

// GET /api/addresses — List logged-in user's saved addresses
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', req.user.id)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json({ addresses: data || [] });
  } catch (err) {
    console.error('[Addresses] List error:', err.message);
    res.status(500).json({ error: 'Failed to load addresses' });
  }
});

// POST /api/addresses — Add new saved address
router.post('/', async (req, res) => {
  try {
    const {
      first_name,
      last_name = '',
      phone = '',
      address_line1,
      address_line2 = '',
      city,
      state,
      postal_code,
      country = 'India',
      is_default = false,
    } = req.body;

    if (!first_name || !address_line1 || !city || !state || !postal_code) {
      return res.status(400).json({ error: 'Name, address, city, state, and PIN code are required' });
    }

    if (is_default) {
      await supabase.from('addresses').update({ is_default: false }).eq('user_id', req.user.id);
    }

    const { data, error } = await supabase
      .from('addresses')
      .insert({
        user_id: req.user.id,
        first_name: first_name.trim(),
        last_name: last_name.trim(),
        phone: phone.trim(),
        address_line1: address_line1.trim(),
        address_line2: address_line2.trim(),
        city: city.trim(),
        state: state.trim(),
        postal_code: postal_code.trim(),
        country: country.trim(),
        is_default: !!is_default,
      })
      .select('*')
      .single();

    if (error) throw error;
    res.status(201).json({ address: data, message: 'Address saved' });
  } catch (err) {
    console.error('[Addresses] Create error:', err.message);
    res.status(500).json({ error: 'Failed to save address' });
  }
});

// PUT /api/addresses/:id — Update or set default address
router.put('/:id', async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      phone,
      address_line1,
      address_line2,
      city,
      state,
      postal_code,
      country,
      is_default,
    } = req.body;

    if (is_default) {
      await supabase.from('addresses').update({ is_default: false }).eq('user_id', req.user.id);
    }

    const updates = {};
    if (first_name !== undefined) updates.first_name = first_name.trim();
    if (last_name !== undefined) updates.last_name = last_name.trim();
    if (phone !== undefined) updates.phone = phone.trim();
    if (address_line1 !== undefined) updates.address_line1 = address_line1.trim();
    if (address_line2 !== undefined) updates.address_line2 = address_line2.trim();
    if (city !== undefined) updates.city = city.trim();
    if (state !== undefined) updates.state = state.trim();
    if (postal_code !== undefined) updates.postal_code = postal_code.trim();
    if (country !== undefined) updates.country = country.trim();
    if (is_default !== undefined) updates.is_default = !!is_default;

    const { data, error } = await supabase
      .from('addresses')
      .update(updates)
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select('*')
      .single();

    if (error) throw error;
    res.json({ address: data, message: 'Address updated' });
  } catch (err) {
    console.error('[Addresses] Update error:', err.message);
    res.status(500).json({ error: 'Failed to update address' });
  }
});

// DELETE /api/addresses/:id — Delete saved address
router.delete('/:id', async (req, res) => {
  try {
    const { error } = await supabase
      .from('addresses')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);

    if (error) throw error;
    res.json({ message: 'Address deleted' });
  } catch (err) {
    console.error('[Addresses] Delete error:', err.message);
    res.status(500).json({ error: 'Failed to delete address' });
  }
});

export default router;
