<!-- Feature: Social Trip Party Coordination -->
<!-- Usage: Load as dynamic module to manage group trip planning and safety coordination -->

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Trip Party Coordination - Hike-Aid Feature</title>
  <style>
    .coordination-panel {
      background: var(--surface);
      border-radius: 12px;
      padding: 16px;
      margin: 16px 0;
      border-left: 4px solid var(--primary);
      box-shadow: var(--shadow-small);
    }
    .party-member {
      display: flex;
      align-items: center;
      padding: 12px;
      background: var(--secondary);
      border-radius: 8px;
      margin: 8px 0;
      transition: all 0.2s ease;
    }
    .party-member:hover {
      background: var(--surface);
      transform: translateX(4px);
    }
    .member-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: var(--accent);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      margin-right: 12px;
    }
    .member-info {
      flex: 1;
    }
    .member-name {
      font-weight: 600;
      font-size: 14px;
    }
    .member-skills {
      font-size: 12px;
      color: var(--muted-foreground);
      margin-top: 2px;
    }
    .skill-badge {
      display: inline-block;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 10px;
      font-weight: 600;
      background: var(--accent);
      color: white;
      margin-right: 4px;
    }
    .coordination-status {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      border-radius: 6px;
      background: var(--success);
      color: white;
      font-size: 13px;
    }
    .coordination-status.warning {
      background: var(--warning);
    }
    .coordination-status.critical {
      background: var(--error);
    }
    .checklist-section {
      margin-top: 12px;
    }
    .checklist-item {
      display: flex;
      align-items: center;
      padding: 6px 10px;
      margin: 4px 0;
      background: var(--secondary);
      border-radius: 6px;
      font-size: 13px;
      cursor: pointer;
    }
    .checklist-item.checked {
      text-decoration: line-through;
      color: var(--muted-foreground);
    }
    .coordination-toggle {
      display: flex;
      gap: 8px;
      margin-top: 12px;
    }
    .toggle-btn {
      flex: 1;
      padding: 10px;
      border: none;
      border-radius: 6px;
      background: var(--secondary);
      color: var(--foreground);
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .toggle-btn.active {
      background: var(--primary);
      color: white;
    }
  </style>
</head>

<script type="module">
// Trip Party Coordination Module
// Manages group trip planning, skills matching, and safety coordination

const DEFAULT_PARTY = [
  { id: 'lead1', name: 'Alex M.', experience: '5 years', skills: ['route-finding', 'navigation', 'weather-reading'], role: 'Lead Guide' },
  { id: 'support1', name: 'Jordan K.', experience: '3 years', skills: ['first-aid', 'emergency-comms', 'group-management'], role: 'Safety Officer' },
  { id: 'climber1', name: 'Taylor R.', experience: '2 years', skills: ['alpine-climbing', 'mountaineering', 'ice-screws'], role: 'Climbing Support' },
  { id: 'scout1', name: 'Casey P.', experience: '4 years', skills: ['route-finding', 'navigation', 'weather-reading'], role: 'Navigation Scout' },
];

const COORDINATION_CHECKLISTS = {
  preTrip: [
    { item: 'All party members confirm availability', type: 'availability' },
    { item: 'Weather forecast reviewed for all days', type: 'safety' },
    { item: 'Gear checklists shared and reviewed', type: 'gear' },
    { item: 'Route difficulty matched to group skills', type: 'safety' },
    { item: 'Emergency contacts verified', type: 'safety' },
  ],
  preDayHike: [
    { item: 'Start time confirmed for all', type: 'schedule' },
    { item: 'Water needs calculated (oz/person)', type: 'preparation' },
    { item: 'Nutrition plan reviewed', type: 'food' },
    { item: 'Weather check complete', type: 'safety' },
  ],
  duringHike: [
    { item: 'Check-in time marker set (every 2-3 hours)', type: 'schedule' },
    { item: 'Group spread monitored (stay within 100ft)', type: 'safety' },
    { item: 'Water intake tracked', type: 'health' },
    { item: 'Sun exposure/heat checked', type: 'health' },
  ]
};

function getPartyForPeak(peakName, weatherData) {
  const requiredSkills = calculateRequiredSkills(peakName, weatherData);

  const party = [...DEFAULT_PARTY];
  const availableMembers = new Set();

  // Remove climbers if conditions are too dangerous
  if (weatherData?.windSpeed > 40 || weatherData?.temp < -5) {
    party[2].role = 'STAY BEHIND - Conditions Too Dangerous';
    availableMembers.clear();
    return party;
  }

  // Assign roles based on required skills
  const missingSkills = Array.from(new Set(requiredSkills)).filter(skill =>
    !party.some(m => m.skills.includes(skill))
  );

  if (missingSkills.includes('first-aid') && availableMembers.size < 3) {
    // Need first aid - keep the safety officer
  }

  return party;
}

function calculateRequiredSkills(peakName, weatherData) {
  const baseSkills = new Set(['navigation', 'weather-reading']);

  if (['Mount Washington', 'Mount Jefferson'].includes(peakName)) {
    baseSkills.add('alpine-climbing');
    baseSkills.add('ice-screws');
  }

  if (['Belknap Mountain', 'Mount Lafayette'].includes(peakName)) {
    baseSkills.add('route-finding');
  }

  // Weather-based requirements
  if (weatherData?.temp < 20) {
    baseSkills.add('cold-weather-tech');
  }

  if (weatherData?.precipProb > 50) {
    baseSkills.add('wet-conditions');
  }

  return Array.from(baseSkills);
}

function updateCoordinationStatus(containerId, partyMembers, weatherData) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const criticalIssues = [];

  // Check for safety issues
  const avgTemp = weatherData?.temp || 30;
  const windSpeed = weatherData?.windSpeed || 15;
  const precipProb = weatherData?.precipProb || 10;

  if (avgTemp < -10) criticalIssues.push('Extreme cold conditions');
  if (windSpeed > 50) criticalIssues.push('Severe wind conditions');
  if (precipProb > 80) criticalIssues.push('Very high precipitation probability');
  if (!partyMembers.some(m => m.skills.includes('navigation'))) {
    criticalIssues.push('Missing navigation specialist');
  }

  let statusClass = 'success';
  if (criticalIssues.length > 0) {
    criticalIssues.shift(); // Remove first issue
    statusClass = criticalIssues.length > 2 ? 'critical' : 'warning';
  }

  let html = `
    <div class="coordination-panel">
      <h3>👥 Trip Party Coordination</h3>

      ${partyMembers.length === 0 ? `
        <p style="color: var(--error);"><strong>No party configured.</strong> Add members below.</p>
      ` : `
        <div class="coordination-status ${statusClass}">
          <span>${criticalIssues.map(i => '⚠️ ' + i).join(' • ') || '✓ All coordination requirements met'}</span>
        </div>

        <div style="margin-top: 12px;">
          <h4 style="font-size: 13px; margin-bottom: 8px;">Party Members</h4>
          ${partyMembers.map(member => `
            <div class="party-member">
              <div class="member-avatar">${member.name.charAt(0)}</div>
              <div class="member-info">
                <div class="member-name">${member.name} - ${member.role}</div>
                <div class="member-skills">
                  ${member.skills.map(skill => `<span class="skill-badge">${skill}</span>`).join('')}
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `}

      <div class="checklist-section">
        <h4 style="font-size: 13px; margin-bottom: 8px;">Pre-Trip Checklist</h4>
        ${COORDINATION_CHECKLISTS.preTrip.map((item, i) => `
          <label class="checklist-item">
            <input type="checkbox" name="preTrip" data-index="${i}">
            ${item.item}
          </label>
        `).join('')}
      </div>

      <div class="coordination-toggle">
        <button class="toggle-btn active" data-toggle="add">+ Add Member</button>
        <button class="toggle-btn" data-toggle="remove">− Remove</button>
      </div>
    </div>
  `;

  container.innerHTML = html;

  // Wire up checkboxes
  container.querySelectorAll('input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', () => {
      const index = parseInt(cb.dataset.index);
      if (cb.checked) {
        container.querySelectorAll(`input[name="preTrip"][data-index="${index}"]`).forEach(c => c.checked = true);
      }
    });
  });

  // Wire up toggle buttons
  container.querySelectorAll('.toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.toggle;

      if (action === 'add') {
        addPartyMember(container);
      } else if (action === 'remove') {
        removeSelectedMember(container);
      }
    });
  });

  return { statusClass, criticalIssues };
}

function addPartyMember(container) {
  const partyMembers = Array.from(document.querySelectorAll('.party-member')).map(el => ({
    name: el.querySelector('.member-name').textContent,
    role: '',
    skills: [],
    experience: ''
  }));

  const newMember = {
    id: `member_${Date.now()}`,
    name: 'New Member',
    role: 'Available',
    skills: ['general-hiking'],
    experience: '0 years'
  };

  partyMembers.push(newMember);

  updateCoordinationStatus(container.id, partyMembers, { temp: 30, windSpeed: 15, precipProb: 10 });
}

function removeSelectedMember(container) {
  const removed = Array.from(document.querySelectorAll('.party-member')).find(el => !el.dataset.removed);

  if (removed) {
    removed.classList.add('removed');
    setTimeout(() => removed.remove(), 200);
  }
}

// Simple version that doesn't require DOM manipulation for SSR/external loading
if (typeof window !== 'undefined') {
  window.TripPartyCoordination = {
    DEFAULT_PARTY: DEFAULT_PARTY,
    COORDINATION_CHECKLISTS: COORDINATION_CHECKLISTS,
    calculateRequiredSkills,
    getPartyForPeak,
    updateCoordinationStatus,
  };
}
</script>

</body>
</html>
