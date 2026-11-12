import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import 'lenis/dist/lenis.css';
import { startSmoothScroll } from '@/components/user';
import { usePageSeo, SITE_URL } from '@/lib/seo';
import { SERVICE_PILLARS } from './serviceData';

export function pickLocale(field, lang = 'id') {
  if (!field) return '';
  if (typeof field === 'string') return field;
  const isEn = typeof lang === 'string' && lang.toLowerCase().startsWith('en');
  return isEn ? (field.en ?? field.id ?? '') : (field.id ?? field.en ?? '');
}

export function navigateToRoute(hash) {
  window.location.hash = hash;
  if (hash !== '#estimate' && hash !== '#contact') {
    window.scrollTo(0, 0);
  }
}

export function navigateToContact(event, subjectText) {
  if (event && typeof event.preventDefault === 'function') {
    event.preventDefault();
  }
  if (subjectText) {
    try {
      sessionStorage.setItem('grove_selected_service', subjectText);
    } catch {
      // ignore storage errors
    }
  }
  window.location.hash = '#contact';
}

export function resolveSolutionFromHash(solutions) {
  if (typeof window === 'undefined' || !solutions?.length) return '';
  const hash = window.location.hash || '';
  const queryPart = hash.includes('?')
    ? hash.split('?')[1]
    : window.location.search.replace(/^\?/, '');
  if (!queryPart) return solutions[0].id;
  const params = new URLSearchParams(queryPart);
  const target = params.get('solution');
  if (target && solutions.some((item) => item.id === target)) {
    return target;
  }
  return solutions[0].id;
}

export function useServicePageShell({
  titleId,
  titleEn,
  descriptionId,
  descriptionEn,
  path,
  pillarId,
}) {
  const { i18n } = useTranslation();
  const isId = i18n.language?.startsWith('id');

  const schema = useMemo(() => {
    const pillars = pillarId
      ? [SERVICE_PILLARS[pillarId]]
      : [SERVICE_PILLARS.web, SERVICE_PILLARS.mobile];

    return {
      '@context': 'https://schema.org',
      '@type': 'Service',
      '@id': `${SITE_URL}${path}#service`,
      name: isId ? titleId : titleEn,
      provider: {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'Grove',
        url: SITE_URL,
      },
      areaServed: 'ID',
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: isId ? 'Katalog Layanan Grove' : 'Grove Commercial Service Catalog',
        itemListElement: pillars.flatMap((p) =>
          p.solutions.map((sol) => ({
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: isId ? sol.name.id : sol.name.en,
              description: isId ? sol.tagline.id : sol.tagline.en,
            },
          }))
        ),
      },
    };
  }, [isId, path, pillarId, titleEn, titleId]);

  usePageSeo({
    titleId,
    titleEn,
    descriptionId,
    descriptionEn,
    path,
    schema,
  });

  useEffect(() => {
    const html = document.documentElement;
    const hadDarkMode = html.classList.contains('dark');
    html.classList.remove('dark');
    window.scrollTo(0, 0);

    const stopSmoothScroll = startSmoothScroll();
    return () => {
      stopSmoothScroll();
      if (hadDarkMode) html.classList.add('dark');
    };
  }, [path]);
}
