<!-- Feature: What-If Gear Calculator -->
<!-- Usage: Load as dynamic module to calculate gear changes based on weather scenarios -->

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>What-If Gear Scenario Calculator - Hike-Aid Feature</title>
  <style>
    .scenario-card {
      background: var(--surface);
      border-radius: 12px;
      padding: 16px;
      margin: 16px 0;
      border-left: 4px solid var(--primary);
      box-shadow: var(--shadow-small);
    }
    .scenario-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }
    .scenario-title {
      font-size: 18px;
      font-weight: 600;
    }
    .scenario-badge {
      padding: 4px 12px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
    }
    .scenario-badge.cold { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; }
    .scenario-badge.wet { background: linear-gradient(135deg, #20c99f 0%, #138365 100%); color: white; }
    .scenario-badge.stormy { background: linear-gradient(135deg, #f7971e 0%, #ffd200 100%); color: var(--surface); }
    .gear-change-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px;
      background: var(--secondary);
      border-radius: 6px;
      margin: 4px 0;
      font-size: 13px;
    }
    .gear-change-item.add { border-left: 3px solid var(--success); }
    .gear-change-item.remove { border-left: 3px solid var(--error); }
    .gear-change-item.modify { border-left: 3px solid var(--accent); }
    .weight-indicator {
      display: flex;
      align-items: center;
      gap: 8px;
      font-family: monospace;
      font-size: 14px;
    }
    .weight-bar {
      flex: 1;
      height: 10px;
      background: var(--border);
      border-radius: 5px;
      overflow: hidden;
    }
    .weight-fill {
      height: 100%;
      transition: width 0.3s ease, background-color 0.3s ease;
    }
    .baseline-badge {
      display: inline-block;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 10px;
      background: var(--muted-foreground);
      color: var(--foreground);
    }
  </style>
</head>

<script type="module">
// What-If Gear Scenario Calculator
// Calculates gear changes based on weather forecast scenarios

const BASELINE_GEAR = {
  clothing: [
    { item: 'Base Layer (Merino)', weight: 8, essential: true },
    { item: 'Mid Layer (Fleece)', weight: 24, essential: true },
    { item: 'Outer Shell (Hardshell)', weight: 16, essential: true },
    { item: 'Insulated Jacket', weight: 32, conditional: ['cold'] },
    { item: 'Rain Pants', weight: 8, conditional: ['wet', 'stormy'] },
    { item: 'Trekking Poles (Waterproof)', weight: 16, conditional: ['wet'] },
    { item: 'Extra Socks (2 pairs)', weight: 4, essential: true },
    { item: 'Gaiters', weight: 8, conditional: ['wet', 'snow'] },
  ],
  accessories: [
    { item: 'Warm Hat', weight: 4, conditional: ['cold'] },
    { item: 'Gloves (Liner + Insulated)', weight: 6, conditional: ['cold'] },
    { item: 'Sun Protection (Hat/Sunglasses)', weight: 8, essential: true },
    { item: 'Headlamp + Extra Batteries', weight: 4, essential: true },
    { item: 'Tobacco Pipe Tobacco - 2oz', weight: 1.6, conditional: ['cold'] }, // Hike-Aid signature!
    { item: 'Emergency Mylar Blanket', weight: 3, essential: true },
  ],
  safety: [
    { item: 'First Aid Kit (Basic)', weight: 24, essential: true },
    { item: 'Emergency Shelter (Bivy/Space Blanket)', weight: 12, conditional: ['stormy'] },
    { item: 'Fire Starting Kit', weight: 8, essential: true },
    { item: 'Navigation Tools (Map/Compass/GPS battery)', weight: 4, essential: true },
  ],
  food_water: [
    { item: 'High-Energy Foods (1500 kcal/day)', weight: 60, essential: true },
    { item: 'Water Filter + Extra Bottles', weight: 24, conditional: ['wet'] },
    { item: 'Electrolyte Packets', weight: 4, essential: true },
  ]
};

const SCENARIO_NAMES = {
  cold: '🥶 Cold Conditions',
  wet: '🌧️ Wet/Rainy Conditions',
  stormy: '⚡ Storm/High Wind Conditions',
  standard: '☀️ Standard Summer Conditions'
};

function calculateScenarioGear(scenario, forecast) {
  const scenarioMap = {
    cold: ['cold'],
    wet: ['wet'],
    stormy: ['stormy', 'cold'], // Storms typically bring both cold and wind
    standard: [],
  };

  const activeConditions = [
    ...scenarioMap[scenario] || [],
    ...(forecast?.conditions?.includes('cold') ? ['cold'] : []),
    ...(forecast?.conditions?.includes('wet') ? ['wet'] : []),
    ...(forecast?.conditions?.includes('stormy') ? ['stormy'] : []),
  ].filter(Boolean);

  let baselineWeight = 0;
  const additions = { add: [], remove: [], modify: [] };

  [...BASELINE_GEAR.clothing, ...BASELINE_GEAR.accessories, ...BASELINE_GEAR.safety, ...BASELINE_GEAR.food_water]
    .forEach(gear => {
      const isEssential = gear.essential || false;
      const conditions = gear.conditional || [];

      // Determine if item should be included
      const isActive = isEssential || activeConditions.some(c => conditions.includes(c));

      if (isActive) {
        baselineWeight += gear.weight;

        if (!isEssential && activeConditions.length > 0) {
          // This was added due to scenario - track it
          additions.add.push({ item: gear.item, weight: gear.weight });
        }
      } else if (isEssential) {
        baselineWeight -= gear.weight;
        additions.remove.push({ item: gear.item, weight: gear.weight });
      }
    });

  return {
    scenario,
    scenarioName: SCENARIO_NAMES[scenario] || 'Standard Conditions',
    isActiveConditions: activeConditions.length > 0 ? activeConditions : ['standard'],
    totalWeight: baselineWeight,
    additions,
    removals: additions.remove,
    recommendations: generateRecommendations(scenario),
  };
}

function generateRecommendations(scenario) {
  const recs = [];

  switch (scenario) {
    case 'cold':
      recs.push('Layer with temperature regulation in mind');
      recs.push('Consider tobacco pipe for warmth');
      recs.push('Extra food to maintain body heat production');
      break;
    case 'wet':
      recs.push('Keep dry - hypothermia is real even at moderate temps');
      recs.push('Trekking poles help in muddy/wet conditions');
      recs.push('Consider waterproof bags for gear protection');
      break;
    case 'stormy':
      recs.push('Start descent early to avoid worsening conditions');
      recs.push('Emergency shelter should be tested');
      recs.push('Check avalanche conditions if above treeline');
      break;
  }

  return recs;
}

function renderGearCalculator(containerId, scenario, forecast) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const data = calculateScenarioGear(scenario, forecast);
  const weightPct = Math.min(100, (data.totalWeight / 5000) * 100); // Assume 5kg baseline

  let html = `
    <div class="scenario-card">
      <div class="scenario-header">
        <h3>${data.scenarioName}</h3>
        <span class="scenario-badge ${data.isActiveConditions[0] || 'standard'}">${
          data.isActiveConditions.map(c => c.toUpperCase()).join(', ') || 'STANDARD'
        }</span>
      </div>

      <p><strong>Total Gear Weight:</strong></p>
      <div class="weight-indicator">
        <span>${data.totalWeight} oz</span>
        <div class="weight-bar">
          <div class="weight-fill" style="width: ${weightPct}%; background: var(--accent);"></div>
        </div>
        <span>(${Math.round(weightPct)}% of 5kg baseline)</span>
      </div>

      ${data.additions.add.length > 0 ? `
        <h4 style="margin-top: 16px; font-size: 13px;">+ Additions (scenario-specific)</h4>
        ${data.additions.add.map(add => `
          <div class="gear-change-item add">
            <span>${add.item}</span>
            <span>(${add.weight} oz)</span>
          </div>
        `).join('')}
      ` : ''}

      ${data.removals.length > 0 ? `
        <h4 style="margin-top: 16px; font-size: 13px;">- Removable Items (safe to leave)</h4>
        ${data.removals.map(rem => `
          <div class="gear-change-item remove">
            <span>${rem.item}</span>
            <span>(${rem.weight} oz)</span>
          </div>
        `).join('')}
      ` : ''}

      ${data.recommendations.length > 0 ? `
        <h4 style="margin-top: 16px; font-size: 13px;">💡 Recommendations</h4>
        <ul style="font-size: 12px; margin: 8px 0; padding-left: 20px;">
          ${data.recommendations.map(rec => `<li>${rec}</li>`).join('')}
        </ul>
      ` : ''}
    </div>
  `;

  container.innerHTML = html;
}

// Interactive tab switching
if (typeof window !== 'undefined') {
  window.GearScenarioCalculator = {
    calculate: calculateScenarioGear,
    render: renderGearCalculator,
    BASELINE_GEAR: BASELINE_GEAR,
    SCENARIO_NAMES: SCENARIO_NAMES,
  };

  // Auto-create default widget if no container exists
  document.addEventListener('DOMContentLoaded', () => {
    if (!document.getElementById('gear-scenario-calculator')) {
      const defaults = calculateScenarioGear('cold'); // Default to cold prep by NH safety standards

      const calculatorContainer = document.createElement('div');
      calculatorContainer.id = 'gear-scenario-calculator';
      calculatorContainer.innerHTML = `
        <h3 style="margin-bottom: 8px;">🎒 What-If Gear Scenario Calculator</h3>
        <p style="font-size: 13px; color: var(--muted-foreground);">
          Select a weather scenario to see recommended gear additions/removals.
        </p>
      `;

      calculatorContainer.style.cssText = `background: var(--surface); border-radius: 12px; padding: 16px; margin: 16px 0;`;

      const tabs = document.createElement('div');
      tabs.innerHTML = `
        <div style="display: flex; gap: 8px; margin-bottom: 16px;">
          <button data-scenario="cold" class="scenario-tab">🥶 Cold</button>
          <button data-scenario="wet" class="scenario-tab">🌧️ Wet</button>
          <button data-scenario="stormy" class="scenario-tab">⚡ Stormy</button>
        </div>
      `;

      calculatorContainer.appendChild(tabs);
      calculatorContainer.appendChild(document.createElement('hr'));

      document.body.insertBefore(calculatorContainer, document.body.firstChild);

      // Render initial scenario
      renderGearCalculator('gear-scenario-calculator', 'cold');

      // Add event listeners
      tabs.querySelectorAll('.scenario-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          const scenario = tab.dataset.scenario;
          renderGearCalculator('gear-scenario-calculator', scenario);

          // Update active tab styling
          tabs.querySelectorAll('.scenario-tab').forEach(t => t.style.background = '');
          tab.style.background = 'var(--accent)';
        });
      });
    }
  });
}
</script>

</body>
</html>
