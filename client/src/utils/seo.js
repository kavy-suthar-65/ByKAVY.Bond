import { useEffect } from 'react';

const SITE_URL = 'https://bykavy.bond';

function setMetaTag(attrName, attrVal, content) {
  if (!content) return;
  let el = document.querySelector(`meta[${attrName}="${attrVal}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrVal);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function usePageMeta({ title, description, jsonLd }) {
  useEffect(() => {
    const resolvedTitle = title
      ? (title.includes('KavyStore') ? title : `${title} — KavyStore`)
      : '';
    if (resolvedTitle) {
      document.title = resolvedTitle;
      setMetaTag('property', 'og:title', resolvedTitle);
    }
    if (description) {
      setMetaTag('name', 'description', description);
      setMetaTag('property', 'og:description', description);
    }

    const pageUrl = `${SITE_URL}${window.location.pathname || '/'}`;
    setMetaTag('property', 'og:url', pageUrl);
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', pageUrl);

    let scriptEl = null;
    if (jsonLd) {
      scriptEl = document.createElement('script');
      scriptEl.type = 'application/ld+json';
      scriptEl.text = JSON.stringify(jsonLd);
      document.head.appendChild(scriptEl);
    }

    return () => {
      if (scriptEl && scriptEl.parentNode) {
        scriptEl.parentNode.removeChild(scriptEl);
      }
    };
  }, [title, description, jsonLd]);
}
