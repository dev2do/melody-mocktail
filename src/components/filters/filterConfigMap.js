/**
 * Filter Configuration Mapping
 * Maps routes to their respective filter configuration files
 */

export const FILTER_CONFIG_MAP = {
  // Rental routes
  "/rentals/seeking": () => import("./rental/seeking.json"),
  "/rentals/posting": () => import("./rental/wanted.json"),
  
  // Travel companion routes
  "/travel-companion": () => import("./travel-companion/companion.json"),
  "/travel-companion/seeking": () => import("./travel-companion/seeking.json"),
  "/travel-companion/find": () => import("./travel-companion/companion.json"),
  "/travel-companion/post": () => import("./travel-companion/post.json"),
  
  // Events routes (for future implementation)  
  "/events": () => import("./events/events.json"),
  "/events/music": () => import("./events/music.json"),
  "/events/cocktails": () => import("./events/cocktails.json"),
  
  // Legal routes (for future implementation)
  "/legal": () => import("./legal/legal.json"),
  "/legal/ask": () => import("./legal/ask.json"),
  
  // Travel guide routes (for future implementation)
  "/travel-guide": () => import("./travel-guide/guide.json"),
  "/travel-guide/destinations": () => import("./travel-guide/destinations.json"),
};

/**
 * Gets the appropriate filter config based on the current pathname
 * @param {string} pathname - The current route pathname
 * @returns {Function|null} - The dynamic import function or null if no config found
 */
export const getFilterConfigLoader = (pathname) => {
  // Direct match first
  if (FILTER_CONFIG_MAP[pathname]) {
    return FILTER_CONFIG_MAP[pathname];
  }
  
  // Fallback to base route matching
  const baseRoute = Object.keys(FILTER_CONFIG_MAP).find(route => 
    pathname.startsWith(route) && route !== pathname
  );
  
  return baseRoute ? FILTER_CONFIG_MAP[baseRoute] : null;
};

/**
 * Fallback configuration for routes without specific filter configs
 */
export const DEFAULT_FILTER_CONFIG = [];