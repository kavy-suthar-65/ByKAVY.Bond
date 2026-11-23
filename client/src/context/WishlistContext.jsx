import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const WishlistContext = createContext(null);
const WISHLIST_KEY = 'kavy_wishlist';

function readWishlist() {
  try {
    const raw = localStorage.getItem(WISHLIST_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((s) => typeof s === 'string') : [];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }) {
  const [slugs, setSlugs] = useState(readWishlist);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(slugs));
    } catch { /* ignore */ }
  }, [slugs]);

  const isWishlisted = useCallback((slug) => slugs.includes(slug), [slugs]);

  const toggleWishlist = useCallback((slug) => {
    if (!slug) return false;
    let added = false;
    setSlugs((prev) => {
      if (prev.includes(slug)) {
        added = false;
        return prev.filter((s) => s !== slug);
      } else {
        added = true;
        return [slug, ...prev];
      }
    });
    return added;
  }, []);

  const removeFromWishlist = useCallback((slug) => {
    setSlugs((prev) => prev.filter((s) => s !== slug));
  }, []);

  const clearWishlist = useCallback(() => setSlugs([]), []);

  return (
    <WishlistContext.Provider
      value={{
        wishlist: slugs,
        wishlistCount: slugs.length,
        isWishlisted,
        toggleWishlist,
        removeFromWishlist,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used inside WishlistProvider');
  return ctx;
}
