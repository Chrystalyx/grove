import {
  Code2,
  Smartphone,
  Palette,
  Cloud,
  Bot,
  ShieldCheck,
  BarChart3,
  Lightbulb,
  Search,
  Compass,
  Zap,
  Headphones,
  Award,
  Rocket,
  Star,
  Users,
  Mail,
  Phone,
  MapPin,
  Clock,
} from 'lucide-react'
import { unsplash } from '@/lib/unsplash'

/**
 * Unsplash url builder. All photos are royalty-free placeholders;
 * <RemoteImage /> falls back to a branded gradient if one ever fails to load.
 */
export { unsplash }

export const navLinks = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'projects', label: 'Projects' },
  { id: 'process', label: 'Process' },
  { id: 'faq', label: 'FAQ' },
]

/* ---------------------------------- Hero ---------------------------------- */

export const heroImage = unsplash('photo-1522071820081-009f0129c71c', 2000)

export const heroAvatars = [
  unsplash('photo-1494790108377-be9c29b29330', 120),
  unsplash('photo-1507003211169-0a1dd7228f2d', 120),
  unsplash('photo-1534528741775-53994a69daeb', 120),
  unsplash('photo-1500648767791-00dcc994a43e', 120),
]

/* ------------------------------- About / Stats ----------------------------- */

export const aboutPoints = [
  'Dedicated cross-functional squads, not rotating freelancers',
  'Transparent weekly demos and measurable delivery milestones',
  'Security, performance and accessibility built in from day one',
]

export const aboutStats = [
  { value: 12, suffix: '+', label: 'Years of experience', icon: Award },
  { value: 250, suffix: '+', label: 'Projects delivered', icon: Rocket },
  { value: 98, suffix: '%', label: 'Client satisfaction', icon: Star },
  { value: 40, suffix: '+', label: 'Tech experts', icon: Users },
]

export const features = [
  {
    icon: Zap,
    title: 'Agile Delivery',
    text: 'Focused sprints with weekly demos so you always see real progress.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure by Design',
    text: 'Threat modeling and automated checks baked into every release.',
  },
  {
    icon: Cloud,
    title: 'Cloud-Native Scale',
    text: 'Architectures that grow from first users to millions without rewrites.',
  },
  {
    icon: Headphones,
    title: '24/7 Support',
    text: 'A responsive team on call long after launch day.',
  },
]

/* --------------------------------- Services -------------------------------- */

export const services = [
  {
    icon: Code2,
    title: 'Web Development',
    text: 'Fast, accessible web platforms engineered on modern stacks and built to scale.',
  },
  {
    icon: Smartphone,
    title: 'Mobile Apps',
    text: 'Native-quality iOS and Android experiences from one maintainable codebase.',
  },
  {
    icon: Palette,
    title: 'UI/UX Design',
    text: 'Research-led interfaces and design systems that users love and teams can extend.',
  },
  {
    icon: Cloud,
    title: 'Cloud & DevOps',
    text: 'Resilient infrastructure, CI/CD and observability that keep releases boringly safe.',
  },
  {
    icon: Bot,
    title: 'AI & Automation',
    text: 'Practical AI copilots and workflow automation that remove repetitive work.',
  },
  {
    icon: ShieldCheck,
    title: 'Cybersecurity',
    text: 'Threat modeling, audits and zero-trust architecture to protect what matters.',
  },
  {
    icon: BarChart3,
    title: 'Data & Analytics',
    text: 'Pipelines and dashboards that turn raw data into decisions you can trust.',
  },
  {
    icon: Lightbulb,
    title: 'IT Consulting',
    text: 'Roadmaps, architecture reviews and fractional CTO guidance for growing teams.',
  },
]

/* --------------------------------- Projects -------------------------------- */

