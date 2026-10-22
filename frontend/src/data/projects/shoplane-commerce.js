import { unsplash } from '@/lib/unsplash'

const project = {
  order: 3,
  slug: 'shoplane-commerce',
  title: 'Shoplane Commerce',
  category: 'E-Commerce · Platform',
  description:
    'A scalable commerce platform engineered to turn browsing into buying across every channel.',
  info: {
    industry: 'E-Commerce / Retail',
    duration: '5 Months',
    services: 'Web Platform, Cloud & DevOps',
    client: 'Shoplane',
  },
  images: [
    unsplash('photo-1556742049-0cfed4f6a45d', 1800),
    unsplash('photo-1472851294608-062f824d29cc', 1800),
    unsplash('photo-1557821552-17105176677c', 1800),
  ],
  about: {
    challenge:
      'Peak-season traffic regularly crashed the old storefront, and disconnected inventory systems led to overselling and unhappy customers.',
    solution:
      'We migrated to a headless, cloud-native architecture with real-time inventory sync, a faster checkout and auto-scaling infrastructure.',
    process: [
      'Platform Audit & Architecture',
      'Headless Storefront Design',
      'Checkout & Payments Integration',
      'Load Testing & Optimization',
      'Zero-Downtime Migration',
    ],
    features: [
      'Headless storefront with instant page loads',
      'Real-time multi-warehouse inventory',
      'One-page express checkout',
      'Personalised product recommendations',
      'Auto-scaling during traffic spikes',
    ],
  },
  gallery: [
    unsplash('photo-1441986300917-64674bd600d8', 1200),
    unsplash('photo-1523381210434-271e8be1f52b', 1200),
  ],
  results: [
    'Lifted checkout conversion by **32%** after launch',
    'Handled **10x** normal traffic during the sale season',
    'Eliminated overselling with **real-time** inventory sync',
    'Improved page speed score from 54 to **96**',
  ],
  tags: ['E-Commerce', 'Cloud', 'Web', 'Retail'],
}

export default project
