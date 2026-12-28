<!-- Feature: Trip History Tracker -->
<!-- Usage: Load as dynamic module to view and analyze your hiking trip history -->

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Trip History Tracker - Hike-Aid Feature</title>
  <style>
    .trip-history-panel {
      background: var(--surface);
      border-radius: 12px;
      padding: 16px;
      margin: 16px 0;
      border-left: 4px solid var(--success);
      box-shadow: var(--shadow-small);
    }
    .trip-stats {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
      margin-bottom: 12px;
    }
    .stat-box {
      background: var(--secondary);
      border-radius: 8px;
      padding: 10px;
      text-align: center;
    }
    .stat-number {
      font-size: 1.5rem;
      font-weight: bold;
      color: var(--primary);
    }
    .stat-label {
      font-size: 11px;
      color: var(--muted-foreground);
    }
    .trip-filters {
      display: flex;
      gap: 8px;
      margin-bottom: 12px;
      flex-wrap: wrap;
    }
    .filter-btn {
      padding: 6px 14px;
      background: var(--secondary);
      border: none;
      border-radius: 20px;
      font-size: 12px;
      cursor: pointer;
      transition: all 0.2s;
    }
    .filter-btn:hover,
    .filter-btn.active {
      background: var(--primary);
      color: var(--surface);
    }
    .trip-item {
      background: var(--secondary);
      border-radius: 8px;
      padding: 14px;
      margin-bottom: 8px;
      cursor: pointer;
      transition: all 0.2s ease;
      position: relative;
    }
    .trip-item:hover {
      background: var(--border);
      transform: translateX(4px);
    }
    .trip-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }
    .trip-peak {
      font-weight: bold;
      font-size: 14px;
    }
    .trip-date {
      font-size: 12px;
      color: var(--muted-foreground);
    }
    .trip-badge {
      display: inline-block;
      padding: 3px 8px;
      border-radius: 12px;
      font-size: 10px;
      font-weight: bold;
      margin-left: 6px;
    }
    .badge-summer { background: #d4edda; color: #155724; }
    .badge-fall { background: #cce5ff; color: #004085; }
    .badge-winter { background: #e2e3e5; color: #383d41; }
    .badge-spring { background: #fff3cd; color: #856404; }
    .trip-condition-rating {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      margin-bottom: 6px;
    }
    .rating-stars {
      color: #ffc107;
    }
    .trip-elevation-bar {
      height: 6px;
      background: var(--border);
      border-radius: 3px;
      overflow: hidden;
      margin-bottom: 6px;
    }
    .trip-elevation-fill {
      height: 100%;
      background: var(--primary);
      border-radius: 3px;
      transition: width 0.5s ease;
    }
    .trip-footer {
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      color: var(--muted-foreground);
    }
    .add-trip-btn {
      width: 100%;
      padding: 12px;
      background: var(--primary);
      color: var(--surface);
      border: none;
      border-radius: 8px;
      font-weight: bold;
      cursor: pointer;
      margin-bottom: 16px;
      transition: all 0.2s;
    }
    .add-trip-btn:hover {
      background: var(--primary-hover);
    }
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.5);
      display: none;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }
    .modal-overlay.active {
      display: flex;
    }
    .modal-content {
      background: var(--surface);
      border-radius: 12px;
      padding: 24px;
      max-width: 500px;
      width: 90%;
      max-height: 90vh;
      overflow-y: auto;
    }
    .form-group {
      margin-bottom: 16px;
    }
    .form-label {
      display: block;
      font-size: 13px;
      margin-bottom: 6px;
    }
    .form-input,
    .form-select,
    .form-textarea {
      width: 100%;
      padding: 10px;
      border: 2px solid var(--border);
      border-radius: 6px;
      font-size: 14px;
      background: var(--surface);
    }
    .form-input:focus,
    .form-select:focus,
    .form-textarea:focus {
      outline: none;
      border-color: var(--primary);
    }
    .form-textarea {
      min-height: 80px;
      resize: vertical;
    }
    .modal-actions {
      display: flex;
      gap: 8px;
      margin-top: 20px;
    }
    .modal-btn {
      flex: 1;
      padding: 10px;
      border: none;
      border-radius: 6px;
      font-weight: bold;
      cursor: pointer;
    }
    .btn-cancel {
      background: var(--secondary);
      color: var(--foreground);
    }
    .btn-save {
      background: var(--success);
      color: white;
    }
  </style>
</head>

<script type="module">
// Trip History Tracker Module
// Manages trip logging, analytics, and statistics

const TRIP_DATA = [
  {
    id: 1,
    peakName: 'Mount Washington',
    elevation: 6288,
    date: '2024-03-15',
    season: 'Spring',
    conditions: {
      tempMin: 18,
      windSpeed: 22,
      precip: false,
      visibility: 'Good'
    },
    distance: 6.2,
    elevationGain: 4800,
    timeInHours: 5.5,
    partner: ['John', 'Sarah'],
    notes: 'First winter attempt, conditions were challenging but manageable.',
      ratings: { overall: 4, weather: 3, terrain: 5, difficulty: 4 }
  },
  {
    id: 2,
    peakName: 'Mount Jefferson',
    elevation: 5712,
    date: '2024-06-08',
    season: 'Summer',
    conditions: {
      tempMin: 45,
      windSpeed: 15,
      precip: false,
      visibility: 'Excellent'
    },
    distance: 5.8,
    elevationGain: 4200,
    timeInHours: 4.2,
    partner: ['Mike'],
    notes: 'Perfect summer day, great views from the summit.',
    ratings: { overall: 5, weather: 5, terrain: 5, difficulty: 3 }
  },
  {
    id: 3,
    peakName: 'Mount Carrigain',
    elevation: 4977,
    date: '2024-09-22',
    season: 'Fall',
    conditions: {
      tempMin: 35,
      windSpeed: 18,
      precip: false,
      visibility: 'Good'
    },
    distance: 4.5,
    elevationGain: 3500,
    timeInHours: 3.8,
    partner: ['John', 'Sarah', 'Mike'],
    notes: 'Beautiful fall colors on the summit plateau.',
    ratings: { overall: 5, weather: 5, terrain: 5, difficulty: 2 }
  },
  {
    id: 4,
    peakName: 'Bald Mountain',
    elevation: 4930,
    date: '2024-11-30',
    season: 'Fall',
    conditions: {
      tempMin: 12,
      windSpeed: 28,
      precip: true,
      visibility: 'Poor'
    },
    distance: 5.1,
    elevationGain: 4100,
    timeInHours: 5.0,
    partner: ['John'],
    notes: 'Snow started on the summit ridge - turned into a winter hike.',
    ratings: { overall: 3, weather: 2, terrain: 4, difficulty: 4 }
  },
  {
    id: 5,
    peakName: 'Little Driftwood',
    elevation: 4973,
    date: '2024-12-18',
    season: 'Winter',
    conditions: {
      tempMin: -8,
      windSpeed: 35,
      precip: false,
      visibility: 'Moderate'
    },
    distance: 7.2,
    elevationGain: 4900,
    timeInHours: 6.0,
    partner: ['Sarah', 'Mike'],
    notes: 'Challenging wind exposure but incredible views.',
    ratings: { overall: 4, weather: 3, terrain: 5, difficulty: 5 }
  },
  {
    id: 6,
    peakName: 'Mount Liberty',
    elevation: 4908,
    date: '2024-04-12',
    season: 'Spring',
    conditions: {
      tempMin: 25,
      windSpeed: 20,
      precip: false,
      visibility: 'Good'
    },
    distance: 4.8,
    elevationGain: 3900,
    timeInHours: 4.0,
    partner: ['John', 'Sarah'],
    notes: 'Nice spring conditions, rhododendrons blooming near summit.',
    ratings: { overall: 4, weather: 4, terrain: 4, difficulty: 3 }
  }
];

// Statistics calculations
function calculateStats(trips) {
  const now = new Date();
  const stats = {
    totalTrips: trips.length,
    averageElevation: Math.round(trips.reduce((sum, t) => sum + t.elevation, 0) / trips.length),
    longestTrip: Math.max(...trips.map(t => t.distance)),
    highestPeak: Math.max(...trips.map(t => t.elevation)),
    totalDistance: Number(trips.reduce((sum, t) => sum + t.distance, 0).toFixed(1)),
    totalTime: Number((trips.reduce((sum, t) => sum + t.timeInHours, 0) / 60).toFixed(1))
  };

  // Season distribution
  const seasons = { Spring: 0, Summer: 0, Fall: 0, Winter: 0 };
  trips.forEach(t => seasons[t.season]++);
  stats.seasonDistribution = seasons;

  // Rating averages
  if (trips.length > 0) {
    const ratings = ['overall', 'weather', 'terrain', 'difficulty'];
    stats.ratingAverages = ratings.reduce((acc, key) => {
      acc[key] = Number((trips.reduce((sum, t) => sum + (t.ratings?.[key] || 0), 0) / trips.length).toFixed(1));
      return acc;
    }, {});
  }

  return stats;
}

function getSeasonFromDate(dateStr) {
  const date = new Date(dateStr);
  const month = date.getMonth();
  if (month >= 2 && month <= 5) return 'Spring';
  if (month >= 6 && month <= 8) return 'Summer';
  if (month >= 9 && month <= 11) return 'Fall';
  return 'Winter';
}

function getConditionEmoji(condition) {
  const emojis = {
    Excellent: '🌟',
    Good: '✅',
    Moderate: '⚠️',
    Poor: '❌',
    Fair: '☁️'
  };
  return emojis[condition] || '📊';
}

function getSeasonColor(season) {
  const colors = {
    Spring: '#ffc107',
    Summer: '#28a745',
    Fall: '#fd7e14',
    Winter: '#6c757d'
  };
  return colors[season] || '#dee2e6';
}

function initTripHistoryPanel(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const stats = calculateStats(TRIP_DATA);
  let html = `
    <div class="trip-history-panel">
      <h3>📈 Trip History & Analytics</h3>

      <!-- Statistics Overview -->
      <div class="trip-stats">
        <div class="stat-box">
          <div class="stat-number">${stats.totalTrips}</div>
          <div class="stat-label">Total Trips</div>
        </div>
        <div class="stat-box">
          <div class="stat-number">${stats.highestPeak} ft</div>
          <div class="stat-label">Highest Peak</div>
        </div>
        <div class="stat-box">
          <div class="stat-number">${stats.totalDistance.toLocaleString()} mi</div>
          <div class="stat-label">Total Distance</div>
        </div>
        <div class="stat-box">
          <div class="stat-number">${stats.totalTime}h</div>
          <div class="stat-label">Avg Time/Outing</div>
        </div>
      </div>

      <!-- Season Distribution -->
      <p style="font-size: 12px; color: var(--muted-foreground); margin-bottom: 8px;">
        Season breakdown across your trips
      </p>
      <div style="display: flex; align-items: center; gap: 12px;">
        ${Object.entries(stats.seasonDistribution).map(([season, count]) => `
          <div style="text-align: center;">
            <div
              style="width: 32px; height: 32px; border-radius: 50%; background: var(${getSeasonColor(season)}); color: white; display: flex; align-items: center; justify-content: center; font-weight: bold;"
            >${count}</div>
            <span style="font-size: 11px;">${season}</span>
          </div>
        `).join('')}
      </div>

      <!-- Filter Buttons -->
      <div class="trip-filters">
        ${['All', 'Spring', 'Summer', 'Fall', 'Winter'].map(filter => `
          <button class="filter-btn ${filter === 'All' ? 'active' : ''}" data-filter="${filter}">
            ${filter}
          </button>
        `).join('')}
      </div>

      <!-- Trip Items -->
      ${TRIP_DATA.map(trip => `
        <div class="trip-item" data-season="${getSeasonFromDate(trip.date)}" data-filter="All">
          <div class="trip-header">
            <div>
              <span class="trip-peak">${trip.peakName}</span>
              <span class="trip-badge badge-${getSeasonFromDate(trip.date).toLowerCase()}" style="background: var(--${getSeasonColor(getSeasonFromDate(trip.date))});">${getSeasonFromDate(trip.date)}</span>
            </div>
            <div class="trip-date">${trip.date}</div>
          </div>

          <!-- Elevation bar -->
          <div class="trip-elevation-bar" role="progressbar" aria-valuenow="${trip.elevation}" aria-valuemin="0" aria-valuemax="6300">
            <div class="trip-elevation-fill" style="width: ${(trip.elevation / 6300) * 100}%"></div>
          </div>

          <!-- Condition rating -->
          <div class="trip-condition-rating">
            <span>${getConditionEmoji(trip.conditions.visibility)}</span>
            <span>${trip.conditions.visibility} visibility</span>
          </div>

          <!-- Footer info -->
          <div class="trip-footer">
            <span>🏔️ ${trip.elevation.toLocaleString()} ft</span>
            <span>📍 ${trip.distance} mi</span>
            <span>⏱️ ${trip.timeInHours}h</span>
          </div>
        </div>
      `).join('')}
    </div>

    <!-- Add Trip Modal -->
    <div class="modal-overlay" id="add-trip-modal">
      <div class="modal-content">
        <h3 style="margin-bottom: 16px;">📝 Log New Trip</h3>

        <form id="add-trip-form">
          <div class="form-group">
            <label class="form-label" for="peak-name">Peak Name</label>
            <input type="text" id="peak-name" name="peakName" class="form-input" placeholder="e.g., Mount Washington" required />
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div class="form-group">
              <label class="form-label" for="trip-date">Date</label>
              <input type="date" id="trip-date" name="date" class="form-input" required />
            </div>

            <div class="form-group">
              <label class="form-label" for="season-select">Season</label>
              <select id="season-select" name="season" class="form-select">
                <option value="Spring">Spring</option>
                <option value="Summer">Summer</option>
                <option value="Fall">Fall</option>
                <option value="Winter">Winter</option>
              </select>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div class="form-group">
              <label class="form-label" for="distance">Distance (mi)</label>
              <input type="number" id="distance" name="distance" step="0.1" min="0" class="form-input" placeholder="5.0" />
            </div>

            <div class="form-group">
              <label class="form-label" for="time-hours">Time (hours)</label>
              <input type="number" id="time-hours" name="timeHours" step="0.5" min="0" class="form-input" placeholder="4.0" />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="conditions-notes">Conditions Notes</label>
            <textarea id="conditions-notes" name="notes" class="form-textarea" placeholder="Describe weather, snow conditions, etc." />
          </div>

          <div class="form-group">
            <label class="form-label" for="partners">Partners (comma-separated)</label>
            <input type="text" id="partners" name="partner" class="form-input" placeholder="John, Sarah, Mike" />
          </div>

          <div class="modal-actions">
            <button type="button" class="modal-btn btn-cancel" id="cancel-trip-btn">Cancel</button>
            <button type="submit" class="modal-btn btn-save">Save Trip</button>
          </div>
        </form>
      </div>
    </div>
  `;

  container.innerHTML = html;

  // Setup filter buttons
  const filterButtons = container.querySelectorAll('.filter-btn');
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Setup modal
  const modal = container.querySelector('#add-trip-modal');
  const form = container.querySelector('#add-trip-form');
  const cancelButton = container.querySelector('#cancel-trip-btn');

  const openModal = () => {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('trip-date').value = today;
    modal.classList.add('active');
    form.reset();
  };

  const closeModal = () => {
    modal.classList.remove('active');
  };

  cancelButton.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    const newTrip = {
      id: TRIP_DATA.length + 1,
      peakName: formData.get('peakName'),
      elevation: TRIP_DATA[TRIP_DATA.length - 1]?.elevation || 5000, // Would lookup actual elevation
      date: formData.get('date'),
      season: formData.get('season'),
      distance: parseFloat(formData.get('distance') || 5),
      timeInHours: parseFloat(formData.get('timeHours') || 4),
      partner: formData.get('partner')?.split(',').map(p => p.trim()).filter(Boolean),
      notes: formData.get('notes') || ''
    };

    TRIP_DATA.push(newTrip);
    closeModal();
    // Recalculate stats and re-render
    const stats = calculateStats(TRIP_DATA);
    container.querySelector('.trip-stats .stat-number').textContent = stats.totalTrips;
    container.querySelector('.trip-stats:nth-child(2) .stat-number').textContent = `${stats.highestPeak} ft`;
    container.querySelector('.trip-stats:nth-child(3) .stat-number').textContent = `${stats.totalDistance.toLocaleString()} mi`;
  });

  // Expose to window for external use
  window.TripHistoryTracker = {
    TRIP_DATA,
    calculateStats,
    getSeasonFromDate,
    getConditionEmoji,
    addTrip: (tripData) => {
      TRIP_DATA.push(tripData);
    },
    getTrips: () => [...TRIP_DATA],
    getFilteredTrips: (seasonFilter) => {
      if (seasonFilter === 'All') return TRIP_DATA;
      return TRIP_DATA.filter(t => t.season === seasonFilter);
    }
  };

  // Load saved trips from localStorage
  const savedTrips = localStorage.getItem('hike-aid-trip-history');
  if (savedTrips) {
    const parsedTrips = JSON.parse(savedTrips);
    TRIP_DATA.push(...parsedTrips);
  }

  // Save trips to localStorage
  setInterval(() => {
    localStorage.setItem('hike-aid-trip-history', JSON.stringify(TRIP_DATA));
  }, 5000);

  // Open modal on button click (would need button in UI)
  container.querySelector('.trip-history-panel')?.insertAdjacentHTML('beforeend', '
    <button class="filter-btn" style="background: var(--primary); color: white;" onclick="openModal()">
      + Add Trip
    </button>
  ');

  // Update stats on new trip added
  const statsBox = container.querySelector('.trip-stats');
  form.addEventListener('submit', () => {
    if (statsBox) {
      const stats = calculateStats(TRIP_DATA);
      Array.from(statsBox.children).forEach((box, i) => {
        const numberEl = box.querySelector('.stat-number');
        const labelEl = box.querySelector('.stat-label');
        switch (i) {
          case 0: numberEl.textContent = stats.totalTrips; break;
          case 1: numberEl.textContent = `${stats.highestPeak} ft`; break;
          case 2: numberEl.textContent = `${stats.totalDistance.toLocaleString()} mi`; break;
          case 3: numberEl.textContent = `${stats.totalTime}h`; break;
        }
      });
    }
  });
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  initTripHistoryPanel('trip-history-tracker');
});
</script>

</body>
</html>
