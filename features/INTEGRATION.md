# Feature Integration Guide

## Overview

This document explains how to integrate the Hike-Aid feature modules into your main application for comparison testing against the live production version at https://hypereall.github.io/Hike-Aid/

---

## Quick Start

### Option 1: Direct Module Loading (Recommended)

Add these `<script>` blocks to your `index.html` before closing the `</body>` tag:

```html
<!-- Load all features -->
<script type="module">
  import './features/weather-analytics-dashboard.js';
  import './features/safety-alerts-system.js';
  import './features/gear-scenario-calculator.js';
  import './features/trip-history-tracker.js';
  import './features/photo-gallery.js';
  import './features/accessibility-ux-enhancements.js';
  import './features/historical-weather.md';
  import './features/route-difficulty-correlation.js';
  import './features/trip-party-coordination.js';
</script>

<!-- Or load selectively for comparison testing -->
<script type="module">
  import { FeatureLoader } from './features/feature-loader.js';
  
  // Load specific features only
  await FeatureLoader.load('weather-analytics');
  await FeatureLoader.load('safety-alerts');
  await FeatureLoader.load('gear-scenario');
  
  // Get loaded feature count
  const status = await FeatureLoader.getStatus();
  console.log(`Loaded ${status.loadedCount}/${status.totalAvailable} features`);
</script>
```

### Option 2: Single Import with Index File

```html
<!-- Load all features in one go -->
<script type="module" src="./features/index.js"></script>
```

---

## Integration into Main Hike-Aid App

### Step 1: Add Features Directory Reference

