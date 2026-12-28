/**
 * Features Index
 *
 * Central registry for all available Hike-Aid feature modules.
 * Use this file to discover and load features programmatically.
 */

import { FeatureLoader } from './feature-loader.js';

// Import all feature modules (they execute their initialization code)
import './weather-analytics-dashboard.js';
import './route-difficulty-correlation.js';
import './gear-scenario-calculator.js';
// import './safety-alerts-system.js'; // TODO: enable when ready
import './trip-party-coordination.js';
import './trip-history-tracker.js';
import './photo-gallery.js';
import './accessibility-ux-enhancements.js';

// Expose feature loader globally for easy access
window.HikeAidFeatures = {
  FeatureLoader,
  AVAILABLE_FEATURES: Object.fromEntries(
    Object.entries({
      'weather-analytics-dashboard': { file: './weather-analytics-dashboard.js' },
      'historical-weather': { file: './historical-weather.md' },
      'route-difficulty-correlation': { file: './route-difficulty-correlation.js' },
      'gear-scenario-calculator': { file: './gear-scenario-calculator.js' },
      'safety-alerts-system': { file: './safety-alerts-system.js' },
      'trip-party-coordination': { file: './trip-party-coordination.js' },
      'trip-history-tracker': { file: './trip-history-tracker.js' },
      'photo-gallery': { file: './photo-gallery.js' },
      'accessibility-ux-enhancements': { file: './accessibility-ux-enhancements.js' }
    })
  ),

  /**
   * Load specific features by name
   */
  load(featureName) {
    return FeatureLoader.load(featureName);
  },

  /**
   * Load all features except specified ones (for selective testing)
   */
  loadAll(except = []) {
    return FeatureLoader.loadAll(except);
  },

  /**
   * Get status of all features
   */
  getStatus() {
    return FeatureLoader.getStatus();
  },

  /**
   * Initialize feature loader (called automatically on module load)
   */
  init() {
    FeatureLoader.init();
  }
};

// Log features loaded
console.log('Hike-Aid Features Index initialized');
console.log(`Total features available: ${Object.keys(HikeAidFeatures.AVAILABLE_FEATURES).length}`);

// Create debug panel if container exists
document.addEventListener('DOMContentLoaded', () => {
  const debugPanel = document.getElementById('hikeaid-feature-debug-panel');
  if (debugPanel) {
    try {
      const controlPanel = HikeAidFeatures.FeatureLoader.createControlPanel('hikeaid-feature-debug-panel-container');
      if (controlPanel) {
        debugPanel.appendChild(controlPanel);
        console.log('Feature debug panel attached');
      }
    } catch (err) {
      console.warn('Could not attach feature debug panel:', err);
    }
  }
});

export default HikeAidFeatures;
