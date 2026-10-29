export const DEFAULT_ARTICLE = {
  id: "building-the-perfect-blog-post-with-shadcn-ui",
  title: "Building the perfect blog post with shadcn/ui",
  date: "March 12, 2026",
  readTime: "6 min read",
  author: {
    name: "Jack Walsh",
    role: "Product Designer",
    avatar: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar1.webp",
    initials: "JW",
  },
  heroImage: {
    src: "/hero-building.png",
    alt: "Minimalist white architectural building against a clear blue sky",
  },
  sections: [
    {
      type: "heading2",
      text: "I was tired of fighting my UI library",
    },
    {
      type: "paragraph",
      text: "There was this long frustration with traditional component libraries. Every team uses a popular component library, and each time I ended up with the same problems: overriding heavy CSS, fighting bloated bundles, and wrestling with styling abstractions.",
    },
    {
      type: "paragraph",
      text: "So when people started talking about shadcn/ui, I was skeptical. Another styling trend? But it wasn't a library in the traditional sense. It was source code you copy directly into your project. Not a package. Not an issue. You own the code.",
    },
    {
      type: "paragraph",
      text: "That distinction is fundamental. It means a change takes minutes instead of hours, and I don't feel like I'm dancing around other people's design decisions.",
    },
    {
      type: "heading2",
      text: "What owning the code actually means",
    },
    {
      type: "paragraph",
      text: 'With a traditional library, customization is a negotiation: "You meet the docs, find the right props, and hope the maintainer contemplated your use case." With shadcn/ui, you open the file and change it.',
    },
    {
      type: "list",
      items: [
        {
          title: "No version lock-in.",
          body: "Upgrades are opt-in, one component at a time.",
        },
        {
          title: "No theming API to learn.",
          body: "Styling is plain Tailwind CSS and CSS variables.",
        },
        {
          title: "Accessibility built-in.",
          body: "Under the hood:",
          subItems: [
            "Radix UI or Base UI handles focus and keyboard behavior.",
            "ARIA attributes are already wired up.",
          ],
        },
      ],
    },
    {
      type: "paragraph",
      text: "I used to think the hard part of a UI library was the components. I was wrong. The hard part was finding the right props so you don't fight the styling engine.",
    },
    {
      type: "quote",
      text: "The best component library is the one you can delete a line from without asking anyone for permission.",
    },
    {
      type: "heading2",
      text: "Rebuilding the post page from scratch",
    },
    {
      type: "paragraph",
      text: "The page layout shown here is from the actual build. The rule was: no rewriting rigid templates. I wanted warm reading typography, a clean layout, and typography that did not choke on code editing.",
    },
    {
      type: "heading3",
      text: "Getting set up",
    },
    {
      type: "numberedList",
      items: [
        {
          text: "Initialize the project with ",
          code: "npx shadcn@latest init",
        },
        {
          text: "Add the handful of components the page actually needs.",
        },
        {
          text: "Pull in a starting layout from Shadcnblocks instead of a blank file.",
        },
      ],
    },
    {
      type: "codeBlock",
      command: "npx shadcn@latest add navbar badge separator",
      comment: "# Added:",
      files: [
        "components/ui/navbar.tsx",
        "components/ui/badge.tsx",
        "components/ui/separator.tsx",
      ],
    },
    {
      type: "paragraph",
      text: "These components immediately felt readable: standard props, easy to copy, and no magic. When I opened badge.tsx, I could edit the radius or stroke color in the configuration to match the theme in under 30 seconds.",
    },
    {
      type: "paragraph",
      text: "Small quality-of-life win: the docs have command menu (Press ⌘K or ^K to type a component name, and you are there).",
    },
    {
      type: "table",
      headers: ["What changed", "Old blog", "shadcn/ui rebuild"],
      rows: [
        ["UI dependencies", "Huge package", "Copied source files"],
        ["Style overrides", "!important", "Native Tailwind"],
        ["Dark mode", "A plugin and a prayer", "CSS variables"],
        ["Time to first draft", "Two weekends", "One afternoon"],
      ],
    },
    {
      type: "heading2",
      text: "What I would tell you before you start",
    },
    {
      type: "paragraph",
      text: "Do not treat every component as sacred. Start from standard defaults and adapt them as you need them. The whole point is a codebase you understand, and that is easier when it grows with the project.",
    },
    {
      type: "image",
      src: "https://images.unsplash.com/photo-1517581177682-a085bb7ffb15?auto=format&fit=crop&w=1200&q=80",
      alt: "Exposed paths and concrete stairways of brutalist architecture",
      caption: "Exposed paths and concrete stairways — build components where you can trace the path.",
    },
    {
      type: "paragraph",
      text: "Do not treat the defaults as sacred either. They are a starting point, not a rulebook. Change things. That is the deal you signed up for.",
    },
    {
      type: "paragraph",
      text: "And if you want to build the post page quickly, start from a tested layout, not a white screen. That is what I did with this one. If you build something with it, I would love to see it. Mention on X or drop a link in the comments.",
    },
    {
      type: "footnote",
      text: "* Notes and early component revisions published monthly for subscribers.",
    },
  ],
}

import { DEFAULT_BLOG_POSTS } from "../blogPage/blogData"

/**
 * Returns article data by id, slug, or title with fallback to DEFAULT_ARTICLE
 */
export function getArticleById(idOrTitle) {
  if (!idOrTitle || idOrTitle === "default") {
    return DEFAULT_ARTICLE
  }

  const clean = idOrTitle.trim().toLowerCase()
  if (
    clean === DEFAULT_ARTICLE.id.toLowerCase() ||
    clean === DEFAULT_ARTICLE.title.toLowerCase() ||
    clean.includes("building the perfect blog post")
  ) {
    return DEFAULT_ARTICLE
  }

  // Find in catalog if matching another post title or id
  const found = DEFAULT_BLOG_POSTS.find(
    (p) =>
      p.id?.toLowerCase() === clean ||
      p.title?.toLowerCase() === clean ||
      (p.slug && p.slug.toLowerCase() === clean)
  )

  if (found) {
    return {
      ...DEFAULT_ARTICLE,
      id: found.id,
      title: found.title,
      date: found.date || DEFAULT_ARTICLE.date,
      readTime: found.readTime || DEFAULT_ARTICLE.readTime,
      heroImage: found.image || DEFAULT_ARTICLE.heroImage,
      author: {
        name: found.author || DEFAULT_ARTICLE.author.name,
        role: "Grove Contributor",
        avatar: found.avatar?.src || found.avatar || DEFAULT_ARTICLE.author.avatar,
        initials: found.avatar?.initials || DEFAULT_ARTICLE.author.initials,
      },
    }
  }

  return DEFAULT_ARTICLE
}
