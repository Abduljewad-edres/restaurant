import { useState, useEffect } from 'react';
import { analyticsAPI } from '../services/api';

// Module-level cache so we only fetch once per page load
let cache = null;
let fetchPromise = null;

export function useRestaurantSettings() {
  const [settings, setSettings] = useState(cache);
  const [loading, setLoading]   = useState(!cache);

  useEffect(() => {
    if (cache) {
      setSettings(cache);
      setLoading(false);
      return;
    }

    if (!fetchPromise) {
      fetchPromise = analyticsAPI.getSettings()
        .then((r) => {
          cache = r.data.data;
          return cache;
        })
        .catch(() => null)
        .finally(() => { fetchPromise = null; });
    }

    fetchPromise.then((data) => {
      setSettings(data);
      setLoading(false);
    });
  }, []);

  // Call this after admin saves settings to bust the cache
  const refresh = () => {
    cache = null;
    fetchPromise = analyticsAPI.getSettings()
      .then((r) => {
        cache = r.data.data;
        setSettings(cache);
        return cache;
      })
      .catch(() => null);
  };

  return { settings, loading, refresh };
}
