/**
 * Feature Loader Utility
 *
 * Provides an easy way to dynamically load/unload feature modules
 * and track which features are currently enabled.
 */

// Register available features
const AVAILABLE_FEATURES = {
  'weather-analytics': {
    file: './weather-analytics-dashboard.js',
    description: 'Advanced weather data visualization with trend analysis',
    category: 'analytics'
  },
  'historical-weather': {
    file: './historical-weather.md',
    description: '5-year historical weather averages with peak comparisons',
    category: 'reference'
  },
  'route-difficulty': {
    file: './route-difficulty-correlation.js',
    description: 'Route difficulty analysis and alternative peak suggestions',
    category: 'safety'
  },
  'gear-scenario': {
    file: './gear-scenario-calculator.js',
    description: 'Gear weight calculator with weather scenarios',
    category: 'planning'
  },
  'safety-alerts': {
    file: './safety-alerts-system.js',
    description: 'Real-time weather-based safety warnings and alerts',
    category: 'safety'
  },
  'trip-coordination': {
    file: './trip-party-coordination.js',
    description: 'Group trip planning and coordination checklists',
    category: 'social'
  },
  'trip-history': {
    file: './trip-history-tracker.js',
    description: 'Trip logging with statistics and analytics',
    category: 'analytics'
  },
  'photo-gallery': {
    file: './photo-gallery.js',
    description: 'Interactive photo albums with geolocation tagging',
    category: 'documentation'
  },
  'accessibility': {
    file: './accessibility-ux-enhancements.js',
    description: 'Accessibility enhancements with keyboard navigation',
    category: 'a11y'
  }
};

// Feature state management
const FeatureLoader = (function() {
  const loadedFeatures = new Set();
  let initialized = false;

  /**
   * Load a feature module
   */
  async function load(featureName) {
    if (!AVAILABLE_FEATURES[featureName]) {
      console.warn(`Feature "${featureName}" not found in available features list`);
      return null;
    }

    if (loadedFeatures.has(featureName)) {
      console.log(`Feature "${featureName}" is already loaded`);
      return AVAILABLE_FEATURES[featureName];
    }

    const config = AVAILABLE_FEATURES[featureName];

    try {
      // Load the feature module dynamically
      await import(config.file);

      loadedFeatures.add(featureName);
      console.log(`✓ Loaded feature: ${config.description}`);

      return config;
    } catch (error) {
      console.error(`✗ Failed to load feature "${featureName}":`, error);
      throw error;
    }
  }

  /**
   * Load multiple features
   */
  async function loadAll(except = []) {
    const featuresToLoad = Object.keys(AVAILABLE_FEATURES).filter(f => !except.includes(f));

    console.log(`Loading ${featuresToLoad.length} features...`);

    try {
      await Promise.all(featuresToLoad.map(featureName => load(featureName)));
      return {
        loaded: Array.from(loadedFeatures),
        total: AVAILABLE_FEATURES.length
      };
    } catch (error) {
      console.error('Failed to load one or more features:', error);
      throw error;
    }
  }

  /**
   * Unload a feature (removes from tracking, actual cleanup is handled by the module itself)
   */
  function unload(featureName) {
    if (!loadedFeatures.has(featureName)) {
      console.log(`Feature "${featureName}" was not loaded`);
      return false;
    }

    loadedFeatures.delete(featureName);
    console.log(`✓ Unloaded feature: ${featureName}`);
    return true;
  }

  /**
   * Toggle a feature's loading state
   */
  async function toggle(featureName) {
    if (loadedFeatures.has(featureName)) {
      unload(featureName);
    } else {
      await load(featureName);
    }

    return {
      loaded: loadedFeatures.has(featureName),
      name: featureName
    };
  }

  /**
   * Check if a feature is currently loaded
   */
  function isLoaded(featureName) {
    return loadedFeatures.has(featureName);
  }

  /**
   * Get list of all loaded features
   */
  function getLoaded() {
    return Array.from(loadedFeatures).map(name => ({
      name,
      config: AVAILABLE_FEATURES[name]
    }));
  }

  /**
   * Initialize feature loader (optional setup)
   */
  function init(config = {}) {
    if (initialized) return;

    // Optionally check for existing loaded modules from direct imports
    const scripts = document.getElementsByTagName('script');
    Array.from(scripts).forEach(script => {
      if (script.type === 'module' && script.src) {
        // Could parse feature names from src URLs here if needed
      }
    });

    initialized = true;
    console.log('Feature Loader initialized');
  }

  /**
   * Clear all loaded features (useful for testing)
   */
  function clear() {
    loadedFeatures.clear();
    console.log('All features cleared');
  }

  /**
   * Feature status reporting
   */
  async function getStatus() {
    const status = {
      totalAvailable: Object.keys(AVAILABLE_FEATURES).length,
      loadedCount: loadedFeatures.size,
      features: {}
    };

    for (const [name, config] of Object.entries(AVAILABLE_FEATURES)) {
      status.features[name] = {
        name,
        description: config.description,
        category: config.category,
        loaded: loadedFeatures.has(name)
      };
    }

    return status;
  }

  /**
   * Create a control panel for feature management (debug/testing)
   */
  function createControlPanel(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return null;

    let html = `
      <div style="padding: 12px; background: var(--secondary); border-radius: 8px;">
        <h4 style="margin: 0 0 8px 0;">Feature Controls</h4>
        <div style="display: flex; flex-direction: column; gap: 6px;">
    `;

    for (const [name, config] of Object.entries(AVAILABLE_FEATURES)) {
      const isLoaded = loadedFeatures.has(name);
      html += `
        <label style="font-size: 12px; display: flex; align-items: center; gap: 8px;">
          <input type="checkbox"
                 ${isLoaded ? 'checked' : ''}
                 onchange="FeatureLoader.toggle('${name}')">
          ${config.description}
        </label>
      `;
    }

    html += '</div></div>';
    container.innerHTML = html;
    return container.firstElementChild;
  }

  // Public API
  return {
    load,
    loadAll,
    unload,
    toggle,
    isLoaded,
    getLoaded,
    init,
    clear,
    getStatus,
    createControlPanel
  };
})();

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
  module.exports = FeatureLoader;
}

// Make available globally when in browser context
if (typeof window !== 'undefined') {
  window.FeatureLoader = FeatureLoader;
}

// Self-initialize if needed
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    FeatureLoader.init();

    // Log available features
    console.log('Feature Loader initialized with', Object.keys(AVAILABLE_FEATURES).length, 'features');
    console.table(
      Object.entries(AVAILABLE_FEATURES).map(([name, config]) => ({
        Name: name,
        Description: config.description,
        Category: config.category
      }))
    );
  });
}
