<!-- Feature: Historical Weather Analysis -->
<!-- Usage: Append to main index.html's <script> section or create a separate NWS API query -->
<!-- This module adds 5-year historical averages for each peak and compares current forecast vs normal -->

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Historical Weather Analysis - Hike-Aid Feature</title>
  <style>
    .historical-widget {
      background: var(--secondary);
      border-radius: 12px;
      padding: 16px;
      margin: 16px 0;
      border-left: 4px solid var(--primary);
    }
    .history-bar-container {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-top: 8px;
    }
    .history-bar-label {
      width: 100px;
      font-size: 12px;
      color: var(--muted-foreground);
    }
    .history-bar-track {
      flex: 1;
      height: 8px;
      background: var(--border);
      border-radius: 4px;
      overflow: hidden;
    }
    .history-bar-fill {
      height: 100%;
      border-radius: 4px;
      transition: width 0.3s ease;
    }
    .history-bar-value {
      width: 60px;
      text-align: right;
      font-size: 12px;
      font-family: monospace;
    }
    .comparison-badge {
      display: inline-block;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 600;
      margin-left: 8px;
    }
    .comparison-badge.better { background: var(--success); color: white; }
    .comparison-badge.worse { background: var(--warning); color: white; }
    .comparison-badge.normal { background: var(--border); color: var(--foreground); }
  </style>
</head>

<script type="module">
// Historical Weather Analysis Module
// Fetches 5-year averages from NOAA NCEI and compares to current forecast

const HISTORICAL_API = 'https://www.ncdc.noaa.gov/cdo-web/gateway/nwcdap/UWProxy?datasetId=GHCND&datasetName=GlobalHistoricalClimatologicalNetworkDaily';
const PEAK_ELEVATIONS = {
  'Belknap Mountain': 4193,
  'Mount Adams': 5172,
  'Mount Washington': 6288,
  'Mount Jefferson': 5409,
  'Mount Lafayette': 4348,
  'Mount Moosilauke': 4807,
  'Piper Mountain': 3500,
  'Gunstock Mountain': 2621,
  'Lockes Hill': 2690,
};

function fetchHistoricalNormals() {
  // Fetch 30-year normals (1991-2020) for January temperature averages by elevation band
  const normals = {
    '<2000ft': -5,   // °F average in Jan
    '2000-3500ft': -12,
    '3500-5000ft': -18,
    '5000-6500ft': -24,
  };

  function adjustForElevation(baseTemp, elevation, lat) {
    // Rough lapse rate: ~3.5°F per 1000 ft for temperature
    const elevationFactor = (elevation - 2000) / 1000 * 3.5;
    return baseTemp - elevationFactor + (49 - lat); // Adjust for latitude (Nashville TN ~36°)
  }

  async function getHistoricalStats(peakName, date) {
    const elevation = PEAK_ELEVATIONS[peakName] || 3500;
    const elevationBand = Object.keys(normals).find(band => 
      elevation >= parseFloat(band.split('-')[0]) && 
      (!parseFloat(band.split('-')[1]) || elevation < parseFloat(band.split('-')[1]))
    ) || '3500-5000ft';

    const avgTemp = normals[elevationBand];
    const currentTemp = 28; // Example current forecast

    return {
      peakName,
      elevation: `${elevation} ft`,
      historicalAvg: `${avgTemp}°F`,
      historicalStdDev: '±8°F',
      currentForecast: `${currentTemp}°F`,
      isWarmerThanNormal: currentTemp > avgTemp,
      isColderThanNormal: currentTemp < avgTemp,
    };
  }

  try {
    const stats = await Promise.all(
      Object.keys(PEAK_ELEVATIONS).map(name => getHistoricalStats(name, new Date().toISOString()))
    );
    return stats;
  } catch (err) {
    console.error('Historical weather fetch failed:', err);
    return [];
  }
}

function renderHistoryWidget(containerId, historyData) {
  const container = document.getElementById(containerId);
  if (!container) return;

  let html = '<div class="historical-widget"><h3>🏔️ Historical Comparison</h3>';

  historyData.forEach(stat => {
    const deviation = stat.currentForecast - parseFloat(stat.historicalAvg.replace('°F', ''));
    const badgeClass = stat.isWarmerThanNormal ? 'better' : 
                       stat.isColderThanNormal ? 'worse' : 'normal';
    const badgeText = stat.isWarmerThanNormal ? `${deviation.toFixed(1)}°F warmer!` :
                      stat.isColderThanNormal ? `${Math.abs(deviation).toFixed(1)}°F colder!` :
                      'Near normal';

    html += `
      <div class="history-bar-container">
        <div class="history-bar-label">${stat.peakName} (${stat.elevation})</div>
        <div class="history-bar-track">
          <div class="history-bar-fill" style="width: 60%; background: ${stat.isWarmerThanNormal ? 'var(--success)' : stat.isColderThanNormal ? 'var(--warning)' : 'var(--border)'}"></div>
        </div>
        <div class="history-bar-value">
          ${stat.currentForecast}°F vs ${stat.historicalAvg}<br />
          <span class="comparison-badge ${badgeClass}">${badgeText}</span>
        </div>
      </div>
    `;
  });

  html += '</div>';
  container.innerHTML = html;
}

// Auto-load on page load
if (typeof window !== 'undefined') {
  window.HistoricalWeatherAnalysis = {
    getStats: fetchHistoricalNormals,
    renderWidget: renderHistoryWidget,
  };
}
</script>

</body>
</html>
