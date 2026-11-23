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

// Duplicate for seamless infinite right-to-left marquee
const DOUBLED_CATEGORIES = [...CATEGORIES, ...CATEGORIES];

export default function CategoryShowcase() {
  return (
    <section className="cat-showcase">
      <div className="container">
        <div className="gaming-title-badge cat-showcase__badge">
          <span className="badge-slash">/</span>
          <h2 className="badge-text">VIEW OUR COLLECTIONS</h2>
          <div className="badge-trail-line" />
        </div>

        <div className="cat-carousel-wrap" aria-label="Category collections">
          <div className="cat-carousel-track">
            {DOUBLED_CATEGORIES.map((cat, idx) => (
              <Link
                key={`${cat.slug}-${idx}`}
                to={`/shop?category=${cat.slug}`}
                className="cat-card"
                aria-label={cat.name}
                aria-hidden={idx >= CATEGORIES.length || undefined}
                tabIndex={idx >= CATEGORIES.length ? -1 : undefined}
              >
                <img
                  src={getImageUrl(cat.image)}
                  alt={idx < CATEGORIES.length ? cat.name : ''}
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
        </div>
      </div>
    </section>
  );
}
