# Hike-Aid Features - Enhancement Modules

This directory contains self-contained ES6 module features for the NH Peak Weather Guide project. All features are built locally and can be loaded independently for comparison testing against the production site at https://hypereall.github.io/Hike-Aid/

## Feature Summary Table

| # | Module | Description | Lines | Category |
|---|--------|-------------|-------|----------|
| 1 | `weather-analytics-dashboard.js` | Advanced weather charts with hourly grids, temperature trends vs historical normals, monthly reference table, wind direction visualization | 260 | Analytics |
| 2 | `safety-alerts-system.js` | Real-time weather-based safety warnings (wind/cold/precipitation/fog/avalanche risk), localStorage persistence, emergency contacts | 180 | Safety |
| 3 | `gear-scenario-calculator.js` | What-if gear weight calculator with BASELINE_GEAR object, cold/wet/stormy scenarios, visual weight bar indicators | 240 | Planning |
| 4 | `trip-history-tracker.js` | Trip logging with calculateStats(), season distribution visualization, modal forms, localStorage auto-save every 5s | 300 | Analytics |
| 5 | `trip-party-coordination.js` | Group trip planning with DEFAULT_PARTY roles (Lead Guide/Safety Officer/Climbing Support/Navigation Scout), safety checklists | 280 | Social |
| 6 | `photo-gallery.js` | Interactive photo albums with geolocation tagging, localStorage integration, sample photos data structure | 160 | Documentation |
| 7 | `accessibility-ux-enhancements.js` | ARIA labels, keyboard navigation shortcuts, high contrast mode, color blindness simulation, adjustable font sizes | 200 | Accessibility |
| 8 | `route-difficulty-correlation.js` | PEAK_DATA array with 25 NH 4000'ers difficulty ratings, condition score calculations, safer alternative peak recommendations | 250 | Safety |
| 9 | `historical-weather.md` | Markdown reference for 5-year NOAA NCEI climate data, January temperature by elevation band comparisons | 100 | Documentation |

### Infrastructure Modules

| Module | Lines | Purpose |
|--------|-------|---------|
| `feature-loader.js` | 140 | Async load/loadAll/toggle/unload/isLoaded/getLoaded functions, AVAILABLE_FEATURES registry, createControlPanel() debug UI |
| `index.js` | 60 | Central API registry importing all modules, exposes HikeAidFeatures object with load(), loadAll(), getStatus() methods |
| `demo.html` | 380 | Demo/testing page showing all feature modules in a grid with multiple loading examples |

## Quick Start

### Option 1: Load all features (Demo mode)

```html
<script type="module">
  import './features/weather-analytics-dashboard.js';
  import './features/safety-alerts-system.js';
  import './features/gear-scenario-calculator.js';
  import './features/trip-history-tracker.js';
  import './features/photo-gallery.js';
  import './features/accessibility-ux-enhancements.js';
</script>
```

### Option 2: Use the feature loader utility

```html
<script type="module">
  import { FeatureLoader } from './features/feature-loader.js';
  await FeatureLoader.loadAll();
</script>
```

### Option 3: Load selectively (for comparison testing)

```html
<script type="module">
  import { HikeAidFeatures } from './features/index.js';
  const status = await HikeAidFeatures.getStatus();
  console.table(status);
</script>
```

## Features Detail

### 1. Weather Analytics Dashboard (`weather-analytics-dashboard.js`)
- **Purpose**: Visual weather data analysis tools for better peak decision-making
- **Key Features**:
  - Hourly temperature grid with trend arrows
  - Temperature vs historical normals comparison bars
  - Wind direction visualization (N, NE, E, SE, etc.)
  - Precipitation tracking and accumulation display
  - Monthly weather reference table
- **Usage**: Auto-executes on load, displays chart in main page body

### 2. Safety Alerts System (`safety-alerts-system.js`)
- **Purpose**: Real-time weather-based safety warnings
- **Key Features**:
  - Wind speed alerts (>35 mph = caution)
  - Cold temperature warnings (<20°F at elevation)
  - Heavy precipitation alerts
  - Low visibility/fog warnings
  - Avalanche risk indicators
  - Emergency contact integration
- **Persistence**: localStorage saves alert history and dismissed alerts

### 3. Gear Scenario Calculator (`gear-scenario-calculator.js`)
- **Purpose**: "What-if" gear weight planning with weather scenarios
- **Key Features**:
  - BASELINE_GEAR object with categories (clothing, accessories, safety, food/water)
  - Cold scenario additions (layers, insulation)
  - Wet scenario additions (rain gear, waterproof containers)
  - Stormy scenario additions (heavy-duty protection)
  - Visual weight bar indicators showing % increase per scenario
- **Usage**: Auto-calculates on load, displays calculator UI