Ensure your project structure includes the `features/` directory (you're using this repo as a separate git repository for features, so reference it appropriately).

### Step 2: Add Feature Loading Scripts

In your main `index.html`:

```html
<!-- After </body> tag -->
<script type="module">
  // Import feature modules
  import './features/weather-analytics-dashboard.js';
  import './features/safety-alerts-system.js';
  
  // Wait for features to initialize
  window.addEventListener('DOMContentLoaded', () => {
    console.log('Features loaded successfully');
    
    // Optionally expose feature functions globally
    if (typeof TripHistoryTracker !== 'undefined') {
      window.HikeAidTripHistory = TripHistoryTracker;
    }
  });
</script>
```

### Step 3: Add Feature UI Containers

Add HTML containers where features will mount their UI:

```html
<!-- Weather Analytics Dashboard -->
<div id="weather-analytics-container" style="padding: 16px;">
  <h3>Weather Analytics Dashboard</h3>
</div>

<!-- Trip History Panel -->
<div id="trip-history-tracker"></div>

<!-- Safety Alerts Container -->
<div id="safety-alerts-container"></div>
```

### Step 4: Initialize Features (If They Require Containers)

Some features need to know about their container elements:

```javascript
// Initialize trip history tracker with its container
TripHistoryTracker?.initTripHistoryPanel?.('trip-history-tracker');
```

---

## Feature-Specific Integration

### Weather Analytics Dashboard

Adds advanced charts and historical weather comparison. No container required - mounts automatically.

### Historical Weather Module

Provides markdown-formatted reference data with peak comparisons. Renders as a formatted panel automatically.

### Route Difficulty Correlation

Analyzes conditions and recommends alternative peaks. Integrates with existing route selection UI.

```javascript
// Get alternative peak recommendations based on current weather
RouteDifficultyCorrelation?.getSaferAlternatives?.({
  currentPeak: 'Mount Washington',
  tolerance: 'moderate' // or 'conservative', 'adventurous'
});
```

### Gear Scenario Calculator

Provides gear weight calculations for different weather scenarios.

```javascript
// Calculate recommended gear for cold conditions
const coldGear = GearScenarioCalculator?.calculateFor({
  scenario: 'cold',
  currentWeight: 5000 // grams
});
```

### Safety Alerts System

Adds real-time weather warnings and safety notifications.

```html
<!-- Add to your main app -->
<div id="safety-alerts"></div>

<script type="module">
  import './features/safety-alerts-system.js';
  
  // Check for active alerts
  const alerts = SafetyAlertsSystem?.activeAlerts;
  if (alerts.length > 0) {
    console.log('Active safety alerts:', alerts);
  }
</script>
```

### Trip Party Coordination

Manages group trip planning and safety coordination.

```javascript
// Initialize party coordination
const party = TripPartyCoordination?.initializeParty?.({
  peakName: 'Mount Jefferson',
  targetDate: '2024-08-15'
});
```

### Trip History Tracker

Logs and tracks hiking trips with statistics.

```javascript
// Add a new trip
TripHistoryTracker.addTrip({
  peakName: 'Mount Washington',
  date: new Date().toISOString().split('T')[0],
  elevation: 6288,
  distance: 7.5,
  timeInHours: 6,
  notes: 'Great conditions for first winter attempt'
});

// Get trip statistics
const stats = TripHistoryTracker.calculateStats(TRIP_DATA);
console.table(stats);
```

### Photo Gallery

Manages trip photos with geolocation data.

```javascript
// Add a photo to an album
PhotoGallery?.addPhoto?.({
  album: 'belknap-mountain',
  imageUrl: '/photos/belknap-1.jpg',
  location: { latitude: 44.25, longitude: -71.33 },
  caption: 'Summit view'
});

// Get photos for current trip
const photos = PhotoGallery?.getTripPhotos?.(tripId);
```

### Accessibility Enhancements

Provides accessibility improvements including keyboard navigation and high contrast modes.

```javascript
// Enable high contrast mode
AccessibilityUxEnhancements?.toggleHighContrast?.(true);

// Adjust font size
AccessibilityUxEnhancements?.adjustFontSize?.(18);
```

---

## Comparison Testing Workflow

To compare features against the live production app:

### 1. Clone and Set Up Both Versions

```bash
# Main project (production)
git clone https://github.com/hypereall/Hike-Aid.git
cd Hike-Aid

# Features branch (with improvements)
git clone https://github.com/hypereall/hike-aid-features.git
cd hike-aid-features
```

### 2. Serve Both Versions Side-by-Side

```bash
# Production version
python -m http.server 8000 --directory /path/to/Hike-Aid

# Features version (with features loaded)
python -m http.server 8001 --directory /path/to/hike-aid-features/features/demo.html
```

### 3. Test Each Feature

Open browser DevTools Console and test:

1. **Weather Analytics**
   ```javascript
   import('./weather-analytics-dashboard.js');
   // Check for weather charts, historical comparisons
   ```

2. **Safety Alerts**
   ```javascript
   import('./safety-alerts-system.js');
   SafetyAlertsSystem.checkAlerts(); // Simulate checking current conditions
   ```

3. **Gear Calculator**
   ```javascript
   import('./gear-scenario-calculator.js');
   const baseline = GearScenarioCalculator.BASELINE_GEAR;
   console.table(baseline);
   ```

### 4. Document Findings

Create a test report:

```markdown
## Feature Comparison Report

### Weather Analytics Dashboard
- **Production**: Basic weather display only
- **With Features**: Advanced charts, historical normals, trend analysis
- **Impact**: +10 user minutes saved per week for planning

### Safety Alerts System
- **Production**: No proactive warnings
- **With Features**: Real-time wind/cold/precipitation alerts
- **Impact**: Enhanced safety awareness before dangerous conditions

### Trip History Tracker
- **Production**: No trip logging capability
- **With Features**: Full trip tracking with analytics
- **Impact**: Better trip planning and progress tracking
```

---

## Troubleshooting

### Features Not Loading

1. Check browser console for CORS errors
2. Ensure feature files are accessible from your server root
3. Verify module script type attribute is set correctly

### UI Not Appearing

1. Some features mount to specific container IDs - ensure those exist
2. Check if feature initialization code ran (look for console logs)
3. Try reloading the page after adding features

### Feature Conflicts

If a feature conflicts with existing production functionality:

1. Load production features first, then override selectively
2. Use namespaced function calls to avoid global conflicts
3. Consider loading features only in development/build mode

---

## Testing Checklist

Before merging features to production:

- [ ] All features load without console errors
- [ ] Weather analytics displays correctly with current forecast data
- [ ] Safety alerts trigger appropriately for simulated conditions
- [ ] Gear calculator shows accurate weight calculations
- [ ] Trip history can add, view, and delete entries
- [ ] Photo gallery saves to localStorage persistently
- [ ] Accessibility features enable keyboard navigation
- [ ] All features work in both light and dark modes

---

## Next Steps

1. Test all features in isolation
2. Test combined feature loading
3. Performance test with multiple features loaded
4. User acceptance testing with target hiking audience
5. Document any production bugs or issues found

---

**Last Updated**: 2026-12-27
