/**
 * Project registry.
 *
 * Every `*.js` file in this folder (except this one) must default-export a
 * project object (see `finora-dashboard.js` for the full shape). They are
 * auto-registered via `import.meta.glob`, so adding a project is just:
 *
 *   1. create `src/data/projects/<slug>.js`
 *   2. give it a unique `slug` and an `order`
 *
 * No other file needs to be touched.
 */
const modules = import.meta.glob(['./*.js', '!./index.js'], { eager: true })

export const projects = Object.values(modules)
  .map((module) => module.default)
  .sort((a, b) => a.order - b.order)

export const DEFAULT_PROJECT_SLUG = projects[0]?.slug

export const getProjectBySlug = (slug) =>
  projects.find((project) => project.slug === slug)

/** Previous / next project (circular) used by the footer navigation. */
export function getAdjacentProjects(slug) {
  const index = projects.findIndex((project) => project.slug === slug)
  if (index === -1 || projects.length < 2) return { prev: null, next: null }

  return {
    prev: projects[(index - 1 + projects.length) % projects.length],
    next: projects[(index + 1) % projects.length],
  }
}

export const getProjectHash = (slug) => `#project/${slug}`
