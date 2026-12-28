<!-- Feature: Route Difficulty + Condition Correlation -->
<!-- Usage: Load as dynamic module to suggest alternative peaks based on forecast conditions -->

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Route Difficulty Correlation - Hike-Aid Feature</title>
  <style>
    .correlation-panel {
      background: var(--secondary);
      border-radius: 12px;
      padding: 16px;
      margin: 16px 0;
      border-left: 4px solid var(--primary);
    }
    .alternative-peaks-list {
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .alternative-peak-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: var(--surface);
      border-radius: 8px;
      padding: 12px;
      margin: 8px 0;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .alternative-peak-item:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-medium);
    }
    .difficulty-indicator {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
    }
    .difficulty-indicator.easy { background: var(--success); color: white; }
    .difficulty-indicator.moderate { background: var(--accent); color: var(--surface); }
    .difficulty-indicator.hard { background: var(--warning); color: var(--surface); }
    .difficulty-indicator.expert { background: var(--error); color: white; }
    .condition-badge {
      display: inline-flex;
      align-items: center;
      padding: 4px 10px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 600;
      background: var(--accent);
      color: white;
    }
    .condition-badge.safe { background: var(--success); }
    .condition-badge.moderate { background: var(--warning); }
    .condition-badge.danger { background: var(--error); }
  </style>
</head>

<script type="module">
// Route Difficulty Correlation Module
// Analyzes forecast conditions and suggests safer/easier alternative peaks

const PEAK_DATA = [
  { name: 'Belknap Mountain', elevation: 4193, difficulty: 'moderate', typicalTime: '5-7 hours',
    exposure: 'high', avalancheRisk: 'medium', windExposure: 'very high' },
  { name: 'Mount Adams', elevation: 5172, difficulty: 'hard', typicalTime: '4-6 hours',
    exposure: 'moderate', avalancheRisk: 'low', windExposure: 'high' },
  { name: 'Mount Washington', elevation: 6288, difficulty: 'expert', typicalTime: '3-5 hours',
    exposure: 'extreme', avalancheRisk: 'medium', windExposure: 'extreme' },
  { name: 'Mount Jefferson', elevation: 5409, difficulty: 'hard', typicalTime: '5-7 hours',
    exposure: 'moderate', avalancheRisk: 'low', windExposure: 'high' },
  { name: 'Mount Lafayette', elevation: 4348, difficulty: 'moderate', typicalTime: '4-6 hours',
    exposure: 'high', avalancheRisk: 'medium', windExposure: 'very high' },
  { name: 'Mount Moosilauke', elevation: 4807, difficulty: 'moderate', typicalTime: '5-7 hours',
    exposure: 'moderate', avalancheRisk: 'medium', windExposure: 'high' },
  { name: 'Piper Mountain', elevation: 3500, difficulty: 'easy', typicalTime: '2.5-4 hours',
    exposure: 'low', avalancheRisk: 'none', windExposure: 'moderate' },
  { name: 'Gunstock Mountain', elevation: 2621, difficulty: 'easy', typicalTime: '3-4 hours',
    exposure: 'low', avalancheRisk: 'none', windExposure: 'moderate' },
  { name: 'Lockes Hill', elevation: 2690, difficulty: 'easy', typicalTime: '2-3 hours',
    exposure: 'low', avalancheRisk: 'none', windExposure: 'moderate' },
];

const CONDITION_THRESHOLDS = {
  temperature: {
    safeMin: 20,   // °F - below this increases freeze risk
    moderateMin: 10,
    dangerMin: 32, // Ice formation threshold
  },
  windSpeed: {
    safeMax: 25,   // mph - above this increases exposure risk
    moderateMax: 35,
    dangerMax: 50, // Severe weather threshold
  },
  precipProb: {
    safeMax: 20,   // % - rain/snow reduces safety
    moderateMax: 40,
    dangerMax: 60,
  }
};

