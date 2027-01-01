import {
  Code2,
  Smartphone,
  Palette,
  Sparkles,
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
  MessageCircle,
  FileText,
  Upload,
  RefreshCw,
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
    icon: Sparkles,
    title: 'Website Redesign & Revamp',
    text: 'Transform outdated websites into modern, fast, high-converting digital experiences.',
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
    id: 'web-development',
    anchor: 'service-web',
    badge: 'Full-Stack & Website Redesign',
    badgeId: 'Full-Stack & Redesign Website',
    icon: Code2,
    number: '01',
    title: 'Web Development',
    titleId: 'Pengembangan Web',
    tagline: 'Custom Web Platforms, Website Redesign & SaaS',
    taglineId: 'Website Bisnis, Redesign Website & Platform SaaS',
    text: 'High-converting web applications, full website redesigns, SaaS platforms, and modern portals engineered with sub-second rendering, clean UI/UX, and strong SEO foundations.',
    textId: 'Website bisnis berkonversi tinggi, redesign website lama agar lebih modern, platform SaaS, dan portal internal yang dirancang cepat, responsif, dan ramah SEO.',
    capabilities: [
      {
        title: 'Modern Frontend & SPAs',
        titleId: 'Frontend Modern & SPAs',
        desc: 'Next.js & React with lightning-fast SSR, SSG and fluid micro-interactions.',
        descId: 'Next.js & React dengan SSR/SSG instan serta animasi mikro yang responsif.',
      },
      {
        title: 'Scalable APIs & Microservices',
        titleId: 'API & Microservices Skalabel',
        desc: 'Resilient Node.js, Go/Python REST & GraphQL APIs engineered for high transaction volume.',
        descId: 'Arsitektur REST & GraphQL berkinerja tinggi yang siap menangani lonjakan transaksi.',
      },
      {
        title: 'Website Redesign & Modernization',
        titleId: 'Redesign & Modernisasi Website',
        desc: 'Revamp existing websites with modern UI/UX, faster loading speed, mobile responsiveness, and cleaner SEO structure.',
        descId: 'Merombak website lama menjadi lebih modern, cepat, responsif di HP, dan lebih mudah ditemukan di Google.',
      },
      {
        title: 'Speed, SEO & Security',
        titleId: 'Kecepatan, SEO & Keamanan',
        desc: 'Sub-second Core Web Vitals, enterprise OWASP compliance, and end-to-end data encryption.',
        descId: 'Skor Core Web Vitals optimal, kepatuhan OWASP, dan perlindungan enkripsi data.',
      },
    ],
    techStack: ['Next.js', 'React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Tailwind CSS', 'Figma'],
    mockupImage: '/assets/service/Dashboard.webp',
    metric: { value: '99.9%', label: 'Uptime & Reliability', labelId: 'Uptime & Keandalan' },
  },
  {
    id: 'mobile-apps',
    anchor: 'service-mobile',
    badge: 'Cross-Platform & Native Engine',
    badgeId: 'Cross-Platform & Standar Native',
    icon: Smartphone,
    number: '02',
    title: 'Mobile Apps',
    titleId: 'Aplikasi Mobile',
    tagline: 'Native-Quality iOS & Android Mobile Experiences',
    taglineId: 'Aplikasi Mobile iOS & Android Berkualitas Native',
    text: 'End-to-end mobile applications with fluid 60fps animations, intuitive gesture-driven UX, offline-first synchronization, and hardware-level performance across iOS and Android.',
    textId: 'Aplikasi mobile lengkap dengan animasi 60fps mulus, UX berbasis gestur intuitif, sinkronisasi data offline-first, dan performa tinggi di ekosistem iOS & Android.',
    capabilities: [
      {
        title: 'Cross-Platform & Native Engine',
        titleId: 'Cross-Platform & Performa Native',
        desc: 'Unified, cost-effective mobile engineering with React Native and Flutter with native performance.',
        descId: 'Pengembangan terpadu dan efisien berbasis React Native & Flutter dengan sentuhan native.',
      },
      {
        title: 'Offline-First & Data Sync',
        titleId: 'Offline-First & Sinkronisasi Data',
        desc: 'Robust local caching, background sync jobs, and real-time WebSocket events.',
        descId: 'Penyimpanan lokal tangguh, sinkronisasi otomatis di latar belakang, dan koneksi realtime.',
      },
      {
        title: 'Hardware & OS Features',
        titleId: 'Integrasi Hardware & Sensor OS',
        desc: 'Biometric auth, Bluetooth BLE, GPS Geofencing, push notifications, and camera APIs.',
        descId: 'Autentikasi biometrik, Bluetooth BLE, GPS geofencing, push notification, dan API kamera.',
      },
      {
        title: 'Store Deployment & OTA',
        titleId: 'Distribusi App Store & OTA Updates',
        desc: 'Automated Fastlane pipelines, App Store & Google Play compliance, and instant OTA fixes.',
        descId: 'Pipeline rilis otomatis Fastlane, pemenuhan standar App Store/Play Store, dan update OTA instan.',
      },
    ],
    techStack: ['React Native', 'Flutter', 'Swift (iOS)', 'Kotlin (Android)', 'Expo', 'GraphQL', 'Firebase', 'Fastlane'],
    mockupImage: unsplash('photo-1563986768609-322da13575f3', 800),
    metric: { value: '60 FPS', label: 'Fluid Frame Rendering', labelId: 'Render Animasi Mulus' },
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
    category: 'Web · IoT',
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
    keyPrefix: 'step1',
    title: 'Initial Consultation',
    duration: 'Free',
    icon: MessageCircle,
    tone: 'bg-[#e6f7b9]',
    text: 'Tell us about your business and digital goals via WhatsApp. This initial consultation is completely free with zero obligation.',
    chips: ['WhatsApp Chat', 'Free & No Commitment', 'Goal Mapping'],
  },
  {
    step: '02',
    keyPrefix: 'step2',
    title: 'Written Proposal',
    duration: 'Within 24 Hours',
    icon: FileText,
    tone: 'bg-[#fdefbd]',
    text: 'Within 24 hours, you receive a clear breakdown of scope, transparent pricing, and a delivery schedule—valid for 14 days.',
    chips: ['Clear Scope', 'Transparent Pricing', 'Valid 14 Days'],
  },
  {
    step: '03',
    keyPrefix: 'step3',
    title: 'Deposit & Brand Assets',
    duration: 'Project Kick-off',
    icon: Upload,
    tone: 'bg-[#fcdbe6]',
    text: 'Production kicks off as soon as the 50% deposit is confirmed and your brand materials (logo, photos, and copy) are received.',
    chips: ['50% Deposit', 'Logo, Photos & Copy', 'Schedule Kick-off'],
  },
  {
    step: '04',
    keyPrefix: 'step4',
    title: 'Live Mobile Preview',
    duration: 'Live Link',
    icon: Smartphone,
    tone: 'bg-[#d8f3dc]',
    text: 'You receive an interactive preview link to test directly on your own phone and desktop—not just static screenshots.',
    chips: ['Interactive Link', 'Mobile & Desktop Test', 'Real Experience'],
  },
  {
    step: '05',
    keyPrefix: 'step5',
    title: 'Review & Revisions',
    duration: '5 Business Days',
    icon: RefreshCw,
    tone: 'bg-[#e8e3ff]',
    text: 'Includes up to 2 minor revision rounds per stage, with 5 business days for you to review and share detailed feedback.',
    chips: ['Up to 2 Rounds/Stage', '5-Day Review Window', 'Detail Polish'],
  },
  {
    step: '06',
    keyPrefix: 'step6',
    title: 'Final Payment & Handover',
    duration: 'Go Live',
    icon: Rocket,
    tone: 'bg-[#c4dcf8]',
    text: 'Once you approve the final result, the remaining 50% balance is settled. Your website goes live and all credentials are handed over in full.',
    chips: ['50% Final Balance', 'Website Goes Live', 'Full Access Handover'],
  },
]

