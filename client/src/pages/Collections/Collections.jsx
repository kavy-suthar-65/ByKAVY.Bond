import { useState, useEffect, useMemo } from 'react';
import { api } from '../../utils/api';
import ProductCard from '../../components/ProductCard/ProductCard';
import Skeleton from '../../components/Skeleton/Skeleton';
import './Collections.css';

const TABS = [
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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function loadCollections() {
      setLoading(true);
      try {
        // Fetch accessories + men/women footwear & bags
        const [accRes, allRes] = await Promise.all([
          api.get('/products?category=accessories&limit=40&sort=newest'),
          api.get('/products?limit=100&sort=newest'),
        ]);

        const map = new Map();
        for (const p of accRes.products || []) {
          map.set(p.id, p);
        }
        for (const p of allRes.products || []) {
          if (isShoeProduct(p) || isBagProduct(p) || p.category_slug === 'accessories') {
            map.set(p.id, p);
          }
        }

        if (mounted) {
          setProducts(Array.from(map.values()));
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

  const filteredProducts = useMemo(() => {
    if (activeTab === 'shoes') {
      return products.filter(isShoeProduct);
    }
    if (activeTab === 'bags') {
      return products.filter(isBagProduct);
    }
    if (activeTab === 'accessories') {
      return products.filter((p) => p.category_slug === 'accessories' && !isShoeProduct(p) && !isBagProduct(p));
    }
    return products;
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
          Explore our curated Accessories, Shoes &amp; Footwear, and Bags &amp; Backpacks collection.
        </p>

        <div className="collections-tabs" role="tablist" aria-label="Collection categories">
          {TABS.map((tab) => (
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
          <button className="btn btn--secondary" onClick={() => setActiveTab('all')}>
            View All Collections
          </button>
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
