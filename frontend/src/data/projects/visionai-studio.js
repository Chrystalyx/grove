import { unsplash } from '@/lib/unsplash'

const project = {
  order: 6,
  slug: 'visionai-studio',
  title: 'VisionAI Studio',
  category: 'AI · Computer Vision',
  description:
    'A computer-vision studio that lets teams train, test and deploy visual AI models without friction.',
  info: {
    industry: 'AI / Computer Vision',
    duration: '10 Months',
    services: 'AI & Automation, Web App',
    client: 'VisionAI Labs',
  },
  images: [
    unsplash('photo-1677442136019-21780ecad995', 1800),
    unsplash('photo-1620712943543-bcc4688e7485', 1800),
    unsplash('photo-1555255707-c07966088b7b', 1800),
  ],
  about: {
    challenge:
      'Data scientists spent weeks wrangling labelled data and deployment scripts, so promising vision models rarely reached production.',
    solution:
      'We built an end-to-end studio covering annotation, training, evaluation and one-click deployment, all with collaborative workspaces.',
    process: [
      'ML Workflow Discovery',
      'Annotation Tooling & UX',
      'Training Pipeline Engineering',
      'Evaluation & Monitoring Dashboards',
      'Production Rollout',
    ],
    features: [
      'Collaborative image annotation',
      'Managed GPU training jobs',
      'Model comparison dashboards',
      'One-click edge deployment',
      'Drift detection & alerts',
    ],
  },
  gallery: [
    unsplash('photo-1485827404703-89b55fcc595e', 1200),
    unsplash('photo-1531297484001-80022131f5a1', 1200),
  ],
  results: [
    'Shortened model delivery from months to **3 weeks**',
    'Improved labelling throughput by **4x**',
    'Deployed **60+** models into production',
    'Reduced infrastructure cost by **27%**',
  ],
  tags: ['AI', 'Computer Vision', 'MLOps', 'Web'],
}

export default project
