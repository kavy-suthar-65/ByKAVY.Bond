import { useRef, useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getImageUrl } from '../../utils/api';
import './CategoryShowcase.css';

const CATEGORIES = [
  { name: 'Shirts',      slug: 'shirts',      image: '/storage/products/cat-shirts.jpg' },
  { name: 'T-Shirts',    slug: 't-shirts',    image: '/storage/products/cat-tshirts.jpg' },
  { name: 'Outerwear',   slug: 'outerwear',   image: '/storage/products/cat-outerwear.jpg' },
  { name: 'Accessories', slug: 'accessories', image: '/storage/products/cat-accessories.jpg' },
  { name: 'Shoes',       slug: 'shoes',       image: '/storage/products/cat-shoes.jpg' },
  { name: 'Shorts',      slug: 'shorts',      image: '/storage/products/cat-shorts.jpg' },
  { name: 'Bags',        slug: 'bags',        image: '/storage/products/cat-bags.jpg' },
  { name: 'Ethnic Wear', slug: 'ethnic',      image: '/storage/products/cat-ethnic.jpg' },
  { name: "Women's",     slug: 'women',       image: '/storage/products/cat-women.jpg' },
  { name: "Men's",       slug: 'men',         image: '/storage/products/cat-men.jpg' },
  { name: 'Dresses',     slug: 'dresses',     image: '/storage/products/cat-dresses.jpg' },
  { name: 'Jeans',       slug: 'jeans',       image: '/storage/products/cat-jeans.jpg' },
  { name: 'Activewear',  slug: 'activewear',  image: '/storage/products/cat-activewear.jpg' },
];

export default function CategoryShowcase() {
  const trackRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollButtons = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener('resize', updateScrollButtons, { passive: true });
    return () => window.removeEventListener('resize', updateScrollButtons);
  }, [updateScrollButtons]);

  const scrollByCards = (direction) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(el.clientWidth * 0.65, 240);
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <section className="cat-showcase">
      <div className="container">
        <div className="gaming-title-badge cat-showcase__badge">
          <span className="badge-slash">/</span>
          <h2 className="badge-text">VIEW OUR COLLECTIONS</h2>
          <div className="badge-trail-line" />
        </div>

        <div className="cat-carousel-wrap">
          <button
            type="button"
            className={`cat-carousel-btn cat-carousel-btn--prev ${!canScrollLeft ? 'is-disabled' : ''}`}
            onClick={() => scrollByCards(-1)}
            disabled={!canScrollLeft}
            aria-label="Scroll collections left"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          <div
            ref={trackRef}
            className="cat-carousel"
            onScroll={updateScrollButtons}
            aria-label="Category collections"
          >
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                to={`/shop?category=${cat.slug}`}
                className="cat-card"
                aria-label={cat.name}
              >
                <img
                  src={getImageUrl(cat.image)}
                  alt={cat.name}
                  className="cat-card__img"
                  loading="lazy"
                  decoding="async"
                  draggable="false"
                />
                <div className="cat-card__overlay" />
                <span className="cat-card__title">{cat.name}</span>
              </Link>
            ))}
          </div>

          <button
            type="button"
            className={`cat-carousel-btn cat-carousel-btn--next ${!canScrollRight ? 'is-disabled' : ''}`}
            onClick={() => scrollByCards(1)}
            disabled={!canScrollRight}
            aria-label="Scroll collections right"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
