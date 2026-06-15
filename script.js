/**
 * StreamFlix - Interactive Frontend Logic
 */

// Environment variables container
let TMDB_API_KEY = "";

// Helper to load and parse environment keys dynamically (tries env.json first, then .env)
async function loadEnv() {
  // 1. Try fetching env.json (compatible with all standard static web servers)
  try {
    const jsonResponse = await fetch('env.json');
    if (jsonResponse.ok) {
      const data = await jsonResponse.json();
      if (data && data.TMDB_API_KEY) {
        return data;
      }
    }
  } catch (err) {
    // Silent fail, try fallback
  }

  // 2. Try fetching .env (some basic servers block files starting with a dot)
  try {
    const envResponse = await fetch('.env');
    if (envResponse.ok) {
      const text = await envResponse.text();
      const env = {};
      text.split('\n').forEach(line => {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) return;
        const parts = trimmed.split('=');
        if (parts.length >= 2) {
          const key = parts[0].trim();
          const value = parts.slice(1).join('=').trim().replace(/^['"]|['"]$/g, '');
          env[key] = value;
        }
      });
      return env;
    }
  } catch (err) {
    console.warn("Could not load env.json or .env config files:", err);
  }
  return {};
}

document.addEventListener('DOMContentLoaded', async () => {
  // Load environment variables dynamically
  const env = await loadEnv();
  TMDB_API_KEY = env.TMDB_API_KEY || "";

  // Initialize Lucide icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // ==================== A. NAVBAR SCROLL EFFECT ====================
  const navbar = document.getElementById('main-navbar');
  
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // ==================== B. MOBILE MENU TOGGLE ====================
  const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
  const navMenuLinks = document.getElementById('nav-menu-links');
  
  if (mobileMenuToggle && navMenuLinks) {
    mobileMenuToggle.addEventListener('click', () => {
      navMenuLinks.classList.toggle('active');
      
      // Toggle menu icon between menu and X
      const icon = mobileMenuToggle.querySelector('i');
      if (icon) {
        const isX = icon.getAttribute('data-lucide') === 'x';
        icon.setAttribute('data-lucide', isX ? 'menu' : 'x');
        lucide.createIcons(); // Re-initialize to update target icon
      }
    });

    // Close menu when clicking a link
    navMenuLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navMenuLinks.classList.remove('active');
        const icon = mobileMenuToggle.querySelector('i');
        if (icon) {
          icon.setAttribute('data-lucide', 'menu');
          lucide.createIcons();
        }
      });
    });
  }

  // ==================== C. HERO PARALLAX EFFECT ====================
  const heroSection = document.getElementById('home');
  const heroBg = document.getElementById('hero-bg-img');

  if (heroSection && heroBg) {
    heroSection.addEventListener('mousemove', (e) => {
      // Calculate mouse offset from center of viewport
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      const mouseX = e.clientX - width / 2;
      const mouseY = e.clientY - height / 2;
      
      // Calculate translate parameters (keep shift range minor for premium feel)
      const moveX = (mouseX / width) * -25; 
      const moveY = (mouseY / height) * -25;
      
      heroBg.style.transform = `translate(${moveX}px, ${moveY}px) scale(1.06)`;
    });

    // Reset translation on mouse leave
    heroSection.addEventListener('mouseleave', () => {
      heroBg.style.transform = 'translate(0px, 0px) scale(1.05)';
    });
  }

  // ==================== D. CANVAS PARTICLE SYSTEM ====================
  const canvas = document.getElementById('particle-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particlesArray = [];
    const colors = [
      'rgba(229, 9, 20, 0.45)', // Red
      'rgba(0, 85, 255, 0.25)',  // Blue
      'rgba(255, 255, 255, 0.2)'  // White
    ];

    // Set canvas dimensions
    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Particle class
    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 4 + 1;
        this.speedX = Math.random() * 0.4 - 0.2;
        this.speedY = Math.random() * -0.5 - 0.1; // Float upwards
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.opacity = Math.random() * 0.5 + 0.1;
        this.opacityChange = Math.random() * 0.005 + 0.002;
        this.growing = Math.random() > 0.5;
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;

        // Wrap around boundaries
        if (this.x < 0) this.x = canvas.width;
        if (this.x > canvas.width) this.x = 0;
        if (this.y < 0) {
          this.y = canvas.height;
          this.x = Math.random() * canvas.width;
        }

        // Pulse opacity
        if (this.growing) {
          this.opacity += this.opacityChange;
          if (this.opacity >= 0.7) this.growing = false;
        } else {
          this.opacity -= this.opacityChange;
          if (this.opacity <= 0.1) this.growing = true;
        }
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color.replace(/[\d\.]+\)$/, `${this.opacity})`);
        ctx.shadowBlur = this.size * 2;
        ctx.shadowColor = this.color;
        ctx.fill();
        ctx.shadowBlur = 0; // reset shadow
      }
    }

    // Initialize particles
    function initParticles() {
      particlesArray = [];
      const numberOfParticles = Math.floor((canvas.width * canvas.height) / 18000);
      for (let i = 0; i < Math.min(numberOfParticles, 120); i++) {
        particlesArray.push(new Particle());
      }
    }
    initParticles();
    window.addEventListener('resize', initParticles);

    // Animation loop
    function animateParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
        particlesArray[i].draw();
      }
      requestAnimationFrame(animateParticles);
    }
    animateParticles();
  }

  // ==================== E. TRENDING NOW CAROUSEL SCROLL ====================
  const carousel = document.getElementById('trending-carousel');
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');

  if (carousel && prevBtn && nextBtn) {
    const scrollAmount = 300; // Scroll increment

    nextBtn.addEventListener('click', () => {
      carousel.scrollBy({
        left: scrollAmount,
        behavior: 'smooth'
      });
    });

    prevBtn.addEventListener('click', () => {
      carousel.scrollBy({
        left: -scrollAmount,
        behavior: 'smooth'
      });
    });

    // Check boundary positions to toggle disabled buttons
    function checkCarouselScroll() {
      const maxScroll = carousel.scrollWidth - carousel.clientWidth;
      prevBtn.disabled = carousel.scrollLeft <= 5;
      nextBtn.disabled = carousel.scrollLeft >= maxScroll - 5;
    }

    carousel.addEventListener('scroll', checkCarouselScroll);
    window.addEventListener('resize', checkCarouselScroll);
    
    // Call initial check (after small delay to allow formatting layout updates)
    setTimeout(checkCarouselScroll, 100);
  }

  // ==================== E2. TRENDING SERIES CAROUSEL SCROLL ====================
  const seriesCarousel = document.getElementById('series-carousel');
  const seriesPrevBtn = document.getElementById('series-prev');
  const seriesNextBtn = document.getElementById('series-next');

  if (seriesCarousel && seriesPrevBtn && seriesNextBtn) {
    const scrollAmount = 300; // Scroll increment

    seriesNextBtn.addEventListener('click', () => {
      seriesCarousel.scrollBy({
        left: scrollAmount,
        behavior: 'smooth'
      });
    });

    seriesPrevBtn.addEventListener('click', () => {
      seriesCarousel.scrollBy({
        left: -scrollAmount,
        behavior: 'smooth'
      });
    });

    function checkSeriesScroll() {
      const maxScroll = seriesCarousel.scrollWidth - seriesCarousel.clientWidth;
      seriesPrevBtn.disabled = seriesCarousel.scrollLeft <= 5;
      seriesNextBtn.disabled = seriesCarousel.scrollLeft >= maxScroll - 5;
    }

    seriesCarousel.addEventListener('scroll', checkSeriesScroll);
    window.addEventListener('resize', checkSeriesScroll);
    setTimeout(checkSeriesScroll, 100);
  }

  // ==================== F. FAQ ACCORDION TRANSITIONS ====================
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    
    if (question && answer) {
      question.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        
        // Close all other items first (Netflix style)
        faqItems.forEach(otherItem => {
          if (otherItem !== item && otherItem.classList.contains('active')) {
            otherItem.classList.remove('active');
            const otherAnswer = otherItem.querySelector('.faq-answer');
            if (otherAnswer) {
              otherAnswer.style.maxHeight = '0px';
            }
          }
        });

        // Toggle current item
        if (isActive) {
          item.classList.remove('active');
          answer.style.maxHeight = '0px';
        } else {
          item.classList.add('active');
          answer.style.maxHeight = answer.scrollHeight + 'px';
        }
      });
    }
  });

  // ==================== G. INTERSECTION OBSERVER REVEAL ====================
  const revealElements = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        // Unobserve once animated to keep performance optimal
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(el => {
    revealObserver.observe(el);
  });

  // ==================== H. MOVIE DETAILS MODAL SYSTEM ====================
  // Create and append modal markup dynamically (so it is available on home and all subpages automatically)
  const modalHTML = `
    <div id="movie-detail-modal" class="modal-overlay" style="display: none;">
      <div class="modal-content">
        <button class="modal-close-btn" id="modal-close" aria-label="Close details">&times;</button>
        <div class="modal-body">
          <div class="modal-hero">
            <img id="modal-hero-img" src="" alt="Spotlight Banner">
            <div class="modal-hero-overlay"></div>
            <div class="modal-hero-details">
              <h2 id="modal-title"></h2>
              <div class="modal-meta-row">
                <span id="modal-rating" class="modal-rating-badge"></span>
                <span id="modal-year"></span>
                <span id="modal-category" class="genre-tag"></span>
              </div>
              <p id="modal-desc"></p>
              <div class="modal-actions-row">
                <button class="btn btn-primary" id="modal-play-btn">
                  <i data-lucide="play" fill="currentColor" style="width:16px;height:16px;"></i> Play
                </button>
                <button class="btn btn-secondary" id="modal-list-btn">
                  <i data-lucide="plus" style="width:16px;height:16px;"></i> Add to List
                </button>
              </div>
            </div>
          </div>
          <div class="modal-suggestions">
            <h3>More Like This</h3>
            <div class="suggestions-grid" id="modal-suggestions-grid"></div>
          </div>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHTML);

  const modal = document.getElementById('movie-detail-modal');
  const modalClose = document.getElementById('modal-close');
  const modalTitle = document.getElementById('modal-title');
  const modalHeroImg = document.getElementById('modal-hero-img');
  const modalRating = document.getElementById('modal-rating');
  const modalYear = document.getElementById('modal-year');
  const modalCategory = document.getElementById('modal-category');
  const modalDesc = document.getElementById('modal-desc');
  const modalSuggestionsGrid = document.getElementById('modal-suggestions-grid');

  // Helper to fetch metadata from TMDB
  async function fetchFromTMDB(title, isSeries = false) {
    if (!TMDB_API_KEY) return null;
    const apiKey = TMDB_API_KEY;

    try {
      const typeQuery = isSeries ? 'tv' : 'movie';
      const searchUrl = `https://api.themoviedb.org/3/search/${typeQuery}?api_key=${apiKey}&query=${encodeURIComponent(title)}&language=en-US`;
      const response = await fetch(searchUrl);
      if (!response.ok) {
        throw new Error(`TMDB HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (!data.results || data.results.length === 0) {
        return null;
      }

      const result = data.results[0];
      const yearStr = result.release_date || result.first_air_date || '';
      const year = yearStr ? new Date(yearStr).getFullYear() : undefined;

      return {
        title: result.title || result.name || title,
        year: year,
        rating: result.vote_average ? parseFloat(result.vote_average.toFixed(1)) : undefined,
        backdrop: result.backdrop_path 
          ? `https://image.tmdb.org/t/p/w1280${result.backdrop_path}` 
          : null,
        poster: result.poster_path 
          ? `https://image.tmdb.org/t/p/w500${result.poster_path}` 
          : null,
        desc: result.overview || undefined,
        tmdbId: result.id
      };
    } catch (error) {
      console.error("Failed to fetch from TMDB:", error);
      return null;
    }
  }

  function renderModalContent(media) {
    modalTitle.textContent = media.title;
    modalHeroImg.src = media.backdrop || media.image;
    modalHeroImg.alt = `${media.title} backdrop`;
    
    const displayRating = media.rating !== undefined ? media.rating : 'N/A';
    modalRating.innerHTML = `<i data-lucide="star" fill="currentColor" style="width: 14px; height: 14px; display:inline-block; vertical-align:middle; margin-right:3px;"></i>${displayRating}`;
    
    modalYear.textContent = media.year || '';
    modalCategory.textContent = media.category || '';
    modalDesc.textContent = media.desc || 'No description available.';

    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  }

  async function openMediaModal(titleKey) {
    if (!window.STREAMFLIX_DATA) return;
    
    const cleanKey = titleKey.trim();
    let media = window.STREAMFLIX_DATA[cleanKey];
    if (!media) {
      console.warn("No metadata found for title: ", cleanKey);
      return;
    }

    // Set local details first for instant feedback
    renderModalContent(media);

    // Generate suggested movies (same category, excluding this one)
    modalSuggestionsGrid.innerHTML = '';
    
    const suggestions = Object.values(window.STREAMFLIX_DATA).filter(
      item => item.category === media.category && item.title !== media.title
    );

    // Shuffle and pick 4 suggestions
    const shuffled = suggestions.sort(() => 0.5 - Math.random()).slice(0, 4);

    shuffled.forEach(item => {
      const matchingKey = Object.keys(window.STREAMFLIX_DATA).find(
        key => window.STREAMFLIX_DATA[key].title === item.title
      ) || item.title;

      const suggestionCard = document.createElement('div');
      suggestionCard.className = 'movie-card';
      suggestionCard.style.minWidth = 'auto';
      suggestionCard.innerHTML = `
        <img src="${item.poster || item.image}" alt="${item.title}">
        <div class="movie-card-overlay">
          <div class="card-play-btn"><i data-lucide="play" fill="currentColor" style="width:14px;height:14px;"></i></div>
          <h4 class="card-title" style="font-size:0.8rem; margin-bottom:4px;">${item.title}</h4>
          <div class="card-meta" style="font-size:0.65rem; gap:6px;">
            <span class="card-rating"><i data-lucide="star" fill="currentColor" style="width:10px;height:10px;"></i> ${item.rating}</span>
            <span>${item.year}</span>
          </div>
        </div>
      `;

      suggestionCard.addEventListener('click', (e) => {
        e.stopPropagation();
        openMediaModal(matchingKey);
      });

      modalSuggestionsGrid.appendChild(suggestionCard);
    });

    // Display modal and block body scroll
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }

    // Background enrichment from TMDB
    if (TMDB_API_KEY) {
      const isSeries = media.category === 'Series';
      const originalTitle = media.title;

      fetchFromTMDB(originalTitle, isSeries).then(tmdbData => {
        if (tmdbData) {
          // Check if user is still viewing the same movie
          if (modalTitle.textContent === originalTitle || modalTitle.textContent === tmdbData.title) {
            // Update local object temporarily (in-memory)
            media.title = tmdbData.title || media.title;
            media.year = tmdbData.year || media.year;
            media.rating = tmdbData.rating || media.rating;
            media.backdrop = tmdbData.backdrop || media.backdrop;
            media.poster = tmdbData.poster || media.poster;
            media.desc = tmdbData.desc || media.desc;

            // Re-render
            renderModalContent(media);
          }
        }
      });
    }
  }

  function closeMediaModal() {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
  }

  // Bind click event to all cards
  function bindCardClicks() {
    const cards = document.querySelectorAll('.movie-card');
    cards.forEach(card => {
      // Find the card title element
      const titleEl = card.querySelector('.card-title');
      if (titleEl) {
        const titleText = titleEl.textContent.trim();
        card.addEventListener('click', (e) => {
          e.preventDefault();
          // Find matching key in our database
          const matchingKey = Object.keys(window.STREAMFLIX_DATA).find(
            key => key.toLowerCase() === titleText.toLowerCase() || 
                   window.STREAMFLIX_DATA[key].title.toLowerCase() === titleText.toLowerCase()
          );
          if (matchingKey) {
            openMediaModal(matchingKey);
          } else {
            console.warn("Could not find matching key in metadata for: ", titleText);
          }
        });
      }
    });
  }

  // Helper to fetch details for all cards and page hero on load
  function updateAllCardsFromTMDB() {
    if (!TMDB_API_KEY) return;

    // 1. Update all movie cards in grids/carousels
    const cards = document.querySelectorAll('.movie-card');
    cards.forEach(card => {
      const titleEl = card.querySelector('.card-title');
      if (titleEl) {
        const titleText = titleEl.textContent.trim();
        
        // Find matching key in local database
        const localKey = Object.keys(window.STREAMFLIX_DATA).find(
          key => key.toLowerCase() === titleText.toLowerCase() || 
                 window.STREAMFLIX_DATA[key].title.toLowerCase() === titleText.toLowerCase()
        );

        const localMedia = localKey ? window.STREAMFLIX_DATA[localKey] : null;
        const isSeries = localMedia ? localMedia.category === 'Series' : false;

        fetchFromTMDB(titleText, isSeries).then(tmdbData => {
          if (tmdbData) {
            // Update local in-memory database
            if (localMedia) {
              localMedia.title = tmdbData.title || localMedia.title;
              localMedia.year = tmdbData.year || localMedia.year;
              localMedia.rating = tmdbData.rating || localMedia.rating;
              localMedia.backdrop = tmdbData.backdrop || localMedia.backdrop;
              localMedia.poster = tmdbData.poster || localMedia.poster;
              localMedia.desc = tmdbData.desc || localMedia.desc;
            }

            // Update DOM of the card
            const imgEl = card.querySelector('img');
            const ratingEl = card.querySelector('.card-rating');
            const yearEl = card.querySelector('.card-meta span:not(.card-rating):not(.genre-tag)');

            if (imgEl) {
              imgEl.src = tmdbData.poster || tmdbData.backdrop || (localMedia ? localMedia.image : '');
            }
            if (ratingEl) {
              const displayRating = tmdbData.rating !== undefined ? tmdbData.rating : 'N/A';
              ratingEl.innerHTML = `<i data-lucide="star" fill="currentColor" style="width: 12px; height: 12px; display:inline-block; vertical-align:middle; margin-right:2px;"></i> ${displayRating}`;
            }
            if (yearEl && tmdbData.year) {
              yearEl.textContent = tmdbData.year;
            }

            if (typeof lucide !== 'undefined') {
              lucide.createIcons();
            }
          }
        });
      }
    });

    // 2. Also update Hero spotlight details dynamically
    const heroTitleEl = document.querySelector('.hero-content .hero-title');
    if (heroTitleEl) {
      const heroTitleText = heroTitleEl.textContent.trim();
      const localKey = Object.keys(window.STREAMFLIX_DATA).find(
        key => key.toLowerCase() === heroTitleText.toLowerCase() || 
               window.STREAMFLIX_DATA[key].title.toLowerCase() === heroTitleText.toLowerCase()
      );

      if (localKey) {
        const localMedia = window.STREAMFLIX_DATA[localKey];
        const isSeries = localMedia ? localMedia.category === 'Series' : false;

        fetchFromTMDB(heroTitleText, isSeries).then(tmdbData => {
          if (tmdbData) {
            const heroBg = document.getElementById('hero-bg-img');
            const heroDesc = document.querySelector('.hero-content .hero-desc');
            
            if (heroBg && tmdbData.backdrop) {
              heroBg.src = tmdbData.backdrop;
            }
            if (heroDesc && tmdbData.desc) {
              heroDesc.textContent = tmdbData.desc;
            }
          }
        });
      }
    }
  }

  // Perform card click bindings and update images from TMDB on load
  bindCardClicks();
  updateAllCardsFromTMDB();

  // Close listeners
  if (modalClose) {
    modalClose.addEventListener('click', closeMediaModal);
  }
  
  window.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeMediaModal();
    }
  });

  // Export binding function in case cards are rendered asynchronously later
  window.bindCardClicks = bindCardClicks;
});
