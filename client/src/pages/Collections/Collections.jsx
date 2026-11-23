import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../utils/api';
import ProductCard from '../../components/ProductCard/ProductCard';
import Skeleton from '../../components/Skeleton/Skeleton';
import './Collections.css';

const CURATED_TABS = [
  { id: 'all', label: 'All Collections' },
  { id: 'accessories', label: 'Accessories' },
  { id: 'shoes', label: 'Shoes & Footwear' },
  { id: 'bags', label: 'Bags & Backpacks' },
];

const isShoeProduct = (p) =>
  /\b(shoe|shoes|sneaker|sneakers|boot|boots|footwear|heel|heels|loafer|loafers|trainer|trainers)\b/i.test(
    `${p.title} ${p.tags || ''}`
  );

const isBagProduct = (p) =>
  /\b(bag|bags|tote|backpack|duffle|satchel|wallet|purse|clutch|handbag|crossbody|card holder)\b/i.test(
    `${p.title} ${p.tags || ''}`
  );

export default function Collections() {
  const [activeTab, setActiveTab] = useState('all');
  const [products, setProducts] = useState([]);
  const [dbCollections, setDbCollections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function loadCollections() {
      setLoading(true);
      try {
        const [colRes, allRes] = await Promise.all([
          api.get('/collections').catch(() => ({ collections: [] })),
          api.get('/products?limit=100&sort=newest'),
        ]);

        if (mounted) {
          setDbCollections(colRes.collections || []);
          setProducts(allRes.products || []);
        }
      } catch (err) {
        console.error('Failed to load collections:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadCollections();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => {
      mounted = false;
    };
  }, []);

  const allTabs = useMemo(() => {
    const colTabs = dbCollections.map((c) => ({
      id: `col:${c.slug}`,
      label: `${c.name}${c.product_count ? ` (${c.product_count})` : ''}`,
    }));
    return [...CURATED_TABS, ...colTabs];
  }, [dbCollections]);

  const filteredProducts = useMemo(() => {
    if (activeTab.startsWith('col:')) {
      const slug = activeTab.slice(4);
      return products.filter((p) => p.collection_slug === slug);
    }
    if (activeTab === 'shoes') {
      return products.filter(isShoeProduct);
    }
    if (activeTab === 'bags') {
      return products.filter(isBagProduct);
    }
    if (activeTab === 'accessories') {
      return products.filter((p) => p.category_slug === 'accessories' && !isShoeProduct(p) && !isBagProduct(p));
    }
    return products.filter((p) => isShoeProduct(p) || isBagProduct(p) || p.category_slug === 'accessories' || p.collection_slug);
  }, [products, activeTab]);

  return (
    <div className="collections-page container page-padding">
      <div className="collections-header">
        <div className="gaming-title-badge">
          <span className="badge-slash">/</span>
          <h1 className="badge-text">COLLECTIONS</h1>
          <div className="badge-trail-line" />
        </div>
        <p className="collections-subtitle">
          Explore our seasonal drops, Accessories, Shoes &amp; Footwear, and Bags &amp; Backpacks collections.
        </p>

        <div className="collections-tabs" role="tablist" aria-label="Collection categories">
          {allTabs.map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`collections-tab ${activeTab === tab.id ? 'collections-tab--active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Skeleton variant="product-grid" count={8} />
      ) : filteredProducts.length === 0 ? (
        <div className="collections-empty">
          <h3>No products found in this collection</h3>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '12px' }}>
            <button className="btn btn--secondary" onClick={() => setActiveTab('all')}>
              View All Collections
            </button>
            <Link to="/shop" className="btn btn--primary">
              Browse Full Shop
            </Link>
          </div>
        </div>
      ) : (
        <>
          <p className="collections-count">
            Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}
          </p>
          <div className="product-grid">
            {filteredProducts.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
