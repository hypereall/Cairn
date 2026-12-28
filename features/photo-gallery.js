<!-- Feature: Photo Gallery & Documentation -->
<!-- Usage: Load as dynamic module to create interactive photo albums with geolocation tagging -->

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Photo Gallery - Hike-Aid Feature</title>
  <style>
    .gallery-container {
      background: var(--surface);
      border-radius: 12px;
      padding: 16px;
      margin: 16px 0;
      box-shadow: var(--shadow-small);
    }
    .gallery-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
      gap: 12px;
    }
    .photo-card {
      position: relative;
      aspect-ratio: 4/3;
      border-radius: 8px;
      overflow: hidden;
      background: var(--secondary);
      cursor: pointer;
      transition: all 0.3s ease;
    }
    .photo-card:hover {
      transform: scale(1.02);
      box-shadow: var(--shadow-medium);
    }
    .photo-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: opacity 0.3s ease;
    }
    .photo-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.7) 100%);
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      padding: 12px;
      opacity: 0;
      transition: opacity 0.3s ease;
    }
    .photo-card:hover .photo-overlay {
      opacity: 1;
    }
    .photo-meta {
      font-size: 12px;
      color: white;
    }
    .photo-location {
      font-weight: 600;
      margin-bottom: 4px;
    }
    .photo-date {
      font-size: 11px;
      opacity: 0.8;
    }
    .add-photo-form {
      background: var(--secondary);
      border-radius: 8px;
      padding: 12px;
      margin-top: 16px;
    }
    .gallery-nav {
      display: flex;
      gap: 8px;
      margin-bottom: 16px;
    }
    .gallery-filter-btn {
      flex: 1;
      padding: 8px;
      border: none;
      background: var(--secondary);
      border-radius: 6px;
      color: var(--foreground);
      font-size: 12px;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .gallery-filter-btn.active {
      background: var(--primary);
      color: white;
    }
  </style>
</head>

<script type="module">
// Photo Gallery Module
// Creates interactive photo albums with geolocation tagging and peak identification

const SAMPLE_PHOTOS = [
  {
    id: 'peak1',
    src: '',
    location: 'Belknap Mountain Summit',
    peak: 'Belknap Mountain',
    elevation: 4193,
    date: new Date(2024, 6, 15).toISOString(),
    tags: ['summit', 'alpine'],
    description: 'View from Belknap summit - Mount Washington visible in distance'
  },
  {
    id: 'peak2',
    src: '',
    location: 'Mount Adams Ridge',
    peak: 'Mount Adams',
    elevation: 5172,
    date: new Date(2024, 6, 18).toISOString(),
    tags: ['ridge', 'panorama'],
    description: 'Spectacular panorama from Mount Adams'
  }
];

function createGallery(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  // Sample photos data (would normally come from local storage or API)
  let photos = [...SAMPLE_PHOTOS];

  // Try to load from localStorage
  try {
    const savedPhotos = JSON.parse(localStorage.getItem('hike-aid-photos') || '[]');
    if (savedPhotos.length > 0) {
      photos.push(...savedPhotos);
    }
  } catch (e) {
    console.warn('Could not load photos from localStorage:', e);
  }

  // Filter by category
  let visiblePhotos = photos;

  // Generate gallery HTML
  let html = `
    <div class="gallery-container">
      <h3>📷 Photo Gallery</h3>

      <div class="gallery-nav">
        <button class="gallery-filter-btn active" data-filter="all">All Photos</button>
        <button class="gallery-filter-btn" data-filter="summit">Summits</button>
        <button class="gallery-filter-btn" data-filter="ridge">Ridges</button>
        <button class="gallery-filter-btn" data-filter="scenic">Scenic</button>
      </div>

      <div class="gallery-grid" id="photo-grid"></div>

      <div class="add-photo-form">
        <h4 style="margin: 0 0 8px 0; font-size: 13px;">+ Add New Photo</h4>
        <div style="display: flex; gap: 8px; margin-bottom: 8px;">
          <input type="text" id="photo-location" placeholder="Location (e.g., Belknap Summit)" />
          <input type="text" id="photo-peak" placeholder="Peak Name" value="Belknap Mountain" style="flex: 1" />
        </div>
        <textarea id="photo-description" placeholder="Description..." rows="2"></textarea>
      </div>

      <div style="margin-top: 12px; font-size: 11px; color: var(--muted-foreground);">
        Photos are stored locally in your browser. Share via link when exported.
      </div>
    </div>
  `;

  container.innerHTML = html;

  // Render photo grid
  function renderPhotos(filter) {
    const visible = filter === 'all'
      ? photos
      : photos.filter(p => p.tags?.includes(filter));

    const grid = document.getElementById('photo-grid');

    if (!grid) return;

    grid.innerHTML = visible.map(photo => `
      <div class="photo-card" data-photo-id="${photo.id}">
        <div class="photo-placeholder" style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: var(--border); color: var(--muted-foreground); font-size: 24px;">
          🏔️
        </div>
        <div class="photo-overlay">
          <div class="photo-location">${photo.location}</div>
          <div style="font-size: 10px; opacity: 0.7;">${photo.peak} · ${photo.elevation ? `${photo.elevation} ft` : ''}</div>
          <div class="photo-date">${new Date(photo.date).toLocaleDateString()}</div>
        </div>
      </div>
    `).join('');

    // Add click handlers for photo details
    grid.querySelectorAll('.photo-card').forEach(card => {
      card.addEventListener('click', () => {
        const photo = photos.find(p => p.id === card.dataset.photoId);
        showPhotoDetails(photo);
      });
    });

    // Update filter buttons
    document.querySelectorAll('.gallery-filter-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.filter === filter);
    });
  }

  renderPhotos('all');

  // Set up filter button handlers
  container.querySelectorAll('.gallery-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      visiblePhotos = photos.filter(p =>
        filter === 'all' || p.tags?.includes(filter)
      );
      renderPhotos('all'); // Re-render to show correct filters
    });
  });

  // Set up add photo form
  const addPhotoBtn = document.createElement('button');
  addPhotoBtn.textContent = '+ Add Photo';
  addPhotoBtn.style.cssText = 'margin-top: 8px; padding: 10px 16px; border: none; background: var(--primary); color: white; border-radius: 6px; cursor: pointer; font-size: 13px; font-weight: 500;';

  addPhotoBtn.addEventListener('click', () => {
    const location = document.getElementById('photo-location')?.value || 'Untitled';
    const peak = document.getElementById('photo-peak')?.value || 'NH Peak';
    const description = document.getElementById('photo-description')?.value || '';

    const newPhoto = {
      id: `photo_${Date.now()}`,
      location,
      peak,
      elevation: PEAK_ELEVATIONS[peak],
      date: new Date().toISOString(),
      tags: ['scenic'],
      description,
      isUserAdded: true
    };

    photos.unshift(newPhoto);

    // Save to localStorage
    try {
      const userPhotos = photos.filter(p => p.isUserAdded);
      localStorage.setItem('hike-aid-user-photos', JSON.stringify(userPhotos));
    } catch (e) {
      console.warn('Could not save to localStorage:', e);
    }

    // Reset form
    document.getElementById('photo-location').value = '';
    document.getElementById('photo-description').value = '';

    renderPhotos('all');
  });

  container.appendChild(addPhotoBtn);

  // Helper function to show photo details (for lightbox)
  window.showPhotoDetails = function(photo) {
    const modal = document.createElement('div');
    modal.id = 'photo-modal';
    modal.style.cssText = `
      position: fixed; inset: 0; background: rgba(0,0,0,0.8); z-index: 1000;
      display: flex; align-items: center; justify-content: center;
    `;

    modal.innerHTML = `
      <div style="background: var(--surface); border-radius: 12px; padding: 24px; max-width: 600px; max-height: 90vh; overflow-y: auto;">
        <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 16px;">
          <h3 style="margin: 0;">${photo.location}</h3>
          <button onclick="document.getElementById('photo-modal').remove()" style="background: none; border: none; font-size: 24px; cursor: pointer;">&times;</button>
        </div>

        ${photo.description ? `
          <p style="color: var(--muted-foreground); line-height: 1.5;">${photo.description}</p>
        ` : '<p style="color: var(--muted-foreground);">No description.</p>'}

        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin-top: 16px;">
          <span style="font-size: 12px; padding: 4px 8px; background: var(--secondary); border-radius: 4px;">🏔️ ${photo.peak}</span>
          <span style="font-size: 12px; padding: 4px 8px; background: var(--secondary); border-radius: 4px;">📍 ${photo.elevation || '?'} ft</span>
        </div>

        <button onclick="document.getElementById('photo-modal').remove()" style="width: 100%; padding: 12px; margin-top: 16px; background: var(--primary); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 500;">Close</button>
      </div>
    `;

    document.body.appendChild(modal);
  };

}

// Peak elevation lookup for displaying in photo cards
const PEAK_ELEVATIONS = {
  'Belknap Mountain': 4193,
  'Mount Adams': 5172,
  'Mount Washington': 6288,
  'Mount Jefferson': 5409,
  'Mount Lafayette': 4348,
  'Mount Moosilauke': 4807,
};

// Export for external use
if (typeof window !== 'undefined') {
  window.PhotoGallery = {
    createGallery,
    SAMPLE_PHOTOS,
    PEAK_ELEVATIONS,
  };
}
</script>

</body>
</html>
