import { unsplash } from '@/lib/unsplash'

const project = {
  order: 4,
  slug: 'routeiq-logistics',
  title: 'RouteIQ Logistics',
  category: 'Cloud · IoT',
  description:
    'An IoT-powered logistics cloud that gives fleets live visibility and smarter routes.',
  info: {
    industry: 'Logistics / IoT',
    duration: '9 Months',
    services: 'Cloud, IoT, Data Analytics',
    client: 'RouteIQ',
  },
  images: [
    unsplash('photo-1586528116311-ad8dd3c8310d', 1800),
    unsplash('photo-1494412574643-ff11b0a5c1c3', 1800),
    unsplash('photo-1566576721346-d4a3b4eaeb55', 1800),
  ],
  about: {
    challenge:
      'Dispatchers juggled phone calls and spreadsheets to track hundreds of vehicles, so delays were noticed only after customers complained.',
    solution:
      'We connected vehicle telemetry to a cloud platform that tracks every shipment live, predicts delays and recommends optimised routes automatically.',
    process: [
      'Fleet Workflow Analysis',
      'IoT Device & Data Pipeline Design',
      'Cloud Platform Development',
      'Route Optimization Engine',
      'Pilot, Training & Scale-up',
    ],
    features: [
      'Live fleet map with geofencing',
      'Predictive ETA & delay alerts',
      'Automated route optimization',
      'Driver mobile companion app',
      'Fuel & performance analytics',
    ],
  },
  gallery: [
    unsplash('photo-1578575437130-527eed3abbec', 1200),
    unsplash('photo-1519003722824-194d4455a60c', 1200),
  ],
  results: [
    'Reduced fuel costs by **18%** through optimised routing',
    'Improved on-time delivery rate to **96%**',
    'Tracks **1,200+** vehicles in real time',
    'Cut dispatcher workload by **half**',
  ],
  tags: ['Cloud', 'IoT', 'Logistics', 'Analytics'],
}

export default project
