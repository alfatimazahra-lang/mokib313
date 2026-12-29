// Mokib 313 - Application JavaScript
// =====================
// Modular JS for Countdown, Prayer Times, Language Switching,
// Sensory Mode - reads from window.MOKIB_CONFIG
// =====================

document.addEventListener('DOMContentLoaded', () => {
  // CONFIG from global scope (injected by config.html or build step)
  const MOKIB_CONFIG = window.MOKIB_CONFIG || {
    ARBAEEN_TARGET_DATE: '2026-08-03T18:00:00+03:00',
    UPI_ID: '7417382424-2@ybl',
    WHATSAPP_INDIA: '919997738272',
    WHATSAPP_KUWAIT: '96567684580'
  };

  // State
  let state = {
    isLive: false,
    prayerCity: 'Najaf',
    duaSwapCount: 0,
    candleCount: 0,
    audioContext: null,
    ambientSource: null
  };

  // ============= 1. INSTANT EN/UR LANGUAGE SWITCHER =============
  function initLanguageSwitcher() {
    // Create language toggle button if not exists
    let langToggle = document.querySelector('.lang-toggle');
    if (!langToggle) {
      langToggle = document.createElement('button');
      langToggle.className = 'lang-toggle nav-btn btn-emerald';
      langToggle.setAttribute('aria-label', 'Toggle English/Urdu language');
      langToggle.innerHTML = '| |';
      // Insert after logo or in navbar actions
      const navbarActions = document.querySelector('.nav-actions');
      if (navbarActions) {
        navbarActions.appendChild(langToggle);
      } else {
        const container = document.querySelector('.nav-container');
        if (container) {
          container.appendChild(langToggle);
        }
      }
    }

    // Initialize from localStorage
    const savedLang = localStorage.getItem('mokib313-lang');
    const htmlEl = document.documentElement;

    if (savedLang) {
      htmlEl.setAttribute('data-lang', savedLang);
      htmlEl.setAttribute('lang', savedLang);
      htmlEl.setAttribute('dir', savedLang === 'ur' ? 'rtl' : 'ltr');
    }

    // Language switcher click
    langToggle.addEventListener('click', (e) => {
      e.preventDefault();
      const currentLang = htmlEl.getAttribute('data-lang');
      const newLang = currentLang === 'en' ? 'ur' : 'en';

      // Update html attributes with smooth transition
      htmlEl.setAttribute('data-lang', newLang);
      htmlEl.setAttribute('lang', newLang);
      htmlEl.setAttribute('dir', newLang === 'ur' ? 'rtl' : 'ltr');
      localStorage.setItem('mokib313-lang', newLang);

      // Swap [data-en] and [data-ur] elements with fade transition
      swapLanguageElements(newLang);
    });

    // Initial swap based on saved preference
    const currentLang = htmlEl.getAttribute('data-lang') || 'en';
    swapLanguageElements(currentLang);
  }

  function swapLanguageElements(currentLang) {
    document.querySelectorAll('[data-en],[data-ur]').forEach(el => {
      if (currentLang === 'en') {
        el.style.display = el.hasAttribute('data-en') ? 'block' : 'none';
        // Fade in/out for smooth transition
        if (el.hasAttribute('data-en')) {
          el.style.transition = 'opacity 0.3s ease';
          el.style.opacity = '1';
        }
        if (el.hasAttribute('data-ur') && !el.hasAttribute('data-en')) {
          el.style.opacity = '0';
          setTimeout(() => { el.style.display = 'none'; }, 300);
        }
      } else {
        el.style.display = el.hasAttribute('data-ur') ? 'block' : 'none';
        if (el.hasAttribute('data-ur')) {
          el.style.transition = 'opacity 0.3s ease';
          el.style.opacity = '1';
        }
        if (el.hasAttribute('data-en') && !el.hasAttribute('data-ur')) {
          el.style.opacity = '0';
          setTimeout(() => { el.style.display = 'none'; }, 300);
        }
      }
    });
  }

  // ============= 2. SMART ARBAEEN COUNTDOWN =============
  function initArbaeenCountdown() {
    const targetDate = new Date(MOKIB_CONFIG.ARBAEEN_TARGET_DATE);
    const countdownContainer = document.querySelector('.countdown-container');
    const liveNowIndicator = document.querySelector('.live-now');

    if (!countdownContainer) return;

    function updateCountdown() {
      const now = new Date();
      const diff = targetDate - now;

      // If target date passed or reached
      if (diff <= 0) {
        // Switch to LIVE NOW mode
        if (liveNowIndicator) {
          liveNowIndicator.style.display = 'block';
          liveNowIndicator.innerHTML = '🔴 LIVE NOW: Serving Zawwar at Pole 313';
        }
        if (countdownContainer) {
          countdownContainer.style.display = 'none';
        }
        state.isLive = true;
        return;
      }

      // Calculate time components
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      // Update DOM - create grid if needed
      if (countdownContainer.querySelector('.countdown-grid')) {
        countdownContainer.querySelectorAll('.countdown-value').forEach((val, i) => {
          val.textContent = ['days', 'hours', 'minutes', 'seconds'][i] === 'days'
            ? days : ['hours', 'minutes', 'seconds'][i === 1 ? 1 : 2]
                      : i === 2 ? minutes : seconds;
        });
      } else {
        // Create grid
        const grid = document.createElement('div');
        grid.className = 'countdown-grid';
        grid.innerHTML = `
          <div class="countdown-item">
            <div class="countdown-value" data-field="days">${days}</div>
            <div class="countdown-label-small">Days</div>
          </div>
          <div class="countdown-item">
            <div class="countdown-value" data-field="hours">${hours}</div>
            <div class="countdown-label-small">Hours</div>
          </div>
          <div class="countdown-item">
            <div class="countdown-value" data-field="minutes">${minutes}</div>
            <div class="countdown-label-small">Minutes</div>
          </div>
          <div class="countdown-item">
            <div class="countdown-value" data-field="seconds">${seconds}</div>
            <div class="countdown-label-small">Seconds</div>
          </div>
        `;
        countdownContainer.appendChild(grid);
      }

      // Live now check (within 24 hours of target)
      if (!state.isLive && diff < 24 * 60 * 60 * 1000) {
        if (liveNowIndicator) {
          liveNowIndicator.style.display = 'block';
          liveNowIndicator.innerHTML = '🔴 LIVE NOW: Serving Zawwar at Pole 313';
        }
        if (countdownContainer) {
          countdownContainer.style.display = 'none';
        }
        state.isLive = true;
      }
    }

    // Initial update and then every second
    updateCountdown();
    setInterval(updateCountdown, 1000);
  }

  // ============= 3. LIVE PRAYER TIMES (Fiqh-e-Jafaria) =============
  function initPrayerTimes() {
    const prayerGrid = document.querySelector('.prayer-grid');
    if (!prayerGrid) return;

    // Fetch prayer times from AlAdhan API
    async function fetchPrayerTimes(city) {
      const method = 0; // 0 = Leva Institute Qum / Ja'fari school
      const country = 'Iraq';

      try {
        // Fetch without date parameter - lets API determine today automatically
        const url = `https://aladhan.com/v1/timingsByCity?city=${city}&country=${country}&method=${method}&school=Ja'fari`;

        const response = await fetch(url, {
          cache: 'force-cache',
          headers: {
            'Accept': 'application/json'
          }
        });

        if (!response.ok) throw new Error('Network response was not ok');

        const data = await response.json();
        const timings = data.data.timings;
        const hijri = data.data.date.hijri;

        return {
          fajr: timings.Fajr,
          dhuhr: timings.Dhuhr,
          asr: timings.Asr,
          maghrib: timings.Maghrib,
          isha: timings.Isha,
          hijriDate: `${hijri.englishDate || hijri.day} ${hijri.year}h`,
          day: hijri.englishDate || hijri.day
        };
      } catch (error) {
        console.error('Error fetching prayer times:', error);
        return null;
      }
    }

    // Display prayer times
    function displayPrayerTimes(times, cityName) {
      if (!times) {
        prayerGrid.innerHTML = `
          <div class="prayer-card" style="color: var(--error-rose);">
            <div class="prayer-time">—</div>
            <div class="prayer-name">${cityName}</div>
            <div>Times unavailable</div>
          </div>
        `;
        return;
      }

      prayerGrid.innerHTML = `
        <div class="prayer-card">
          <div class="prayer-time">${times.fajr}</div>
          <div class="prayer-name">فجر</div>
          <div class="small">(${times.hijriDate})</div>
        </div>
        <div class="prayer-card">
          <div class="prayer-time">${times.dhuhr}</div>
          <div class="prayer-name">ظهر</div>
        </div>
        <div class="prayer-card">
          <div class="prayer-time">${times.asr}</div>
          <div class="prayer-name">عصر</div>
        </div>
        <div class="prayer-card">
          <div class="prayer-time">${times.maghrib}</div>
          <div class="prayer-name">مغرب</div>
        </div>
        <div class="prayer-card">
          <div class="prayer-time">${times.isha}</div>
          <div class="prayer-name">عشاء</div>
        </div>
      `;

      // Highlight the upcoming prayer
      highlightUpcomingPrayer(times);
    }

    function highlightUpcomingPrayer(times) {
      const now = new Date();
      const currentTime = now.toLocaleTimeString('en-US', { hour12: false });

      // Determine which prayer is upcoming next
      const prayers = [
        { name: 'Fajr', time: times.fajr, passed: currentTime > times.fajr },
        { name: 'Dhuhr', time: times.dhuhr, passed: currentTime > times.dhuhr },
        { name: 'Asr', time: times.asr, passed: currentTime > times.asr },
        { name: 'Maghrib', time: times.maghrib, passed: currentTime > times.maghrib },
        { name: 'Isha', time: times.isha, passed: currentTime > times.isha }
      ];

      // Find the first non-passed prayer
      const upcoming = prayers.find(p => !p.passed);
      if (upcoming) {
        const cards = prayerGrid.querySelectorAll('.prayer-card');
        cards.forEach((card, index) => {
          if (prayers[index].name === upcoming.name) {
            card.style.borderLeft = '3px solid var(--gold-primary)';
            card.style.background = 'rgba(212, 175, 55, 0.1)';
          } else {
            card.style.borderLeft = 'none';
            card.style.background = 'transparent';
          }
        });
      }
    }

    // Initial fetch for Najaf
    fetchPrayerTimes('Najaf').then(times => displayPrayerTimes(times, 'Najaf'));

    // City switcher functionality
    const citySwitcher = document.querySelector('.city-switcher');
    if (citySwitcher) {
      const buttons = citySwitcher.querySelectorAll('button');
      buttons.forEach(btn => {
        btn.addEventListener('click', () => {
          buttons.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');

          const city = btn.getAttribute('data-city');
          fetchPrayerTimes(city).then(times => displayPrayerTimes(times, city));
        });
      });
    }
  }

  // ============= 4. "EXPERIENCE POLE 313" SENSORY MODE =============
  function initSensoryMode() {
    // Create sensory mode button if not exists
    let sensoryBtn = document.querySelector('.sensory-btn');
    if (!sensoryBtn) {
      sensoryBtn = document.createElement('button');
      sensoryBtn.className = 'sensory-btn';
      sensoryBtn.setAttribute('aria-label', 'Toggle sensory mode');
      sensoryBtn.innerHTML = '🌙';

      const container = document.querySelector('.nav-actions') || 
                        document.querySelector('.nav-container');
      if (container) {
        container.appendChild(sensoryBtn);
      }
    }

    sensoryBtn.addEventListener('click', () => {
      const body = document.body;
      body.classList.toggle('sensory-mode');

      // Toggle ambient sound
      if (body.classList.contains('sensory-mode')) {
        startAmbientSound();
      } else {
        stopAmbientSound();
      }
    });
  }

  function startAmbientSound() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();

      // Generate desert wind noise
      const bufferSize = 44100 * 3; // 3 seconds
      const buffer = ctx.createBuffer(1, bufferSize, 44100);
      const output = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      // Apply low-pass filter to simulate wind
      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 350;

      whiteNoise.connect(filter);
      filter.connect(ctx.destination);
      whiteNoise.start(0);

      // Fade out over 8 seconds
      const now = ctx.currentTime;
      filter.frequency.setValueAtTime(350, now);
      filter.frequency.exponentialRampToValueTime(80, now + 8);

      state.audioContext = ctx;
      state.ambientSource = whiteNoise;
    } catch (e) {
      console.error('Audio context error:', e);
    }
  }

  function stopAmbientSound() {
    if (state.audioContext) {
      state.audioContext.suspend().then(() => {
        state.audioContext = null;
        state.ambientSource = null;
      });
    }
  }

  // ============= INITIALIZE ALL =============
  initLanguageSwitcher();
  initArbaeenCountdown();
  initPrayerTimes();
  initSensoryMode();

  // Export config for global access
  window.MOKIB_CONFIG = MOKIB_CONFIG;
});

// Helper: Safe setTimeout that respects reduced motion preferences
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Make MOKIB_CONFIG globally accessible for HTML data attributes
if (typeof window !== 'undefined') {
  window.MOKIB_CONFIG = window.MOKIB_CONFIG || {
    ARBAEEN_TARGET_DATE: '2026-08-03T18:00:00+03:00',
    UPI_ID: '7417382424-2@ybl',
    WHATSAPP_INDIA: '919997738272',
    WHATSAPP_KUWAIT: '96567684580'
  };
}