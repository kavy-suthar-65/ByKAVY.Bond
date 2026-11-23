import { useState, useEffect } from 'react';
import { api } from '../../utils/api';
import { useToast } from '../../components/Toast/Toast';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [collections, setCollections] = useState([]);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [colName, setColName] = useState('');
  const [colDesc, setColDesc] = useState('');
  const toast = useToast();

  useEffect(() => { loadAll(); }, []);

  async function loadAll() {
    try {
      const [c1, c2] = await Promise.all([api.get('/admin/categories'), api.get('/admin/collections')]);
      setCategories(c1.categories || []);
      setCollections(c2.collections || []);
    } catch {
      toast.error('Failed to load categories & collections');
    }
  }

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    try {
      await api.post('/admin/categories', { name: catName, description: catDesc });
      toast.success('Category added');
      setCatName('');
      setCatDesc('');
      loadAll();
    } catch (err) {
      toast.error(err.message || 'Failed');
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await api.delete(`/admin/categories/${id}`);
      toast.success('Category deleted');
      loadAll();
    } catch {
      toast.error('Failed');
    }
  };

  const handleAddCollection = async (e) => {
    e.preventDefault();
    if (!colName.trim()) return;
    try {
      await api.post('/admin/collections', { name: colName, description: colDesc });
      toast.success('Collection added');
      setColName('');
      setColDesc('');
      loadAll();
    } catch (err) {
      toast.error(err.message || 'Failed');
    }
  };

  const handleDeleteCollection = async (id) => {
    if (!window.confirm('Delete this collection?')) return;
    try {
      await api.delete(`/admin/collections/${id}`);
      toast.success('Collection deleted');
      loadAll();
    } catch {
      toast.error('Failed');
    }
  };

  return (
    <div className="admin-page animate-fade-in">
      <div className="admin-page-topbar">
        <h1 className="admin-page-title">Categories &amp; Collections</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        {/* Categories */}
        <div className="admin-card" style={{ padding: '20px' }}>
          <h3 style={{ marginBottom: '12px' }}>Categories ({categories.length})</h3>
          <form onSubmit={handleAddCategory} style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
            <input type="text" className="input" placeholder="Category name (e.g. Hoodies)" value={catName} onChange={(e) => setCatName(e.target.value)} required />
            <input type="text" className="input" placeholder="Short description (optional)" value={catDesc} onChange={(e) => setCatDesc(e.target.value)} />
            <button type="submit" className="btn btn--primary btn--sm">+ Add Category</button>
          </form>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {categories.map((c) => (
              <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                <div>
                  <strong>{c.name}</strong> <small style={{ color: '#64748b' }}>/{c.slug} ({c.product_count || 0})</small>
                </div>
                <button type="button" className="btn btn--ghost btn--xs text-danger" onClick={() => handleDeleteCategory(c.id)}>Delete</button>
              </div>
            ))}
          </div>
        </div>

        {/* Collections */}
        <div className="admin-card" style={{ padding: '20px' }}>
          <h3 style={{ marginBottom: '12px' }}>Collections ({collections.length})</h3>
          <form onSubmit={handleAddCollection} style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
            <input type="text" className="input" placeholder="Collection name (e.g. Festive 2026)" value={colName} onChange={(e) => setColName(e.target.value)} required />
            <input type="text" className="input" placeholder="Short description (optional)" value={colDesc} onChange={(e) => setColDesc(e.target.value)} />
            <button type="submit" className="btn btn--primary btn--sm">+ Add Collection</button>
          </form>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {collections.map((c) => (
              <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                <div>
                  <strong>{c.name}</strong> <small style={{ color: '#64748b' }}>/{c.slug}</small>
                </div>
                <button type="button" className="btn btn--ghost btn--xs text-danger" onClick={() => handleDeleteCollection(c.id)}>Delete</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
