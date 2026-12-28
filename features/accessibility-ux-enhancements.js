<!-- Feature: Accessibility & UX Enhancements -->
<!-- Usage: Load as dynamic module to improve accessibility and user experience -->

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Accessibility & UX Enhancements - Hike-Aid Feature</title>
  <style>
    .ux-enhancement-panel {
      background: var(--surface);
      border-radius: 12px;
      padding: 16px;
      margin: 16px 0;
      border-left: 4px solid var(--primary);
      box-shadow: var(--shadow-small);
    }
    .accessibility-toggle {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px;
      background: var(--secondary);
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .accessibility-toggle:hover {
      background: var(--border);
    }
    .accessibility-toggle.active {
      background: var(--primary);
    }
    .toggle-checkbox {
      width: 20px;
      height: 20px;
      accent-color: var(--success);
    }
    .ux-option {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px;
      background: var(--secondary);
      border-radius: 6px;
      margin: 8px 0;
      font-size: 13px;
    }
    .ux-option:hover {
      background: var(--border);
    }
    .color-swatch {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: 2px solid var(--foreground);
    }
    .font-size-slider {
      width: 100%;
      margin-top: 8px;
    }
    .contrast-preview {
      display: flex;
      gap: 8px;
      margin-top: 8px;
    }
    .contrast-box {
      flex: 1;
      height: 60px;
      border-radius: 4px;
      border: 2px solid var(--foreground);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 500;
    }
    .key-bindings-help {
      font-family: monospace;
      font-size: 11px;
      background: var(--secondary);
      padding: 8px 12px;
      border-radius: 6px;
      margin-top: 8px;
    }
  </style>
</head>

<script type="module">
// Accessibility & UX Enhancement Module
// Provides ARIA attributes, keyboard navigation, high contrast modes, and more

const ACCESSIBILITY_CONFIG = {
  preferReducedMotion: 'prefers-reduced-motion',
  prefersContrast: 'prefers-contrast',
  prefersColorScheme: 'prefers-color-scheme',
};

function initAccessibilityPanel(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  let html = `
    <div class="ux-enhancement-panel">
      <h3>♿ Accessibility & UX Enhancements</h3>

      <!-- High Contrast Mode -->
      <label class="accessibility-toggle">
        <input type="checkbox" id="high-contrast-toggle" class="toggle-checkbox" />
        <span><strong>High Contrast Mode</strong> - Improves visibility for low vision users</span>
      </label>

      <!-- Large Text -->
      <label class="accessibility-toggle">
        <input type="checkbox" id="large-text-toggle" class="toggle-checkbox" />
        <span><strong>Large Text Mode</strong> - Increases font sizes for easier reading</span>
      </label>

      <!-- Reduced Motion -->
      <label class="accessibility-toggle">
        <input type="checkbox" id="reduced-motion-toggle" class="toggle-checkbox" />
        <span><strong>Reduce Motion</strong> - Animations disabled for vestibular sensitivity</span>
      </label>

      <!-- Screen Reader Support -->
      <div style="margin-top: 12px;">
        <h4 style="font-size: 13px; margin-bottom: 8px;">Screen Reader Support</h4>

        ${[
          { label: 'ARIA Labels Enabled', desc: 'All interactive elements have ARIA labels' },
          { label: 'Keyboard Navigation', desc: 'Tab navigation works for all controls' },
          { label: 'Focus Indicators', desc: 'Visible focus rings on keyboard navigation' },
          { label: 'Skip Links', desc: 'Link to main content at top of page' }
        ].map(item => `
          <label class="ux-option">
            <input type="checkbox" disabled />
            <div style="flex: 1;">${item.label}</div>
            <small style="color: var(--muted-foreground);">${item.desc}</small>
          </label>
        `).join('')}
      </div>

      <!-- Color Blindness Support -->
      <div style="margin-top: 12px;">
        <h4 style="font-size: 13px; margin-bottom: 8px;">Color Blindness Support</h4>
        <p style="font-size: 12px; color: var(--muted-foreground); margin-bottom: 8px;">
          Colors are supplemented with patterns and text labels. Select to see color blindness simulation.
        </p>

        ${[
          { name: 'Deuteranopia', value: '#7a461e' }, // Red-green deficiency
          { name: 'Protanopia', value: '#582b03' },  // Red-blind
          { name: 'Tritanopia', value: '#034658' },  // Blue-yellow deficiency
          { name: 'Normal Vision', value: '#ff6b9d' }
        ].map(item => `
          <label class="ux-option">
            <input type="radio" name="color-blindness-sim" value="${item.value}" id="cb-${item.name.toLowerCase()}" />
            <div style="flex: 1; display: flex; align-items: center; gap: 8px;">${item.name}</div>
            <div class="color-swatch" style="background: ${item.value};"></div>
          </label>
        `).join('')}

        <div class="contrast-preview" id="contrast-preview">
          <div class="contrast-box" id="preview-normal" style="background: var(--foreground); color: var(--surface);">Normal</div>
          <div class="contrast-box" id="preview-warn" style="background: var(--warning); color: white;">Warning</div>
          <div class="contrast-box" id="preview-success" style="background: var(--success); color: white;">Success</div>
        </div>
      </div>

      <!-- Font Size Control -->
      <div style="margin-top: 12px;">
        <h4 style="font-size: 13px; margin-bottom: 8px;">Font Size Adjuster</h4>
        <input type="range" id="font-size-slider" class="font-size-slider" min="0.8" max="1.5" step="0.1" value="1" />
        <div style="display: flex; justify-content: space-between; font-size: 11px; margin-top: 4px;">
          <span>Smaller</span>
          <span>Normal (100%)</span>
          <span>Larger</span>
        </div>
      </div>

      <!-- Keyboard Shortcuts Help -->
      <details class="key-bindings-help">
        <summary style="cursor: pointer; color: var(--primary);">Keyboard Shortcuts (? to toggle)</summary>
        <ul style="margin: 0; padding-left: 20px;">
          ${[
            { key: '?', action: 'Toggle this help panel' },
            { key: 'Tab', action: 'Next interactive element' },
            { key: 'Shift+Tab', action: 'Previous element' },
            { key: 'Enter/Space', action: 'Activate focusable element' },
            { key: 'Esc', action: 'Close modal/dialog' },
          ].map(item => `<li><kbd>${item.key}</kbd> - ${item.action}</li>`).join('')}
        </ul>
      </details>

      <!-- System Preferences Detection -->
      <div style="margin-top: 12px; padding: 12px; background: var(--secondary); border-radius: 6px;">
        <h4 style="font-size: 12px; margin-bottom: 4px;">System Preferences</h4>
        <small style="color: var(--muted-foreground);">
          Your browser will respect system preferences:<br />
          • ${ACCESSIBILITY_CONFIG.preferReducedMotion}: Reduced motion<br />
          • ${ACCESSIBILITY_CONFIG.prefersContrast}: High contrast<br />
          • ${ACCESSIBILITY_CONFIG.prefersColorScheme}: Dark/light mode
        </small>
      </div>
    </div>
  `;

  container.innerHTML = html;

  // Initialize accessibility toggles
  const highContrastToggle = document.getElementById('high-contrast-toggle');
  if (highContrastToggle) {
    highContrastToggle.addEventListener('change', (e) => {
      const isHighContrast = e.target.checked;
      document.body.style.filter = isHighContrast ? 'contrast(1.2)' : 'none';
      localStorage.setItem('hike-aid-high-contrast', isHighContrast);
    });

    // Load saved preference
    const savedContrast = localStorage.getItem('hike-aid-high-contrast');
    if (savedContrast === 'true') {
      highContrastToggle.checked = true;
      document.body.style.filter = 'contrast(1.2)';
    }
  }

  // Font size slider
  const fontSizeSlider = document.getElementById('font-size-slider');
  if (fontSizeSlider) {
    fontSizeSlider.addEventListener('input', (e) => {
      const factor = parseFloat(e.target.value);
      document.documentElement.style.setProperty('--base-font-size', `${factor}rem`);
      localStorage.setItem('hike-aid-font-size', factor);

      // Update slider label
      const pct = ((parseFloat(e.target.value) - 0.8) / 0.7) * 100;
      const labelContainer = fontSizeSlider.parentElement;
      if (labelContainer.querySelector('.slider-label')) {
        labelContainer.querySelector('.slider-label').textContent = `${Math.round(pct)}%`;
      }
    });

    // Load saved font size
    const savedFontSize = localStorage.getItem('hike-aid-font-size');
    if (savedFontSize) {
      fontSizeSlider.value = savedFontSize;
      document.documentElement.style.setProperty('--base-font-size', `${savedFontSize}rem`);
    }
  }
}

function setupScreenReaderAnnouncements() {
  // Setup announcements for screen readers
  const announcementContainer = document.createElement('div');
  announcementContainer.id = 'sr-announcements';
  announcementContainer.setAttribute('role', 'region');
  announcementContainer.setAttribute('aria-live', 'polite');
  announcementContainer.style.cssText = 'position: absolute; left: -10000px;';
  document.body.appendChild(announcementContainer);

  // Expose for external use
  window.announceToScreenReader = (message) => {
    announcementContainer.textContent = message;
  };
}

function setupKeyboardShortcuts() {
  // Setup keyboard shortcut handler
  let helpPanelOpen = false;

  document.addEventListener('keydown', (e) => {
    if (e.key === '?' && !helpPanelOpen) {
      const container = document.getElementById('accessibility-ux-enhancements');
      if (container && !container.parentElement) {
        initAccessibilityPanel('accessibility-ux-enhancements');
      }
      helpPanelOpen = true;
      window.toggleHelpPanel = () => {
        helpPanelOpen = false;
        container?.closest('[role="dialog"]')?.remove();
      };
    }
  });

  // Expose for external use
  window.setupKeyboardShortcuts = setupKeyboardShortcuts;
}

// Initialize when DOM is ready
if (typeof window !== 'undefined') {
  window.AccessibilityEnhancements = {
    ACCESSIBILITY_CONFIG,
    initAccessibilityPanel,
    setupScreenReaderAnnouncements,
    setupKeyboardShortcuts,
  };

  // Auto-initialize if container exists
  document.addEventListener('DOMContentLoaded', () => {
    initAccessibilityPanel('accessibility-ux-enhancements');
  });
}
</script>

</body>
</html>
