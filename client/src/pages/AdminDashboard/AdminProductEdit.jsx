import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api, getImageUrl } from '../../utils/api';
import { useToast } from '../../components/Toast/Toast';
import './AdminProductEdit.css';

export default function AdminProductEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const isNew = !id || id === 'new';

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState([]);
  const [collections, setCollections] = useState([]);

  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [comparePrice, setComparePrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [collectionId, setCollectionId] = useState('');
  const [sku, setSku] = useState('');
  const [stock, setStock] = useState('50');
  const [tags, setTags] = useState('');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [description, setDescription] = useState('');

  // Variants: [{ type: 'size'|'color', value: 'M', stock: 10, price_modifier: 0 }]
  const [variants, setVariants] = useState([]);

  // Images: array of { type: 'url', value: string, preview: string }
  const [images, setImages] = useState([]);
  const [imageInput, setImageInput] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadTaxonomy();
    if (!isNew) loadProduct();
  }, [id]);

  async function loadTaxonomy() {
    try {
      const [catRes, colRes] = await Promise.all([
        api.get('/categories'),
        api.get('/collections').catch(() => ({ collections: [] })),
      ]);
      setCategories(catRes.categories || []);
      setCollections(colRes.collections || []);
    } catch (err) {
      console.error('Failed to load categories/collections:', err);
    }
  }

  async function loadProduct() {
    setLoading(true);
    try {
      const res = await api.get(`/admin/products/${id}`);
      const p = res.product || res;
      setTitle(p.title || '');
      setPrice(p.price?.toString() || '');
      setComparePrice(p.compare_at_price?.toString() || '');
      setCategoryId(p.category_id?.toString() || '');
      setCollectionId(p.collection_id?.toString() || '');
      setSku(p.sku || '');
      setStock(p.stock?.toString() || '50');
      setTags(p.tags || '');
      setMetaTitle(p.meta_title || '');
      setMetaDescription(p.meta_description || '');
      setIsFeatured(!!p.is_featured);
      setIsActive(p.is_active !== false);
      setDescription(p.description || '');
      setVariants(Array.isArray(p.variants) ? p.variants : []);

      const existingImages = [];
      if (p.primary_image) {
        existingImages.push({ type: 'url', value: p.primary_image, preview: p.primary_image });
      }
      if (p.images && Array.isArray(p.images)) {
        p.images.forEach((img) => {
          if (img && img !== p.primary_image) {
            existingImages.push({ type: 'url', value: img, preview: img });
          }
        });
      }
      setImages(existingImages);
    } catch {
      toast.error('Failed to load product');
      navigate('/kavy-admin-x7/products');
    } finally {
      setLoading(false);
    }
  }

  const handleAddUrlImage = () => {
    const url = imageInput.trim();
    if (!url) return;
    if (!url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('/')) {
      toast.error('Please enter a valid URL or /storage/ path');
      return;
    }
    setImages((prev) => [...prev, { type: 'url', value: url, preview: url }]);
    setImageInput('');
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploading(true);
    try {
      for (const file of files) {
        const formData = new FormData();
        formData.append('folder', 'products');
        formData.append('file', file);
        const res = await api.upload('/uploads', formData);
        const url = res.url || res.imageUrl || res.path;
        if (url) {
          setImages((prev) => [...prev, { type: 'url', value: url, preview: url }]);
        }
      }
      toast.success('Images uploaded');
    } catch (err) {
      toast.error(err.message || 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleRemoveImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMoveImage = (index, direction) => {
    setImages((prev) => {
      const arr = [...prev];
      const newIndex = index + direction;
      if (newIndex < 0 || newIndex >= arr.length) return arr;
      [arr[index], arr[newIndex]] = [arr[newIndex], arr[index]];
      return arr;
    });
  };

  const handleAddVariant = () => {
    setVariants((prev) => [...prev, { type: 'size', value: '', stock: 10, price_modifier: 0 }]);
  };

  const handleVariantChange = (idx, field, val) => {
    setVariants((prev) => prev.map((v, i) => (i === idx ? { ...v, [field]: val } : v)));
  };

  const handleRemoveVariant = (idx) => {
    setVariants((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !price) {
      toast.error('Title and price are required');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title,
        price: parseFloat(price),
        compare_at_price: comparePrice ? parseFloat(comparePrice) : null,
        category_id: categoryId ? parseInt(categoryId, 10) : null,
        collection_id: collectionId ? parseInt(collectionId, 10) : null,
        sku,
        stock: parseInt(stock, 10) || 0,
        tags,
        meta_title: metaTitle,
        meta_description: metaDescription,
        is_featured: isFeatured,
        is_active: isActive,
        description,
        images: images.map((img) => img.value),
        variants: variants.filter((v) => v.value && String(v.value).trim()),
      };

      if (!isNew) {
        await api.put(`/admin/products/${id}`, payload);
        toast.success('Product updated');
      } else {
        await api.post('/admin/products', payload);
        toast.success('Product created');
      }
      navigate('/kavy-admin-x7/products');
    } catch (err) {
      toast.error(err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-edit-loading">
        <div className="admin-spinner" />
      </div>
    );
  }

  return (
    <div className="admin-product-edit animate-fade-in">
      <div className="edit-topbar">
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => navigate('/kavy-admin-x7/products')}>
          ← Back to Products
        </button>
        <div className="edit-topbar__actions">
          <button type="button" className="btn btn--outline btn--sm" onClick={() => navigate('/kavy-admin-x7/products')}>
            Cancel
          </button>
          <button type="submit" form="product-form" className="btn btn--primary btn--sm" disabled={saving}>
            {saving ? 'Saving...' : isNew ? 'Create Product' : 'Save Changes'}
          </button>
        </div>
      </div>

      <form id="product-form" onSubmit={handleSubmit} className="edit-layout">
        <div className="edit-main">
          <div className="edit-card">
            <label className="edit-card__label">Product Title</label>
            <input
              type="text"
              className="edit-input edit-input--lg"
              placeholder="e.g. Classic White Tee"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="edit-card">
            <label className="edit-card__label">Description</label>
            <textarea
              className="edit-input edit-textarea"
              placeholder="Describe your product..."
              rows="5"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="edit-card">
            <label className="edit-card__label">Media</label>
            <div className="edit-image-url-row">
              <input
                type="text"
                className="edit-input"
                placeholder="Paste image URL and press Add"
                value={imageInput}
                onChange={(e) => setImageInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddUrlImage())}
              />
              <button type="button" className="btn btn--outline btn--sm" onClick={handleAddUrlImage}>
                Add URL
              </button>
            </div>

            <div className="edit-file-upload">
              <label className="edit-file-label">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="edit-file-input"
                  disabled={uploading}
                />
                <span className="edit-file-btn">
                  {uploading ? 'Uploading...' : 'Upload from Computer'}
                </span>
              </label>
            </div>

            {images.length > 0 ? (
              <div className="edit-image-grid">
                {images.map((img, idx) => (
                  <div key={idx} className="edit-image-thumb">
                    <img src={getImageUrl(img.preview)} alt={`Product ${idx + 1}`} />
                    <div className="edit-image-actions">
                      {idx > 0 && (
                        <button type="button" className="edit-img-btn" onClick={() => handleMoveImage(idx, -1)} title="Move left">←</button>
                      )}
                      {idx < images.length - 1 && (
                        <button type="button" className="edit-img-btn" onClick={() => handleMoveImage(idx, 1)} title="Move right">→</button>
                      )}
                      <button type="button" className="edit-img-btn edit-img-btn--danger" onClick={() => handleRemoveImage(idx)} title="Remove">✕</button>
                    </div>
                    {idx === 0 && <span className="edit-image-badge">Primary</span>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="edit-image-empty">
                <p>No images yet. Add via URL or upload from computer.</p>
              </div>
            )}
          </div>

          {/* Variants Editor */}
          <div className="edit-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <label className="edit-card__label" style={{ margin: 0 }}>Variants (Sizes &amp; Colors)</label>
              <button type="button" className="btn btn--outline btn--sm" onClick={handleAddVariant}>
                + Add Variant
              </button>
            </div>

            {variants.length === 0 ? (
              <p style={{ fontSize: '13px', color: '#64748b' }}>No variants added. Click &quot;+ Add Variant&quot; to add sizes (S, M, L, XL) or colors.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {variants.map((v, idx) => (
                  <div key={idx} style={{ display: 'grid', gridTemplateColumns: '100px 1fr 90px 110px 36px', gap: '8px', alignItems: 'center' }}>
                    <select className="edit-input" value={v.type || 'size'} onChange={(e) => handleVariantChange(idx, 'type', e.target.value)}>
                      <option value="size">Size</option>
                      <option value="color">Color</option>
                    </select>
                    <input
                      type="text"
                      className="edit-input"
                      placeholder="Value (e.g. M, XL, Black)"
                      value={v.value || ''}
                      onChange={(e) => handleVariantChange(idx, 'value', e.target.value)}
                    />
                    <input
                      type="number"
                      className="edit-input"
                      placeholder="Stock"
                      value={v.stock ?? 10}
                      onChange={(e) => handleVariantChange(idx, 'stock', e.target.value)}
                      min="0"
                    />
                    <input
                      type="number"
                      className="edit-input"
                      placeholder="+/- ₹"
                      value={v.price_modifier ?? 0}
                      onChange={(e) => handleVariantChange(idx, 'price_modifier', e.target.value)}
                    />
                    <button type="button" className="btn btn--ghost btn--sm" style={{ color: '#dc2626' }} onClick={() => handleRemoveVariant(idx)}>
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* SEO */}
          <div className="edit-card">
            <label className="edit-card__label">Search Engine Optimization (SEO)</label>
            <div className="edit-field">
              <label className="edit-field__label">Meta Title</label>
              <input type="text" className="edit-input" value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} placeholder="Optional custom SEO title" />
            </div>
            <div className="edit-field">
              <label className="edit-field__label">Meta Description</label>
              <textarea className="edit-input" rows="2" value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} placeholder="Short search snippet..." />
            </div>
          </div>
        </div>

        {/* Right: Sidebar */}
        <div className="edit-sidebar">
          <div className="edit-card">
            <label className="edit-card__label">Pricing</label>
            <div className="edit-field">
              <label className="edit-field__label">Price (₹)</label>
              <input type="number" className="edit-input" placeholder="0.00" value={price} onChange={(e) => setPrice(e.target.value)} required min="0" step="0.01" />
            </div>
            <div className="edit-field">
              <label className="edit-field__label">Compare at Price (₹)</label>
              <input type="number" className="edit-input" placeholder="0.00" value={comparePrice} onChange={(e) => setComparePrice(e.target.value)} min="0" step="0.01" />
              <span className="edit-field__hint">Show as strikethrough price</span>
            </div>
          </div>

          <div className="edit-card">
            <label className="edit-card__label">Organization</label>
            <div className="edit-field">
              <label className="edit-field__label">Category</label>
              <select className="edit-input" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                <option value="">No Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="edit-field">
              <label className="edit-field__label">Collection</label>
              <select className="edit-input" value={collectionId} onChange={(e) => setCollectionId(e.target.value)}>
                <option value="">No Collection</option>
                {collections.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="edit-field">
              <label className="edit-field__label">Tags (comma separated)</label>
              <input type="text" className="edit-input" placeholder="bestseller, cotton, men" value={tags} onChange={(e) => setTags(e.target.value)} />
            </div>
            <div className="edit-field">
              <label className="edit-field__label">SKU</label>
              <input type="text" className="edit-input" placeholder="e.g. KAVY-TEE-001" value={sku} onChange={(e) => setSku(e.target.value)} />
            </div>
            <div className="edit-field">
              <label className="edit-field__label">Total Stock</label>
              <input type="number" className="edit-input" placeholder="50" value={stock} onChange={(e) => setStock(e.target.value)} min="0" />
            </div>
          </div>

          <div className="edit-card">
            <label className="edit-card__label">Visibility</label>
            <label className="edit-toggle" style={{ marginBottom: '10px' }}>
              <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
              <span className="edit-toggle__slider" />
              <span className="edit-toggle__label">Active on Storefront</span>
            </label>
            <label className="edit-toggle">
              <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
              <span className="edit-toggle__slider" />
              <span className="edit-toggle__label">Featured on Homepage</span>
            </label>
          </div>
        </div>
      </form>
    </div>
  );
}
