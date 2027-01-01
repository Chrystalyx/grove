import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import 'lenis/dist/lenis.css';
import {
  gsap,
  ScrollTrigger,
  startSmoothScroll,
  useGsap,
} from '@/components/user/animations';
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

    const breadcrumbItems = [
      {
        '@type': 'ListItem',
        position: 1,
        name: isId ? 'Beranda' : 'Home',
        item: `${SITE_URL}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: isId ? 'Layanan' : 'Services',
        item: `${SITE_URL}/services`,
      },
    ];

    if (pillarId && SERVICE_PILLARS[pillarId]) {
      breadcrumbItems.push({
        '@type': 'ListItem',
        position: 3,
        name: isId
          ? SERVICE_PILLARS[pillarId].title.id
          : SERVICE_PILLARS[pillarId].title.en,
        item: `${SITE_URL}${path}`,
      });
    }

    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': `${SITE_URL}${path}#service`,
          name: isId ? titleId : titleEn,
          description: isId ? descriptionId : descriptionEn,
          serviceType:
            pillarId === 'web'
              ? isId
                ? 'Jasa Pembuatan & Redesign Website'
                : 'Web Development & Website Redesign'
              : pillarId === 'mobile'
                ? isId
                  ? 'Jasa Pembuatan Aplikasi Mobile Android & iOS'
                  : 'Android & iOS Mobile App Development'
                : isId
                  ? 'Jasa Pembuatan Website, Redesign & Aplikasi Mobile'
                  : 'Web Development, Website Redesign & Mobile Apps',
          url: `${SITE_URL}${path}`,
          provider: {
            '@type': 'Organization',
            '@id': `${SITE_URL}/#organization`,
            name: 'Grove',
            url: SITE_URL,
          },
          areaServed: [
            { '@type': 'Country', name: 'Indonesia' },
            { '@type': 'Place', name: 'Southeast Asia' },
            { '@type': 'Place', name: 'Worldwide' },
          ],
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: isId ? 'Katalog Layanan Grove' : 'Grove Commercial Service Catalog',
            itemListElement: pillars.flatMap((p) =>
              p.solutions.map((sol) => ({
                '@type': 'Offer',
                url: `${SITE_URL}${path}?solution=${sol.id}`,
                itemOffered: {
                  '@type': 'Service',
                  name: isId ? sol.name.id : sol.name.en,
                  description: isId ? sol.tagline.id : sol.tagline.en,
                },
              }))
            ),
          },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': `${SITE_URL}${path}#breadcrumb`,
          itemListElement: breadcrumbItems,
        },
      ],
    };
  }, [descriptionEn, descriptionId, isId, path, pillarId, titleEn, titleId]);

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
    const refresh = () => ScrollTrigger.refresh();
    const refreshTimer = setTimeout(refresh, 450);

    const onLangChange = () => setTimeout(refresh, 100);
    i18n.on('languageChanged', onLangChange);

    return () => {
      clearTimeout(refreshTimer);
      i18n.off('languageChanged', onLangChange);
      stopSmoothScroll();
      if (hadDarkMode) html.classList.add('dark');
    };
  }, [i18n, path]);
}

/**
 * Seamless GSAP + ScrollTrigger reveals & depth parallax for Service pages.
 */
export function useServiceReveals(scopeRef) {
  useGsap((scope) => {
    gsap.utils.toArray('[data-srv-reveal]', scope).forEach((el) => {
      const delay = Number(el.dataset.delay || 0);
      gsap.from(el, {
        y: 44,
        opacity: 0,
        duration: 0.95,
        delay,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      });
    });

    gsap.utils.toArray('[data-srv-stagger]', scope).forEach((group) => {
      const items = group.querySelectorAll('[data-srv-item]');
      if (!items.length) return;
      gsap.from(items, {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: group,
          start: 'top 85%',
          once: true,
        },
      });
    });

    gsap.utils.toArray('[data-srv-parallax]', scope).forEach((el) => {
      const amount = Number(el.dataset.srvParallax || 5);
      gsap.fromTo(
        el,
        { yPercent: -amount },
        {
          yPercent: amount,
          ease: 'none',
          scrollTrigger: {
            trigger: el.parentElement || el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.15,
          },
        }
      );
    });
  }, scopeRef);
}
