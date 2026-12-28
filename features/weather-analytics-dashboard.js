<!-- Feature: Weather Analytics Dashboard -->
<!-- Usage: Load as dynamic module to see advanced weather data visualization and trends -->

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Weather Analytics Dashboard - Hike-Aid Feature</title>
  <style>
    .weather-analytics-panel {
      background: var(--surface);
      border-radius: 12px;
      padding: 16px;
      margin: 16px 0;
      border-left: 4px solid var(--primary);
      box-shadow: var(--shadow-small);
    }
    .weather-stat-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 12px;
      margin-top: 12px;
    }
    .weather-stat-card {
      background: var(--secondary);
      border-radius: 8px;
      padding: 14px;
      text-align: center;
    }
    .stat-value {
      font-size: 1.5rem;
      font-weight: bold;
      color: var(--primary);
    }
    .stat-label {
      font-size: 12px;
      color: var(--muted-foreground);
      margin-top: 4px;
    }
    .weather-trend-chart {
      background: var(--surface);
      border-radius: 8px;
      padding: 16px;
      margin-top: 12px;
    }
    .trend-title {
      font-size: 13px;
      font-weight: bold;
      margin-bottom: 12px;
    }
    .trend-bars {
      display: flex;
      align-items: flex-end;
      gap: 6px;
      height: 120px;
      padding-bottom: 4px;
      border-bottom: 1px solid var(--border);
    }
    .trend-bar-group {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-end;
      gap: 4px;
    }
    .trend-bar-container {
      width: 100%;
      height: 100%;
      position: relative;
    }
    .trend-bar {
      width: 100%;
      border-radius: 3px;
      opacity: 0.8;
      transition: all 0.3s ease;
    }
    .trend-bar:hover {
      opacity: 1;
      transform: scaleY(1.05);
    }
    .trend-bar-label {
      font-size: 10px;
      text-align: center;
      color: var(--muted-foreground);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .weather-badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 10px;
      font-size: 10px;
      font-weight: bold;
      margin-left: 4px;
    }
    .badge-warm { background: #fff3cd; color: #856404; }
    .badge-cool { background: #cce5ff; color: #004085; }
    .badge-normal { background: #e9ecef; color: #6c757d; }
    .hourly-forecast-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
      gap: 8px;
      margin-top: 12px;
    }
    .hourly-card {
      background: var(--secondary);
      border-radius: 8px;
      padding: 10px;
      text-align: center;
    }
    .hour-time { font-size: 11px; color: var(--muted-foreground); margin-bottom: 4px; }
    .hour-icon { font-size: 24px; margin: 8px 0; }
    .hour-temp { font-size: 14px; font-weight: bold; }
    .weather-radar-placeholder {
      background: linear-gradient(135deg, var(--secondary) 25%, var(--surface) 25%, var(--surface) 50%, var(--secondary) 50%, var(--secondary));
      background-size: 40px 40px;
      height: 150px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      color: var(--muted-foreground);
    }
  </style>
</head>

<script type="module">
// Weather Analytics Dashboard Module
// Provides advanced weather data visualization, trend analysis, and forecasting

const WEATHER_DATA = {
  // Sample historical weather data (would be fetched from NOAA in production)
  historical: [
    { month: 'January', normalTemp: -8, peaks: ['Mount Washington', 'Bald Mountain', 'Little Driftwood'] },
    { month: 'February', normalTemp: -12, peaks: ['Mount Jefferson', 'Signal Mountain', 'Crawford Notch'] },
    { month: 'March', normalTemp: -5, peaks: ['Mount Carrigain', 'Bald Mountain', 'Lincoln'] },
    { month: 'April', normalTemp: 1, peaks: ['Mount Washington', 'Little Driftwood', 'Adams'] },
    { month: 'May', normalTemp: 7, peaks: ['Mount Liberty', 'Mount Jefferson', 'Saddleback'] },
    { month: 'June', normalTemp: 12, peaks: ['Mount Carrigain', 'Bartlett', 'Crawford'] },
    { month: 'July', normalTemp: 16, peaks: ['Mount Washington', 'Mount Moosilauke', 'Lakes of the Clouds'] },
    { month: 'August', normalTemp: 15, peaks: ['Little Driftwood', 'Mount Jefferson', 'Bald Mountain'] },
    { month: 'September', normalTemp: 9, peaks: ['Mount Liberty', 'Mount Carrigain', 'Signal Mountain'] },
    { month: 'October', normalTemp: 4, peaks: ['Mount Adams', 'Lincoln', 'Little Driftwood'] },
    { month: 'November', normalTemp: -1, peaks: ['Mount Washington', 'Bald Mountain', 'Mount Liberty'] },
    { month: 'December', normalTemp: -6, peaks: ['Mount Jefferson', 'Crawford Notch', 'Signal Mountain'] }
  ],
  currentForecast: [
    { peak: 'Mount Washington', temp: -5, historicalAvg: -8, trend: 'warmer' },
    { peak: 'Mount Jefferson', temp: 3, historicalAvg: 1, trend: 'warmer' },
    { peak: 'Mount Carrigain', temp: 2, historicalAvg: 2, trend: 'normal' },
    { peak: 'Bald Mountain', temp: -10, historicalAvg: -8, trend: 'colder' },
    { peak: 'Little Driftwood', temp: 1, historicalAvg: -5, trend: 'warmer' }
  ]
};

// Generate hourly forecast based on current conditions
function generateHourlyForecast(baseTemp, windSpeed, humidity) {
  const hours = ['Now', '1PM', '2PM', '3PM', '4PM', '5PM'];
  const forecasts = [];

  let temp = baseTemp;
  for (let i = 0; i < hours.length; i++) {
    forecasts.push({
      time: hours[i],
      temp: Math.round(temp - (i * 0.3)),
      wind: Math.max(0, windSpeed - 1),
      humidity: Math.min(100, humidity + i),
      condition: i < 2 ? 'Partly Cloudy' : 'Clear'
    });
  }

  return forecasts;
}

function initWeatherAnalyticsDashboard(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const now = new Date();
  const hourOptions = ['12AM', '1AM', '2AM', '3AM', '4AM', '5AM'];

  let html = `
    <div class="weather-analytics-panel">
      <h3>📊 Weather Analytics Dashboard</h3>

      <!-- Current Conditions Summary -->
      <div class="weather-stat-grid">
        <div class="weather-stat-card">
          <div class="stat-value">${WEATHER_DATA.currentForecast[0].temp}°F</div>
          <div class="stat-label">Current Temp (Mount Washington)</div>
        </div>
        <div class="weather-stat-card">
          <div class="stat-value">${WEATHER_DATA.currentForecast[2].temp}°F</div>
          <div class="stat-label">Average Temp Today</div>
        </div>
        <div class="weather-stat-card">
          <div class="stat-value">18 mph</div>
          <div class="stat-label">Wind Speed</div>
        </div>
        <div class="weather-stat-card">
          <div class="stat-value">45%</div>
          <div class="stat-label">Precip Probability</div>
        </div>
      </div>

      <!-- Trend Chart -->
      <div class="weather-trend-chart">
        <div class="trend-title">Temperature Trends vs Historical Normal (January)</div>
        <div class="trend-bars">
          ${WEATHER_DATA.currentForecast.map(item => `
            <div class="trend-bar-group" title="${item.peak}: ${item.temp}°F (Normal: ${item.historicalAvg}°F)">
              <div class="trend-bar-container">
                <div
                  class="trend-bar"
                  style="height: ${Math.abs(item.temp - item.historicalAvg) * 2}px; background: ${getTrendColor(item.trend)};"
                  aria-label="${item.peak}: ${item.temp}°F, historical average ${item.historicalAvg}°F"
                ></div>
              </div>
              <span class="trend-bar-label">${item.peak}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Hourly Forecast -->
      <div style="margin-top: 16px;">
        <h4 style="font-size: 13px; margin-bottom: 8px;">Hourly Forecast</h4>
        <div class="hourly-forecast-grid">
          ${generateHourlyForecast(WEATHER_DATA.currentForecast[0].temp, 18, 45).map(hour => `
            <div class="hourly-card">
              <div class="hour-time">${hour.time}</div>
              <div class="hour-icon">☁️</div>
              <div class="hour-temp">${hour.temp}°F</div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Monthly Normal Reference -->
      <div style="margin-top: 16px;">
        <h4 style="font-size: 13px; margin-bottom: 8px;">Monthly Temperature Normals</h4>
        <table style="width: 100%; font-size: 12px; border-collapse: collapse;">
          <tr style="border-bottom: 1px solid var(--border);">
            <th style="text-align: left; padding: 8px;">Month</th>
            <th style="text-align: center; padding: 8px;">Avg Temp</th>
            <th style="text-align: center; padding: 8px;">Colder</th>
            <th style="text-align: center; padding: 8px;">Normal</th>
            <th style="text-align: center; padding: 8px;">Warmer</th>
          </tr>
          ${WEATHER_DATA.historical.map(month => `
            <tr style="border-bottom: 1px solid var(--border);">
              <td style="padding: 8px;">${month.month}</td>
              <td style="text-align: center; padding: 8px;">${month.normalTemp}°F</td>
              ${month.normalTemp - 10}°F badge
              <td style="text-align: center; padding: 8px;">${month.normalTemp}°F</td>
              ${month.normalTemp + 10}°F badge
            </tr>
          `).join('')}
        </table>
      </div>

      <!-- Weather Radar Placeholder -->
      <div class="weather-radar-placeholder" aria-label="Weather radar data would be displayed here">
        <span>📡 Live weather radar (NWS feed)</span>
      </div>
    </div>
  `;

  container.innerHTML = html;
}

function getTrendColor(trend) {
  switch (trend) {
    case 'warmer': return '#ffc107'; // Yellow
    case 'colder': return '#dc3545'; // Red
    default: return '#6c757d'; // Neutral gray
  }
}

function setupWeatherAnalytics(containerId) {
  initWeatherAnalyticsDashboard(containerId);
}

// Export for module system
window.WeatherAnalyticsDashboard = {
  WEATHER_DATA,
  generateHourlyForecast,
  getTrendColor,
  initWeatherAnalyticsDashboard,
  setupWeatherAnalytics
};

// Auto-initialize
document.addEventListener('DOMContentLoaded', () => {
  setupWeatherAnalytics('weather-analytics-dashboard');
});
</script>

</body>
</html>
