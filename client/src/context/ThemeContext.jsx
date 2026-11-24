import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../utils/api';

const ThemeContext = createContext(null);

const DEFAULT_THEME = {
  color_background: '#FFFFFF',
  color_text: '#111111',
  color_primary: '#000000',
  color_secondary: '#4A4A4A',
  color_accent: '#000000',
  color_button: '#000000',
  color_border: '#E5E5E5',
  color_surface: '#F8F8F8',
  color_surface_hover: '#EEEEEE',
  color_overlay: 'rgba(0, 0, 0, 0.5)',
  color_success: '#111111',
  color_warning: '#111111',
  color_danger: '#C1121F',
};

const SETTINGS_CACHE_KEY = 'kavy_public_settings';

function readCachedSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function ThemeProvider({ children }) {
  const [settings, setSettings] = useState(readCachedSettings);
  const [loading, setLoading] = useState(() => Object.keys(readCachedSettings()).length === 0);

  useEffect(() => {
    if (settings?.theme) {
      applyTheme(settings.theme);
    }
    loadSettings();
  }, []);

  async function loadSettings() {
    try {
      const data = await api.get('/settings/public');
      if (data?.settings) {
        setSettings(data.settings);
        try {
          localStorage.setItem(SETTINGS_CACHE_KEY, JSON.stringify(data.settings));
        } catch { /* ignore quota */ }

        if (data.settings.theme) {
          applyTheme(data.settings.theme);
        }
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
    } finally {
      setLoading(false);
    }
  }

  function applyTheme(theme) {
    const root = document.documentElement;
    const tokenMap = {
      color_background: '--color-background',
      color_text: '--color-text',
      color_primary: '--color-primary',
      color_secondary: '--color-secondary',
      color_accent: '--color-accent',
      color_button: '--color-button',
      color_border: '--color-border',
      color_surface: '--color-surface',
      color_surface_hover: '--color-surface-hover',
      color_overlay: '--color-overlay',
      color_success: '--color-success',
      color_warning: '--color-warning',
      color_danger: '--color-danger',
    };

    Object.entries(tokenMap).forEach(([key, cssVar]) => {
      const value = theme[key] || DEFAULT_THEME[key];
      if (value) {
        root.style.setProperty(cssVar, value);
      }
    });
  }

  const getSetting = useCallback((group, key, fallback = '') => {
    if (settings && settings[group] && settings[group][key] !== undefined && settings[group][key] !== null) {
      return settings[group][key];
    }
    // Also check root flat key fallback
    if (settings && settings[key] !== undefined && settings[key] !== null) {
      return settings[key];
    }
    return fallback;
  }, [settings]);

  const siteName = getSetting('general', 'site_name', 'ByKAVY.bond');
  const siteSubtitle = getSetting('general', 'site_subtitle', 'Premium Clothing');
  const currencySymbol = getSetting('general', 'currency_symbol', '₹');

  const value = {
    settings,
    loading,
    getSetting,
    reloadSettings: loadSettings,
    siteName,
    siteSubtitle,
    currencySymbol,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
