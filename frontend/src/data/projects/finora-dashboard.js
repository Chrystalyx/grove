import { unsplash } from '@/lib/unsplash'

/**
 * Project shape (copy this file to add a new project):
 *  - order      sort position in prev/next navigation
 *  - slug       unique, used in the url -> #project/<slug>
 *  - info       rows of the floating card on the gallery
 *  - images     slider images (first one is the cover)
 *  - about      challenge / solution / process steps / key features
 *  - gallery    exactly two supporting images
 *  - results    bullets, wrap the highlighted part with **double asterisks**
 *  - tags       footer chips
 */
const project = {
  order: 1,
  slug: 'finora-dashboard',
  title: 'Finora Dashboard',
  category: 'FinTech · Web App',
  description:
    'Where innovation meets expertise, our projects turn complex financial workflows into polished digital experiences.',
  info: {
    industry: 'FinTech / SaaS',
    duration: '6 Months',
    services: 'UI/UX Design, Web App',
    client: 'Finora Capital',
  },
  images: [
    unsplash('photo-1551288049-bebda4e38f71', 1800),
    unsplash('photo-1460925895917-afdab827c52f', 1800),
    unsplash('photo-1504868584819-f8e8b4b6d7e3', 1800),
  ],
  about: {
    challenge:
      'The client relied on manual reporting and fragmented spreadsheets to track portfolios, which slowed decisions and caused costly data inconsistencies across teams.',
    solution:
      'We built a unified real-time dashboard that integrates every data source, automates reporting and surfaces predictive insights through clear, role-based views.',
    process: [
      'Discovery & Requirements',
      'Wireframing & Prototyping',
      'UI/UX Design System',
      'Agile Front-End & API Build',
      'Testing & Deployment',
    ],
    features: [
      'Real-time portfolio overview',
      'AI-powered anomaly detection',
      'Role-based access control',
      'One-click compliance exports',
      'Custom alerts & notifications',
    ],
  },
  gallery: [
    unsplash('photo-1555421689-d68471e189f2', 1200),
    unsplash('photo-1551434678-e076c223a692', 1200),
  ],
  results: [
    'Reduced manual workload by **65%** within the first 3 months',
    'Increased data accuracy to **99%** with AI-powered validations',
    'Integrated with **15+** third-party tools for seamless workflows',
    'Empowered analysts to focus on **higher-value strategic tasks**',
  ],
  tags: ['Fintech', 'SaaS', 'Web', 'AI'],
}

export default project
