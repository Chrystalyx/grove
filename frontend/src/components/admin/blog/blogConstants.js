export const BLOG_CATEGORIES = ['Design', 'Technology', 'Marketing']

export const SAMPLE_INITIAL_SECTIONS = [
  {
    type: 'heading2',
    text: 'I was tired of fighting my UI library',
  },
  {
    type: 'paragraph',
    text: 'Every team uses a popular component library, and each time I ended up with the same problems: overriding heavy CSS and wrestling with styling abstractions. With Grove, you have **full code ownership** and **pure dynamic data**.',
  },
  {
    type: 'quote',
    text: 'The best component library is the one you can inspect and modify without asking anyone for permission.',
    author: 'Jack Walsh',
  },
]

export const EMPTY_BLOG_FORM = {
  title: '',
  slug: '',
  category: 'Technology',
  summary: '',
  readTime: '5 min read',
  authorName: 'Jack Walsh',
  authorRole: 'Product Designer',
  authorAvatar: 'https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar1.webp',
  coverImage: '',
  sections: SAMPLE_INITIAL_SECTIONS,
  status: 'published',
}

