import { useEffect } from 'react';
type Entry = {
  title: string;
  desc: string;
  en: boolean;
  other: string | null;
  article: boolean;
};
let entries: Promise<Record<string, Entry>> | undefined;
const root = 'https://monplanretraite.ca';
export function useRouteMetadata(path: string) {
  useEffect(() => {
    let active = true;
    entries ??= fetch('/seo-map.json')
      .then((r) => r.json())
      .catch(() => ({}));
    entries.then((map) => {
      if (!active) return;
      const item = map[path];
      document
        .querySelectorAll(
          'link[rel=canonical],link[hreflang],meta[property^="og:"]',
        )
        .forEach((node) => node.remove());
      if (!item) return;
      const lang = item.en ? 'en-CA' : 'fr-CA';
      document.documentElement.lang = lang;
      document.title = item.title;
      document
        .querySelector('meta[name="description"]')
        ?.setAttribute('content', item.desc);
      const link = (url: string, locale?: string) => {
        const element = document.createElement('link');
        element.rel = locale ? 'alternate' : 'canonical';
        element.href = root + url;
        if (locale) element.hreflang = locale;
        document.head.appendChild(element);
      };
      link(path);
      if (item.other) {
        link(path, lang);
        link(item.other, item.en ? 'fr-CA' : 'en-CA');
      }
      for (const [key, value] of Object.entries({
        url: root + path,
        title: item.title,
        description: item.desc,
        locale: lang.replace('-', '_'),
        image: root + '/hero-couple.png',
        type: item.article ? 'article' : 'website',
        site_name: 'MonPlanRetraite.ca',
      })) {
        const el = document.createElement('meta');
        el.setAttribute('property', 'og:' + key);
        el.content = value;
        document.head.appendChild(el);
      }
    });
    return () => {
      active = false;
    };
  }, [path]);
}