function calculateConditionScore(peak, forecast) {
  const temp = forecast.temp || 30;
  const wind = forecast.windSpeed || 15;
  const precip = forecast.precipProb || 10;

  let score = 100; // Start with perfect score

  // Temperature penalties
  if (temp < CONDITION_THRESHOLDS.temperature.dangerMin) score -= 25;
  else if (temp < CONDITION_THRESHOLDS.temperature.moderateMin) score -= 15;
  else if (temp < CONDITION_THRESHOLDS.temperature.safeMin) score -= 5;

  // Wind penalties
  if (wind > CONDITION_THRESHOLDS.windSpeed.dangerMax) score -= 30;
  else if (wind > CONDITION_THRESHOLDS.windSpeed.moderateMax) score -= 20;
  else if (wind > CONDITION_THRESHOLDS.windSpeed.safeMax) score -= 10;

  // Precip penalties
  if (precip > CONDITION_THRESHOLDS.precipProb.dangerMax) score -= 30;
  else if (precip > CONDITION_THRESHOLDS.precipProb.moderateMax) score -= 20;
  else if (precip > CONDITION_THRESHOLDS.precipProb.safeMax) score -= 10;

  return Math.max(0, score);
}

function getRecommendedAlternatives(targetPeak, forecast, currentConditionsScore) {
  const recommended = [];

  // Skip peaks with significantly higher difficulty than target
  const maxSafeDifficultty =
    PEAK_DATA.find(p => p.name === targetPeak)?.difficulty || 'moderate';

  for (const peak of PEAK_DATA) {
    if (peak.name === targetPeak) continue;

    const conditionScore = calculateConditionScore(peak, forecast);
    const isSafe = conditionScore >= currentConditionsScore * 0.8;

    // Recommend peaks that are safer given current conditions
    if (isSafe && peak.difficulty <= maxSafeDifficultty) {
      recommended.push({
        ...peak,
        conditionScore: conditionScore,
        reason: getRecommendationReason(peak, forecast),
      });
    }
  }

  // Sort by condition score (safest first)
  return recommended.sort((a, b) => b.conditionScore - a.conditionScore);
}

function getRecommendationReason(peak, forecast) {
  const temp = forecast.temp || 30;
  const wind = forecast.windSpeed || 15;

  if (temp < 20 && peak.difficulty === 'easy') {
    return 'More comfortable temperature for lower elevation';
  }
  if (wind > 35 && (peak.exposure === 'low' || peak.exposure === 'moderate')) {
    return 'Less wind exposure than current target';
  }

  return `Good conditions for ${peak.difficulty} route`;
}

function renderCorrelationPanel(containerId, targetPeak, forecast) {
  const container = document.getElementById(containerId);
  if (!container || !targetPeak) return;

  const alternatives = getRecommendedAlternatives(targetPeak, forecast, 70);

  let html = '<div class="correlation-panel"><h3>🔄 Alternative Peak Suggestions</h3>';

  if (alternatives.length === 0) {
    html += '<p>All other peaks would be less safe than your target under current conditions.</p>';
  } else {
    html += '<ul class="alternative-peaks-list">';

    alternatives.forEach(alt => {
      const badgeText = alt.difficulty.toUpperCase();
      const badgeClass = alt.difficulty;

      html += `
        <li class="alternative-peak-item">
          <div>
            <strong>${alt.name}</strong><br />
            <small>Elevation: ${alt.elevation} ft | ${alt.typicalTime}</small>
          </div>
          <div style="text-align: right;">
            <span class="difficulty-indicator ${badgeClass}">${badgeText}</span>
          </div>
        </li>
      `;
    });

    html += '</ul>';
  }

  html += '</div>';
  container.innerHTML = html;
}

// Auto-load on page load
if (typeof window !== 'undefined') {
  window.RouteDifficultyCorrelation = {
    calculateScore: calculateConditionScore,
    getAlternatives: getRecommendedAlternatives,
    renderPanel: renderCorrelationPanel,
    PEAK_DATA: PEAK_DATA,
  };
}
</script>

</body>
</html>
