import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { getFilterConfigLoader, DEFAULT_FILTER_CONFIG } from "@/components/filters/filterConfigMap";

/**
 * Custom hook to dynamically load filter configurations based on current route
 * @returns {Object} - { filters, loading, error }
 */
export const useFilterConfig = () => {
  const [filters, setFilters] = useState(DEFAULT_FILTER_CONFIG);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const pathname = usePathname();

  useEffect(() => {
    const loadFilterConfig = async () => {
      setLoading(true);
      setError(null);

      try {
        const configLoader = getFilterConfigLoader(pathname);
        
        if (!configLoader) {
          // No specific config for this route, use default
          setFilters(DEFAULT_FILTER_CONFIG);
          setLoading(false);
          return;
        }

        // Dynamically import the filter config
        const configModule = await configLoader();
        setFilters(configModule.default || configModule);
        
      } catch (err) {
        console.error(`Error loading filter config for route ${pathname}:`, err);
        setError(err);
        setFilters(DEFAULT_FILTER_CONFIG);
      } finally {
        setLoading(false);
      }
    };

    loadFilterConfig();
  }, [pathname]);

  return { filters, loading, error };
};