export const projects = [
  {
    title: 'Finora Dashboard',
    slug: 'finora-dashboard',
    category: 'FinTech · Web App',
    image: unsplash('photo-1551288049-bebda4e38f71', 1200),
    ratio: 'aspect-[4/3]',
    column: 0,
  },
  {
    title: 'Pulse Mobile Banking',
    slug: 'pulse-mobile-banking',
    category: 'Mobile · UI/UX',
    image: unsplash('photo-1512941937669-90a1b58e7e9c', 1000),
    ratio: 'aspect-[4/5]',
    column: 1,
  },
  {
    title: 'Shoplane Commerce',
    slug: 'shoplane-commerce',
    category: 'E-Commerce · Platform',
    image: unsplash('photo-1556742049-0cfed4f6a45d', 1000),
    ratio: 'aspect-[4/5]',
    column: 0,
  },
  {
    title: 'RouteIQ Logistics',
    slug: 'routeiq-logistics',
    category: 'Cloud · IoT',
    image: unsplash('photo-1586528116311-ad8dd3c8310d', 1000),
    ratio: 'aspect-square',
    column: 1,
  },
  {
    title: 'MediCare Connect',
    slug: 'medicare-connect',
    category: 'HealthTech · Portal',
    image: unsplash('photo-1576091160399-112ba8d25d1d', 1000),
    ratio: 'aspect-square',
    column: 0,
  },
  {
    title: 'VisionAI Studio',
    slug: 'visionai-studio',
    category: 'AI · Computer Vision',
    image: unsplash('photo-1677442136019-21780ecad995', 1200),
    ratio: 'aspect-[4/3]',
    column: 1,
  },
]

/* --------------------------------- Process --------------------------------- */

export const processSteps = [
  {
    step: '01',
    title: 'Discovery',
    duration: 'Week 1–2',
    icon: Search,
    tone: 'bg-[#e6f7b9]',
    text: 'We dig into your goals, users and constraints through workshops and stakeholder interviews.',
    chips: ['Stakeholder interviews', 'Market research', 'Scope & KPIs'],
  },
  {
    step: '02',
    title: 'Strategy',
    duration: 'Week 2–3',
    icon: Compass,
    tone: 'bg-[#fdefbd]',
    text: 'Insights become a prioritized roadmap, a sound architecture and a delivery plan you can trust.',
    chips: ['Product roadmap', 'Tech architecture', 'Sprint plan'],
  },
  {
    step: '03',
    title: 'Design',
    duration: 'Week 3–5',
    icon: Palette,
    tone: 'bg-[#fcdbe6]',
    text: 'Interactive prototypes and a scalable design system, validated with real users before any code.',
    chips: ['Wireframes', 'UI design system', 'Usability testing'],
  },
  {
    step: '04',
    title: 'Development',
    duration: 'Week 5+',
    icon: Code2,
    tone: 'bg-[#c4dcf8]',
    text: 'Agile sprints with weekly demos, automated testing and secure CI/CD through launch and beyond.',
    chips: ['Agile sprints', 'QA automation', 'Launch & support'],
  },
]

/* ------------------------------- Testimonials ------------------------------ */

export const testimonials = [
  {
    quote:
      'Grove rebuilt our entire onboarding platform in under four months. Conversion went up 38% and support tickets dropped by half. They felt like an extension of our own team.',
    name: 'Amanda Rhodes',
    role: 'VP of Product, Finora',
    image: unsplash('photo-1573496359142-b8d87734a5a2', 900),
  },
  {
    quote:
      'Their engineers raised the bar for how we ship software. Reliable releases, honest communication and zero drama — exactly what we needed to scale.',
    name: 'Daniel Kusuma',
    role: 'CTO, RouteIQ',
    image: unsplash('photo-1560250097-0b93528c311a', 900),
  },
  {
    quote:
      'From the first workshop to launch day the process was transparent and fast. The design system they built still powers every product we release.',
    name: 'Sophia Lim',
    role: 'Head of Design, Shoplane',
    image: unsplash('photo-1580489944761-15a19d654956', 900),
  },
]

/* ---------------------------------- Blog ----------------------------------- */