/* ------------------------------- Testimonials ------------------------------ */

export const testimonials = [
  {
    quote:
      'Grove rebuilt our entire onboarding platform in under four months. Conversion jumped 38% and support tickets dropped by half.',
    quoteId:
      'Grove membangun ulang seluruh platform onboarding kami kurang dari empat bulan. Konversi naik 38% dan tiket dukungan turun separuhnya.',
    name: 'Amanda Rhodes',
    role: 'VP of Product, Finora',
    roleId: 'VP of Product, Finora',
  },
  {
    quote:
      'Their engineers raised the bar for how we ship software. Reliable releases, honest communication, and zero friction.',
    quoteId:
      'Tim engineer mereka menaikkan standar rilis produk kami. Stabil, komunikatif, dan tepat waktu di setiap tahap.',
    name: 'Daniel Kusuma',
    role: 'CTO, RouteIQ',
    roleId: 'CTO, RouteIQ',
  },
  {
    quote:
      'From the first workshop to launch day, the process was transparent and fast. Their design system still powers every release.',
    quoteId:
      'Sejak diskusi awal hingga peluncuran, prosesnya transparan dan cepat. Design system yang mereka bangun terus menjadi fondasi produk kami.',
    name: 'Sophia Lim',
    role: 'Head of Design, Shoplane',
    roleId: 'Head of Design, Shoplane',
  },
  {
    quote:
      'Our website redesign felt effortless. Page speed doubled on mobile and inbound inquiries grew within the first month.',
    quoteId:
      'Redesign website kami berjalan sangat mulus. Kecepatan di HP meningkat dua kali lipat dan prospek masuk langsung naik di bulan pertama.',
    name: 'Reza Pratama',
    role: 'Founder, Archline Studio',
    roleId: 'Founder, Archline Studio',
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
    title: 'When to Redesign Your Business Website for Higher Conversion',
    excerpt:
      'Practical signs your existing website is costing you leads—and how a structured redesign boosts speed, SEO, and trust.',
    category: 'Website Redesign',
    date: 'Sep 09, 2026',
    readTime: '5 min read',
    image: unsplash('photo-1451187580459-43490279c0fa', 1000),
  },
]

/* ----------------------------------- FAQ ----------------------------------- */

export const faqs = [
  {
    q: 'What services does Grove offer?',
    a: 'We cover the full digital product lifecycle: custom web development, existing website redesign & modernization, mobile app development (iOS & Android), UI/UX design, AI & automation, and ongoing maintenance. You can engage us for a single capability or a complete end-to-end build.',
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
      { label: 'Web Development', id: 'service-web' },
      { label: 'Mobile Apps', id: 'service-mobile' },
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