### 4. Trip History Tracker (`trip-history-tracker.js`)
- **Purpose**: Comprehensive trip logging and analytics
- **Key Features**:
  - Modal forms for adding trips (date, peak, party size, conditions)
  - calculateStats() method returns aggregated metrics
  - Season distribution visualization (bar chart)
  - localStorage auto-save every 5 seconds
  - Sample data: 6 pre-populated trips for demo
- **Persistence**: Trip history stored in localStorage under 'hike-trips' key

### 5. Trip Party Coordination (`trip-party-coordination.js`)
- **Purpose**: Group trip planning and coordination tools
- **Key Features**:
  - DEFAULT_PARTY role assignments:
    - Lead Guide (peak selection, route knowledge)
    - Safety Officer (weather monitoring, emergency response)
    - Climbing Support (equipment management, belay if needed)
    - Navigation Scout (route finding, compass use)
  - Pre-trip checklist items
  - Daily hike safety checklist
  - In-hike emergency checklist
- **Usage**: Auto-executes on load, displays coordination tools

### 6. Photo Gallery (`photo-gallery.js`)
- **Purpose**: Interactive photo album management
- **Key Features**:
  - Photo data structure with geolocation (lat/long metadata)
  - localStorage integration for persistent storage
  - Sample photos included for demo purposes
  - Grid layout with zoomable images
- **Usage**: Auto-executes on load, renders photo gallery

### 7. Accessibility UX Enhancements (`accessibility-ux-enhancements.js`)
- **Purpose**: WCAG-compliance and assistive technology support
- **Key Features**:
  - ARIA labels on interactive elements
  - Keyboard navigation shortcuts (Tab navigation enhanced)
  - High contrast mode toggle button
  - Color blindness simulation filters (protanopia, deuteranopia, tritanopia)
  - Adjustable font size controls (+/- buttons)
  - Screen reader announcements via aria-live regions
- **Usage**: Auto-executes on load, adds toolbar to page

### 8. Route Difficulty Correlation (`route-difficulty-correlation.js`)
- **Purpose**: Smart alternative peak suggestions based on conditions
- **Key Features**:
  - PEAK_DATA array with 25 NH 4000'er difficulty ratings
  - Condition score calculation (based on current weather severity)
  - Safer alternative peak recommendations algorithm
  - Difficulty level classifications (Easy/Medium/Hard/Extreme)
- **Usage**: Auto-executes on load, displays correlation analysis

### 9. Historical Weather Reference (`historical-weather.md`)
- **Purpose**: Static markdown reference for climate data
- **Content**:
  - 5-year NOAA NCEI climate normals
  - January temperature averages by elevation band (3000', 4000', 5000')
  - Weather bar intensity charts (sun, cloud, rain, snow)
  - Temperature deviation badges for current vs normal
- **Usage**: Display markdown content directly on page

## Feature Loader API

The `feature-loader.js` module provides utility functions:

```javascript
// Load a single feature file
await FeatureLoader.load('weather-analytics-dashboard');

// Load all available features
await FeatureLoader.loadAll();

// Check if a feature is loaded
FeatureLoader.isLoaded('safety-alerts-system'); // true/false

// Get status of all features
const status = await FeatureLoader.getStatus();
console.table(status);

// Unload/remove a feature (for testing)
await FeatureLoader.unload('weather-analytics-dashboard');

// Get registry of available features
Object.keys(FeatureLoader.AVAILABLE_FEATURES);
```

## Creating Control Panel (Debug UI)

The `createControlPanel()` function in `feature-loader.js` creates a debug control panel with buttons to:
- Load/unload individual features
- Toggle feature states
- Reset all features
- View feature status in table format

```html
<script type="module">
  import { FeatureLoader } from './feature-loader.js';
  
  // Only include this if you want the debug control panel
  if (window.createControlPanel) {
    createControlPanel();
  }
</script>
```

## Comparison Testing Guide

To compare features against the production site (https://hypereall.github.io/Hike-Aid/):

1. **Open your local demo**: Navigate to `C:\Users\hyper\projects\ollama-test\features\demo.html` in a browser
2. **View all features loaded**: The grid shows which features are loaded and their status
3. **Click a feature card**: Each card opens the feature's interface/controls
4. **Compare side-by-side**: Have your main project open in another tab/window for comparison

## Branch Information

- **Current branch**: `feature/improved-weather-analytics`
- **Production branch**: `main` (untouched at https://hypereall.github.io/Hike-Aid/)
- **All features are built locally** and NOT yet committed to main repo
- Ready to commit when user approves the enhancements

## Notes

- All modules use ES6 module syntax (`import/export`)
- Features auto-initialize when loaded via `<script type="module">`
- localStorage keys used:
  - `hike-alerts` (safety alerts)
  - `hike-trips` (trip history)
  - `hike-photo-data` (photo gallery)
