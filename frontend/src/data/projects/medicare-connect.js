import { unsplash } from '@/lib/unsplash'

const project = {
  order: 5,
  slug: 'medicare-connect',
  title: 'MediCare Connect',
  category: 'HealthTech · Portal',
  description:
    'A secure patient portal that brings appointments, records and care teams into one place.',
  info: {
    industry: 'Healthcare / Medical',
    duration: '7 Months',
    services: 'Web Portal, Cybersecurity',
    client: 'MediCare Group',
  },
  images: [
    unsplash('photo-1576091160399-112ba8d25d1d', 1800),
    unsplash('photo-1579684385127-1ef15d508118', 1800),
    unsplash('photo-1631217868264-e5b90bb7e133', 1800),
  ],
  about: {
    challenge:
      'Patients had to call clinics to book visits or request records, creating long queues and heavy administrative load for staff.',
    solution:
      'We delivered a HIPAA-aligned portal with self-service booking, secure messaging and a unified health record that every care team can access.',
    process: [
      'Stakeholder & Compliance Workshops',
      'Accessible UX Design',
      'Portal & EHR Integration',
      'Security Hardening & Audit',
      'Training & Phased Launch',
    ],
    features: [
      'Self-service appointment booking',
      'Encrypted patient-doctor messaging',
      'Unified electronic health records',
      'Prescription refill requests',
      'Telehealth video consultations',
    ],
  },
  gallery: [
    unsplash('photo-1530497610245-94d3c16cda28', 1200),
    unsplash('photo-1584515933487-779824d29309', 1200),
  ],
  results: [
    'Reduced phone booking volume by **58%**',
    'Achieved **zero** security incidents since launch',
    'Onboarded **40,000+** patients in the first year',
    'Saved clinics **12 hours** of admin work per week',
  ],
  tags: ['Healthcare', 'Portal', 'Security', 'Web'],
}

export default project
