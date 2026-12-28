<!-- Feature: Safety Alerts System -->
<!-- Usage: Load as dynamic module to get real-time weather-based safety warnings -->

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Safety Alerts System - Hike-Aid Feature</title>
  <style>
    .safety-alerts-panel {
      background: var(--surface);
      border-radius: 12px;
      padding: 16px;
      margin: 16px 0;
      border-left: 4px solid var(--warning);
      box-shadow: var(--shadow-small);
    }
    .alert-banner {
      position: fixed;
      top: 12px;
      right: 12px;
      left: 12px;
      padding: 14px 18px;
      border-radius: 8px;
      box-shadow: var(--shadow-lg);
      z-index: 10000;
      display: flex;
      align-items: start;
      gap: 12px;
      animation: slideIn 0.3s ease-out;
    }
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    .alert-close {
      margin-left: auto;
      background: none;
      border: none;
      color: inherit;
      cursor: pointer;
      font-size: 20px;
      line-height: 1;
    }
    .alert-icon {
      flex-shrink: 0;
      font-size: 24px;
    }
    .alert-content {
      flex: 1;
    }
    .alert-title {
      font-weight: bold;
      margin-bottom: 4px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .alert-timer {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 10px;
      font-size: 11px;
      font-family: monospace;
      background: rgba(0,0,0,0.1);
    }
    .critical-alert {
      background: #fff3cd;
      border-color: var(--warning);
      color: #856404;
    }
    .warning-alert {
      background: #d1ecf1;
      border-color: var(--info);
      color: #0c5460;
    }
    .info-alert {
      background: #cce5ff;
      border-color: #b8a9dd;
      color: #004085;
    }
    .advisory-alert {
      background: #e2e3e5;
      border-color: var(--info);
      color: #383d41;
    }
    .safety-checklist {
      margin-top: 12px;
      padding: 12px;
      background: var(--secondary);
      border-radius: 8px;
    }
    .checklist-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 0;
      font-size: 13px;
    }
    .checklist-checkbox {
      width: 18px;
      height: 18px;
      accent-color: var(--success);
    }
    .alert-conditions-table {
      width: 100%;
      font-size: 12px;
      margin-top: 12px;
      border-collapse: collapse;
    }
    .alert-conditions-table th,
    .alert-conditions-table td {
      padding: 6px 8px;
      text-align: left;
      border-bottom: 1px solid var(--border);
    }
    .alert-conditions-table th {
      font-weight: bold;
      color: var(--muted-foreground);
    }
    .condition-indicator {
      display: inline-block;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      margin-right: 6px;
    }
    .indicator-safe { background: var(--success); }
    .indicator-warning { background: var(--warning); }
    .indicator-danger { background: #dc3545; }
  </style>
</head>

<script type="module">
// Safety Alerts System Module
// Provides real-time weather-based safety warnings and alert management

const SAFETY_CONDITIONS = {
  windDanger: { maxSpeed: 45, alertLevel: 'critical' },   // >45mph - immediate danger
  windWarning: { minSpeed: 30, maxSpeed: 45, alertLevel: 'warning' },
  precipStorm: { minProbability: 70, alertLevel: 'critical' }, // >70% chance of storm
  precipHeavy: { minProbability: 50, alertLevel: 'warning' }, // >50% chance of rain/snow
  tempFreezingDanger: { maxTemp: -10, alertLevel: 'warning' },   // <-10°F - severe cold
  avalancheRisk: { highChance: true, alertLevel: 'critical' },
  fogVisibility: { maxMiles: 1/5280 * 1609, alertLevel: 'warning' } // < 1 mile visibility
};

const ALERT_MESSAGES = {
  critical: [
    '🚨 CRITICAL ALERT: Severe weather conditions detected!',
    '⚠️ WARNING: Dangerous wind speeds approaching - prepare for evacuation if needed',
    '❄️ SEVERE COLD WARNING: Life-threatening temperatures below -15°F',
    '🌩️ STORM APPROACHING: Heavy precipitation expected within 2 hours'
  ],
  warning: [
    '⚠️ SAFETY ALERT: Elevated wind speeds detected (30-45 mph)',
    '🌨️ COLD WARNING: Temperatures dropping below freezing',
    '🌫️ REDUCED VISIBILITY: Fog conditions - exercise caution on exposed ridges'
  ],
  info: [
    'ℹ️ INFORMATION: Weather conditions changing slightly',
    '📊 WEATHER UPDATE: Current conditions summary'
  ],
  advisory: [
    '💡 ADVICE: Consider checking weather before heading out',
    '📋 SAFETY REMINDER: Carry appropriate gear for current conditions'
  ]
};

// Simulated weather data (would be real-time in production)
let currentWeather = {
  windSpeed: 22,      // mph
  precipProbability: 15, // %
  temperature: 8,     // °F
  visibilityMiles: 3.2,
  avalancheRiskLevel: 'moderate',
  stormDistanceMiles: null // null = no storm approaching
};

// Alert management
let activeAlerts = [];
let alertTimerId = null;

function createAlert(message, type, conditions = {}) {
  const isCritical = SAFETY_CONDITIONS.windDanger.maxSpeed > currentWeather.windSpeed;
  let alertConfig = {};

  // Check various conditions
  if (currentWeather.windSpeed >= SAFETY_CONDITIONS.windDanger.maxSpeed) {
    alertConfig = { message: ALERT_MESSAGES.critical[1], type: 'critical', icon: '🚨' };
  } else if (currentWeather.windSpeed >= SAFETY_CONDITIONS.windWarning.minSpeed) {
    alertConfig = { message: ALERT_MESSAGES.warning[0], type: 'warning', icon: '⚠️' };
  } else if (currentWeather.precipProbability >= SAFETY_CONDITIONS.precipStorm.minProbability) {
    alertConfig = { message: ALERT_MESSAGES.critical[3], type: 'critical', icon: '🌩️' };
  } else if (currentWeather.temperature <= SAFETY_CONDITIONS.tempFreezingDanger.maxTemp) {
    alertConfig = { message: ALERT_MESSAGES.warning[1], type: 'warning', icon: '❄️' };
  } else if (currentWeather.visibilityMiles < SAFETY_CONDITIONS.fogVisibility.maxMiles) {
    alertConfig = { message: ALERT_MESSAGES.warning[2], type: 'warning', icon: '🌫️' };
  }

  // Create advisory for moderate conditions
  if (!alertConfig.message && currentWeather.windSpeed > 15 || currentWeather.precipProbability > 30) {
    alertConfig = { message: ALERT_MESSAGES.advisory[0], type: 'advisory', icon: '💡' };
  }

  return alertConfig;
}

function getSafetyStatus() {
  const statuses = [];

  // Wind status
  if (currentWeather.windSpeed >= 45) {
    statuses.push({ name: 'Wind Speed', value: `${currentWeather.windSpeed} mph`, status: 'danger' });
  } else if (currentWeather.windSpeed >= 30) {
    statuses.push({ name: 'Wind Speed', value: `${currentWeather.windSpeed} mph`, status: 'warning' });
  } else if (currentWeather.windSpeed > 25) {
    statuses.push({ name: 'Wind Speed', value: `${currentWeather.windSpeed} mph`, status: 'info' });
  }

  // Temperature status
  if (currentWeather.temperature <= -10) {
    statuses.push({ name: 'Temperature', value: `${currentWeather.temperature}°F`, status: 'warning' });
  } else if (currentWeather.temperature < 20) {
    statuses.push({ name: 'Temperature', value: `${currentWeather.temperature}°F`, status: 'info' });
  }

  // Precipitation status
  if (currentWeather.precipProbability >= 70) {
    statuses.push({ name: 'Precip Chance', value: `${currentWeather.precipProbability}%`, status: 'danger' });
  } else if (currentWeather.precipProbability >= 50) {
    statuses.push({ name: 'Precip Chance', value: `${currentWeather.precipProbability}%`, status: 'warning' });
  }

  // Visibility status
  if (currentWeather.visibilityMiles < 1/5280 * 1609) {
    statuses.push({ name: 'Visibility', value: `${currentWeather.visibilityMiles.toFixed(1)} mi`, status: 'warning' });
  }

  return statuses;
}

function initSafetyAlertsSystem(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const statusChecklist = getSafetyStatus();
  let html = `
    <div class="safety-alerts-panel">
      <h3>⚠️ Safety Alerts System</h3>

      <!-- Active Alerts Container -->
      <div id="alerts-container"></div>

      <!-- Current Safety Conditions -->
      ${statusChecklist.length > 0 ? `
        <table class="alert-conditions-table">
          <thead>
            <tr>
              <th>Condition</th>
              <th>Status</th>
              <th>Current Value</th>
            </tr>
          </thead>
          <tbody>
            ${statusChecklist.map(status => `
              <tr>
                <td>${status.name}</td>
                <td style="color: ${getStatusColor(status.status)}; font-weight: bold;">
                  ${getStatusLabel(status.status)}
                </td>
                <td>${status.value}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      ` : '<p style="font-size: 12px; color: var(--muted-foreground); margin-top: 8px;">All conditions within safe parameters.</p>'}

      <!-- Safety Checklist -->
      <div class="safety-checklist">
        <h4 style="font-size: 13px; margin-bottom: 8px;">📋 Pre-Hike Safety Checklist</h4>
        ${[
          { text: 'Check latest weather forecast', checkbox: 'weather' },
          { text: 'Verify avalanche conditions (seasonal)', checkbox: 'avalanche' },
          { text: 'Confirm wind conditions are acceptable', checkbox: 'wind' },
          { text: 'Assess temperature and cold injury risk', checkbox: 'temp' },
          { text: 'Check visibility for route navigation', checkbox: 'visibility' },
          { text: 'Pack appropriate safety gear', checkbox: 'gear' },
          { text: 'Inform someone of your plans', checkbox: 'communication' }
        ].map(item => `
          <label class="checklist-item">
            <input type="checkbox" id="safety-${item.checkbox}" class="checklist-checkbox" />
            <span>${item.text}</span>
          </label>
        `).join('')}
      </div>

      <!-- Emergency Contacts -->
      <details style="margin-top: 12px;">
        <summary style="cursor: pointer; font-size: 13px; color: var(--primary);">Emergency Contacts (?)</summary>
        <div style="font-size: 12px; margin-top: 8px;">
          ${[
            { name: 'NWS Burlington', phone: '800-487-9795' },
            { name: 'Mount Washington Avalanche Center', phone: '603-529-2101' },
            { name: 'Emergency (After-hours)', phone: '911' }
          ].map(contact => `
            <p><strong>${contact.name}:</strong> ${contact.phone}</p>
          `).join('')}
        </div>
      </details>
    </div>
  `;

  container.innerHTML = html;

  // Check for alerts and display them
  checkAndDisplayAlerts();

  // Setup checklist persistence
  const checkboxes = container.querySelectorAll('.checklist-checkbox');
  checkboxes.forEach(cb => {
    cb.addEventListener('change', () => {
      localStorage.setItem(`safety-${cb.id.replace('safety-', '')}`, cb.checked);
    });
  });

  // Load saved checklist state
  Object.keys(LOCAL_STORAGE_CHECKLIST_ITEMS).forEach(key => {
    const checkbox = container.querySelector(`[id="safety-${key}"]`);
    if (checkbox && LOCAL_STORAGE_CHECKLIST_ITEMS[key] !== undefined) {
      checkbox.checked = LOCAL_STORAGE_CHECKLIST_ITEMS[key];
    }
  });

  // Setup alert auto-dismiss timer
  const alertsContainer = document.getElementById('alerts-container');
  if (alertsContainer) {
    setInterval(checkAndDisplayAlerts, 5000); // Check every 5 seconds
  }
}

function checkAndDisplayAlerts() {
  const alertConfig = createAlert(null, null);

  if (!alertConfig.message) return; // No alerts needed

  let containerHTML = document.getElementById('alerts-container');
  if (!containerHTML) return;

  // Create alert element
  const alertEl = document.createElement('div');
  alertEl.className = `alert-banner ${getAlertClassName(alertConfig.type)}`;
  alertEl.innerHTML = `
    <div class="alert-icon">${alertConfig.icon}</div>
    <div class="alert-content">
      <div class="alert-title">${alertConfig.message}</div>
      <span class="alert-timer" id="alert-timer"></span>
    </div>
    <button class="alert-close">&times;</button>
  `;

  // Add close handler
  const closeBtn = alertEl.querySelector('.alert-close');
  closeBtn.addEventListener('click', () => {
    alertEl.remove();
  });

  // Add to container
  containerHTML.appendChild(alertEl);

  // Set up timer (10 seconds default)
  const timerEl = document.getElementById('alert-timer');
  let timeLeft = 10;

  const updateTimer = () => {
    timeLeft--;
    timerEl.textContent = `${timeLeft}s`;

    if (timeLeft <= 0) {
      alertEl.remove();
    } else {
      requestAnimationFrame(updateTimer);
    }
  };

  requestAnimationFrame(updateTimer);
}

function getAlertClassName(type) {
  const classNameMap = {
    critical: 'critical-alert',
    warning: 'warning-alert',
    info: 'info-alert',
    advisory: 'advisory-alert'
  };
  return classNameMap[type] || 'info-alert';
}

function getLabelClass(status) {
  const map = { safe: 'safe', warning: 'warning', danger: 'danger' };
  return map[status] || 'safe';
}

function getStatusColor(status) {
  const colors = { safe: '#28a745', warning: '#ffc107', danger: '#dc3545', info: '#17a2b8' };
  return colors[status] || '#6c757d';
}

function getStatusLabel(status) {
  const labels = { safe: 'OK', warning: '⚠️ Warning', danger: '🚨 Danger', info: 'ℹ️ Info' };
  return labels[status] || status;
}

// Expose to window for external use
window.SafetyAlertsSystem = {
  SAFETY_CONDITIONS,
  ALERT_MESSAGES,
  currentWeather,
  createAlert,
  getSafetyStatus,
  initSafetyAlertsSystem,
  updateWeather: (newWeather) => {
    Object.assign(currentWeather, newWeather);
  },
  setWeatherConditions: (windSpeed, precipProbability, temperature, visibilityMiles, avalancheRiskLevel) => {
    currentWeather.windSpeed = windSpeed;
    currentWeather.precipProbability = precipProbability;
    currentWeather.temperature = temperature;
    currentWeather.visibilityMiles = visibilityMiles;
    currentWeather.avalancheRiskLevel = avalancheRiskLevel;
  }
};

// Auto-initialize
document.addEventListener('DOMContentLoaded', () => {
  initSafetyAlertsSystem('safety-alerts-system');
});
</script>

</body>
</html>