export const posts = [
  {
    title: 'How AI Copilots Are Reshaping Modern Software Teams',
    excerpt:
      'Where assistants genuinely speed up delivery, where they quietly add risk, and how to roll them out safely.',
    category: 'Artificial Intelligence',
    date: 'Oct 12, 2026',
    readTime: '6 min read',
    image: unsplash('photo-1677442136019-21780ecad995', 1000),
  },
  {
    title: 'Zero-Trust Security: A Practical Guide for Growing Companies',
    excerpt:
      'You do not need an enterprise budget to adopt zero-trust. Start with these five high-impact moves.',
    category: 'Cybersecurity',
    date: 'Sep 28, 2026',
    readTime: '8 min read',
    image: unsplash('photo-1563986768609-322da13575f3', 1000),
  },
  {
    title: 'Scaling Cloud Infrastructure Without Scaling Your Costs',
    excerpt:
      'Right-sizing, autoscaling and observability habits that keep cloud bills predictable as you grow.',
    category: 'Cloud & DevOps',
    date: 'Sep 09, 2026',
    readTime: '5 min read',
    image: unsplash('photo-1451187580459-43490279c0fa', 1000),
  },
]

/* ----------------------------------- FAQ ----------------------------------- */

export const faqs = [
  {
    q: 'What services does Grove offer?',
    a: 'We cover the full product lifecycle: web and mobile development, UI/UX design, cloud and DevOps, AI and automation, cybersecurity, data analytics and IT consulting. You can engage us for a single capability or a complete end-to-end build.',
  },
  {
    q: 'How long does a typical project take?',
    a: 'Most MVPs ship in 8–12 weeks. Larger platforms are delivered in phases so you start getting value early. After discovery we give you a clear timeline with milestones and weekly demos.',
  },
  {
    q: 'How much does a project cost?',
    a: 'Pricing depends on scope, team size and timeline. We offer fixed-scope packages for well-defined work and monthly squads for ongoing product development. Share your goals and we will send a transparent estimate within 48 hours.',
  },
  {
    q: 'Do you work with startups or only enterprises?',
    a: 'Both. We have helped seed-stage startups launch their first product and supported enterprises modernizing legacy systems. Our process scales to the size of your team and ambition.',
  },
  {
    q: 'What happens after the product launches?',
    a: 'Launch is the starting line. We offer maintenance, monitoring, performance tuning and feature roadmaps under flexible support plans, with a 24/7 on-call option for critical systems.',
  },
  {
    q: 'How do you keep our data and code secure?',
    a: 'All work happens in access-controlled repositories with enforced code review, automated dependency and secret scanning, and encrypted environments. We sign NDAs as standard and can align with ISO 27001 and SOC 2 requirements.',
  },
]

/* --------------------------------- Contact --------------------------------- */

export const contactInfo = [
  {
    icon: Mail,
    label: 'Email us',
    value: 'hello@grove.id',
    href: 'mailto:hello@grove.id',
  },
  {
    icon: Phone,
    label: 'Call us',
    value: '+62 21 5555 0123',
    href: 'tel:+622155550123',
  },
  {
    icon: MapPin,
    label: 'Visit us',
    value: 'Jl. Jenderal Sudirman Kav. 25, Jakarta Selatan 12920',
  },
  {
    icon: Clock,
    label: 'Working hours',
    value: 'Mon – Fri · 09:00 – 18:00 WIB',
  },
]

/* ---------------------------------- Footer --------------------------------- */

export const footerColumns = [
  {
    title: 'Company',
    links: [
      { label: 'About us', id: 'about' },
      { label: 'Projects', id: 'projects' },
      { label: 'Our process', id: 'process' },
      { label: 'Contact', href: '#contact' },
    ],
  },
  {
    title: 'Services',
    links: [
      { label: 'Web Development', id: 'services' },
      { label: 'Mobile Apps', id: 'services' },
      { label: 'Cloud & DevOps', id: 'services' },
      { label: 'AI & Automation', id: 'services' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'FAQ', id: 'faq' },
      { label: 'Contact', href: '#contact' },
      { label: 'Admin login', href: '#login' },
    ],
  },
]
