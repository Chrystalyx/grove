import { unsplash } from '@/lib/unsplash'

const project = {
  order: 2,
  slug: 'pulse-mobile-banking',
  title: 'Pulse Mobile Banking',
  category: 'Mobile · UI/UX',
  description:
    'A mobile-first banking experience that makes everyday money management feel effortless and secure.',
  info: {
    industry: 'Banking / Mobile',
    duration: '8 Months',
    services: 'Mobile App, UI/UX Design',
    client: 'Pulse Bank',
  },
  images: [
    unsplash('photo-1512941937669-90a1b58e7e9c', 1800),
    unsplash('photo-1563013544-824ae1b704d3', 1800),
    unsplash('photo-1556742049-0cfed4f6a45d', 1800),
  ],
  about: {
    challenge:
      'Customers abandoned the legacy banking app during onboarding, and a cluttered interface made even basic transfers feel complicated.',
    solution:
      'We redesigned the journey around a handful of core actions, adding biometric sign-in, instant card controls and a guided onboarding that takes minutes.',
    process: [
      'User Research & Journey Mapping',
      'Interaction Design & Prototyping',
      'Cross-Platform App Development',
      'Security Audit & Penetration Test',
      'Staged Rollout & Monitoring',
    ],
    features: [
      'Biometric login & device binding',
      'Instant card freeze / unfreeze',
      'Smart spending insights',
      'QR & contactless payments',
      'In-app chat support',
    ],
  },
  gallery: [
    unsplash('photo-1601597111158-2fceff292cdc', 1200),
    unsplash('photo-1616077168079-7e09a677fb2c', 1200),
  ],
  results: [
    'Cut onboarding time from 12 minutes to **under 3 minutes**',
    'Grew monthly active users by **48%** in two quarters',
    'Reached a **4.8★** average rating on both app stores',
    'Reduced support tickets about transfers by **40%**',
  ],
  tags: ['Mobile', 'Banking', 'iOS', 'Android'],
}

export default project
