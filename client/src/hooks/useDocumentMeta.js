import { useEffect } from 'react';

const upsertMeta = (selector, attrs) => {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      el.setAttribute(key, String(value));
    }
  });
};

const upsertLink = (rel, href) => {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
};

export const useDocumentMeta = ({
  title,
  description,
  canonical,
  robots = 'index, follow',
  ogImage = 'https://sumitdhande.tech/og-image.png',
  ogType = 'website',
}) => {
  useEffect(() => {
    if (title) {
      document.title = title;
      upsertMeta('meta[property="og:title"]', { property: 'og:title', content: title });
      upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: title });
    }
    if (description) {
      upsertMeta('meta[name="description"]', { name: 'description', content: description });
      upsertMeta('meta[property="og:description"]', {
        property: 'og:description',
        content: description,
      });
      upsertMeta('meta[name="twitter:description"]', {
        name: 'twitter:description',
        content: description,
      });
    }
    if (canonical) {
      upsertLink('canonical', canonical);
      upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonical });
    }
    if (robots) {
      upsertMeta('meta[name="robots"]', { name: 'robots', content: robots });
    }
    if (ogImage) {
      upsertMeta('meta[property="og:image"]', { property: 'og:image', content: ogImage });
      upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: ogImage });
    }
    if (ogType) {
      upsertMeta('meta[property="og:type"]', { property: 'og:type', content: ogType });
    }
  }, [title, description, canonical, robots, ogImage, ogType]);
};
