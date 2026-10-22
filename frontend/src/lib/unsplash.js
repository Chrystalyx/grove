/**
 * Builds an Unsplash CDN url. All photos are royalty-free placeholders;
 * <RemoteImage /> falls back to a branded gradient if one ever fails to load.
 */
export const unsplash = (id, width = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`
