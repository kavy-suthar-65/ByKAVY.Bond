import { Link } from 'react-router-dom';
import { getImageUrl } from '../../utils/api';
import './CategoryShowcase.css';

const CATEGORIES = [
  { name: "Women's",    slug: 'women',      image: '/storage/products/cat-women.jpg' },
  { name: "Men's",      slug: 'men',        image: '/storage/products/cat-men.jpg' },
  { name: 'Dresses',    slug: 'dresses',    image: '/storage/products/cat-dresses.jpg' },
  { name: 'Jeans',      slug: 'jeans',      image: '/storage/products/cat-jeans.jpg' },
  { name: 'Shirts',     slug: 'shirts',     image: '/storage/products/cat-shirts.jpg' },
  { name: 'T-Shirts',   slug: 't-shirts',   image: '/storage/products/cat-tshirts.jpg' },
  { name: 'Outerwear',  slug: 'outerwear',  image: '/storage/products/cat-outerwear.jpg' },
  { name: 'Accessories',slug: 'accessories',image: '/storage/products/cat-accessories.jpg' },
  { name: 'Shoes',      slug: 'shoes',      image: '/storage/products/cat-shoes.jpg' },
  { name: 'Shorts',     slug: 'shorts',     image: '/storage/products/cat-shorts.jpg' },
  { name: 'Bags',       slug: 'bags',       image: '/storage/products/cat-bags.jpg' },
  { name: 'Ethnic Wear',slug: 'ethnic',     image: '/storage/products/cat-ethnic.jpg' },
  { name: 'Activewear', slug: 'activewear', image: '/storage/products/cat-activewear.jpg' },
];

// Duplicate for seamless infinite marquee loop
const DOUBLED = [...CATEGORIES, ...CATEGORIES];

export default function CategoryShowcase() {
  return (
    <section className="cat-showcase">
      <div className="container">
        <div className="gaming-title-badge">
          <span className="badge-slash">/</span>
          <h2 className="badge-text">VIEW OUR COLLECTIONS</h2>
          <div className="badge-trail-line" />
        </div>
      </div>

      {/* Marquee track — pause on hover via CSS */}
      <div className="cat-marquee" aria-label="Category carousel">
        <div className="cat-marquee__track">
          {DOUBLED.map((cat, idx) => (
            <Link
              key={`${cat.slug}-${idx}`}
              to={`/shop?category=${cat.slug}`}
              className="cat-showcase__item"
              aria-label={cat.name}
            >
              <div className="cat-showcase__circle-wrap">
                <div className="cat-showcase__circle">
                  <img
                    src={getImageUrl(cat.image)}
                    alt={cat.name}
                    className="cat-showcase__img"
                    loading="lazy"
                    decoding="async"
                    draggable="false"
                  />
                </div>
              </div>
              <span className="cat-showcase__name">{cat.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
