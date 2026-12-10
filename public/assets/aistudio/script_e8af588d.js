/**
 * BIG BANG STUDIO — PURE JAVASCRIPT
 * No dependencies, no frameworks. Runs directly in any browser.
 */

/* ---------------------------------------------------------------
   0. CONTENT HYDRATION
   The page ships with static fallback markup. When the JSON
   manifests are reachable, they take over rendering so content
   can be updated without touching the HTML.
   --------------------------------------------------------------- */

const CONTENT = {
  projects: null,
  instagram: null
};

function escapeHTML(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function fetchManifest(path) {
  try {
    const res = await fetch(`${path}?v=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn(`[content] Could not load ${path}; keeping static markup.`, err);
    return null;
  }
}

async function hydrateContent() {
  const [projects, instagram] = await Promise.all([
    fetchManifest('content/projects.json'),
    fetchManifest('content/instagram.json')
  ]);

  if (projects && Array.isArray(projects.projects)) CONTENT.projects = projects.projects;
  if (instagram) CONTENT.instagram = instagram;
}

function renderWorkGrid() {
  const grid = document.getElementById('work-grid');
  if (!grid || !CONTENT.projects || !CONTENT.projects.length) return;

  grid.innerHTML = CONTENT.projects.map(project => {
    const gradient = Number(project.gradient) || 1;
    return `
      <article class="work-card" data-category="${escapeHTML(project.category || 'brand')}" data-project="${escapeHTML(project.id)}">
        <div class="work-card-media">
          <div class="media-placeholder gradient-${gradient}">
            <div class="card-visual-text">${escapeHTML(project.visualText || project.title || '')}</div>
            ${project.image ? `<img src="${escapeHTML(project.image)}" alt="${escapeHTML(project.alt || project.title || '')}" loading="lazy" />` : ''}
            <div class="media-overlay">
              <span class="view-tag">VIEW CASE STUDY</span>
            </div>
          </div>
        </div>
        <div class="work-card-info">
          <div class="card-meta">
            <span class="card-client">${escapeHTML(project.client || '')}</span>
            <span class="card-award">${escapeHTML(project.award || '')}</span>
          </div>
          <h3 class="card-title">${escapeHTML(project.title || '')}</h3>
          <p class="card-desc">${escapeHTML(project.description || '')}</p>
        </div>
      </article>
    `;
  }).join('');

  // If a referenced image fails, remove it so the gradient shows through.
  grid.querySelectorAll('.media-placeholder img').forEach(img => {
    img.addEventListener('error', () => img.remove());
  });
}

function formatPostDate(value) {
  if (!value) return '';
  const d = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return String(value).toUpperCase();
  const formatted = d
    .toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })
    .toUpperCase();

  if (currentLang !== 'ZL') return formatted;
  const months = {
    JAN: 'JAN', FEB: 'FEB', MAR: 'MTA', APR: 'APR', MAY: 'MEI', JUN: 'JUN',
    JUL: 'JUL', AUG: 'AGO', SEP: 'SEP', OCT: 'OKT', NOV: 'NOV', DEC: 'DIS'
  };
  return formatted.replace(/\b(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\b/g, m => months[m]);
}

function renderInstagramFeed() {
  const grid = document.getElementById('feed-grid');
  if (!grid) return;

  const data = CONTENT.instagram;
  const posts = (data && Array.isArray(data.posts)) ? data.posts : [];

  const handleText = document.getElementById('feed-handle-text');
  const handleLink = document.getElementById('feed-handle-link');
  if (data && data.profile && data.profile.handle) {
    if (handleText) handleText.textContent = `@${data.profile.handle}`;
    if (handleLink) {
      handleLink.hidden = false;
    }
  } else if (handleLink) {
    // No account to attribute: hide the handle pill entirely.
    handleLink.hidden = true;
  }

  const empty = document.getElementById('feed-empty');
  const section = document.getElementById('feed');

  if (!posts.length) {
    // Nothing published yet: hide the whole section rather than show a
    // "feed awaiting content" placeholder to visitors.
    if (empty) empty.hidden = true;
    grid.hidden = true;
    grid.innerHTML = '';
    if (section) section.hidden = true;
    return;
  }

  if (section) section.hidden = false;
  if (empty) empty.hidden = true;
  grid.hidden = false;

  grid.innerHTML = posts.map(post => {
    const isVideo = post.type === 'video';
    const wrapper = 'div';
    const linkAttrs = '';

    const media = isVideo
      ? `<video src="${escapeHTML(post.src)}"${post.poster ? ` poster="${escapeHTML(post.poster)}"` : ''} muted loop playsinline preload="metadata"></video>`
      : `<img src="${escapeHTML(post.src)}" alt="${escapeHTML(post.alt || post.title || '')}" loading="lazy" />`;

    return `
      <${wrapper} class="feed-item"${linkAttrs}>
        ${media}
        <span class="feed-badge${isVideo ? ' feed-badge--video' : ''}">${isVideo ? 'REEL' : 'POST'}</span>
        <span class="feed-item-overlay">
          <span class="feed-item-caption">${escapeHTML(post.caption || post.title || '')}</span>
          <span class="feed-item-meta">
            <span>${escapeHTML(formatPostDate(post.date))}</span>
            <span class="feed-item-cat">${escapeHTML(post.category || '')}</span>
          </span>
        </span>
      </${wrapper}>
    `;
  }).join('');

  grid.querySelectorAll('.feed-item').forEach(item => {
    const media = item.querySelector('img, video');

    if (media && media.tagName === 'IMG') {
      media.addEventListener('error', () => item.classList.add('is-missing'));
    }

    if (media && media.tagName === 'VIDEO') {
      item.addEventListener('mouseenter', () => {
        const play = media.play();
        if (play && typeof play.catch === 'function') play.catch(() => {});
      });
      item.addEventListener('mouseleave', () => {
        media.pause();
        media.currentTime = 0;
      });
    }
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  // --- Content hydration (must run before bindings that query the DOM) ---
  await hydrateContent();
  renderWorkGrid();
  renderInstagramFeed();
  translateTree(document.body);

  // --- 1. Dynamic Footer Year ---
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // --- 2. Language Toggle (EN / ZL) ---
  const langToggleBtn = document.getElementById('lang-toggle');
  const mobileLangToggleBtn = document.getElementById('mobile-lang-toggle');

  function toggleLanguage() {
    setLanguage(currentLang === 'EN' ? 'ZL' : 'EN');
  }

  if (langToggleBtn) langToggleBtn.addEventListener('click', toggleLanguage);
  if (mobileLangToggleBtn) mobileLangToggleBtn.addEventListener('click', toggleLanguage);

  // --- 3. Mobile Menu Drawer Toggle ---
  const mobileToggle = document.getElementById('mobile-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('open');
      mobileToggle.classList.toggle('active', isOpen);
      mobileToggle.setAttribute('aria-expanded', isOpen);
      mobileDrawer.setAttribute('aria-hidden', !isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close mobile drawer when clicking a link
    mobileDrawer.querySelectorAll('.mobile-nav-item').forEach(link => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        mobileToggle.classList.remove('active');
        mobileToggle.setAttribute('aria-expanded', 'false');
        mobileDrawer.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      });
    });
  }

  // --- 3.5. Landing Lockup Collapse ---
  // Keep the symbol + wordmark at the top; once scrolled, drop the wordmark
  // so the mark carries the brand from then on.
  const navbar = document.getElementById('navbar');
  if (navbar) {
    const syncNavLockup = () => {
      navbar.classList.toggle('is-scrolled', window.pageYOffset > 24);
    };
    syncNavLockup();
    window.addEventListener('scroll', syncNavLockup, { passive: true });
  }

  // --- 4. Active Nav Highlight on Scroll ---
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links .nav-item');

  function updateActiveNav() {
    const scrollY = window.pageYOffset;
    sections.forEach(section => {
      const sectionHeight = section.offsetHeight;
      const sectionTop = section.offsetTop - 120;
      const sectionId = section.getAttribute('id');

      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });

  // --- 5. Portfolio Work Filter Tabs ---
  const filterBtns = document.querySelectorAll('.filter-btn');
  const workCards = document.querySelectorAll('.work-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const filterVal = btn.getAttribute('data-filter');

      workCards.forEach(card => {
        const cardCat = card.getAttribute('data-category');
        if (filterVal === 'all' || cardCat === filterVal) {
          card.style.display = 'block';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 10);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(12px)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 200);
        }
      });
    });
  });

  // --- 6. Case Study Detail Modal ---
  const projectData = {};

  // Normalise a project's media into a flat list of { src, alt } slides.
  function normaliseImages(project) {
    const list = Array.isArray(project.images) ? project.images : [];
    const slides = list
      .map(item => (typeof item === 'string' ? { src: item, alt: '' } : item && item.src ? { src: item.src, alt: item.alt || '' } : null))
      .filter(Boolean);

    // Fall back to the card image only when there is no video: a video-led
    // case study should show the player on its own, not the poster twice.
    if (!slides.length && project.image && !project.video) {
      slides.push({ src: project.image, alt: project.alt || project.title || '' });
    }
    return slides;
  }

  // Prefer case-study copy from content/projects.json when it loaded
  if (CONTENT.projects && CONTENT.projects.length) {
    Object.keys(projectData).forEach(key => delete projectData[key]);
    CONTENT.projects.forEach(project => {
      projectData[project.id] = {
        client: project.client || '',
        title: project.title || '',
        award: project.award || '',
        gradient: `gradient-${Number(project.gradient) || 1}`,
        overview: project.overview || project.description || '',
        challenge: project.challenge || '',
        solution: project.solution || '',
        disciplines: Array.isArray(project.disciplines) ? project.disciplines : [],
        year: project.year || '',
        images: normaliseImages(project),
        video: project.video || '',
        poster: project.poster || '',
        planning: Array.isArray(project.planning) ? project.planning : [],
        planningLabel: project.planningLabel || ''
      };
    });
  }

  const projectModal = document.getElementById('project-modal');
  const modalContent = document.getElementById('modal-content');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalBackdrop = document.getElementById('modal-backdrop');

  function renderSlideshow(images, label, extraClass) {
    const slides = images.map((img, i) => `
      <figure class="slideshow-slide" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${images.length}">
        <img src="${escapeHTML(img.src)}" alt="${escapeHTML(img.alt || `${label} — ${i + 1}`)}" loading="${i === 0 ? 'eager' : 'lazy'}" decoding="async" draggable="false" />
      </figure>`).join('');

    const dots = images.map((img, i) => `
      <button type="button" class="slideshow-dot${i === 0 ? ' is-active' : ''}" data-index="${i}"
        aria-label="Go to image ${i + 1}"${i === 0 ? ' aria-current="true"' : ''}></button>`).join('');

    return `<div class="modal-slideshow${images.length > 20 ? ' is-long' : ''}${extraClass ? ` ${extraClass}` : ''}" data-slideshow>
      <div class="slideshow-viewport">
        <div class="slideshow-track">${slides}</div>
        <button type="button" class="slideshow-btn slideshow-btn--prev" aria-label="Previous image">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>
        </button>
        <button type="button" class="slideshow-btn slideshow-btn--next" aria-label="Next image">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>
        </button>
        <span class="slideshow-count" aria-live="polite"><span data-slide-current>1</span> / ${images.length}</span>
      </div>
      <div class="slideshow-dots" role="tablist" aria-label="Choose image">${dots}</div>
    </div>`;
  }

  function renderModalMedia(data) {
    const images = data.images || [];
    const planning = Array.isArray(data.planning) ? data.planning : [];
    const label = (data.client || data.title).toUpperCase();
    let media = '';

    if (data.video) {
      media += `<div class="modal-video">
        <video src="${escapeHTML(data.video)}"${data.poster ? ` poster="${escapeHTML(data.poster)}"` : ''} controls playsinline preload="metadata"></video>
      </div>`;
    }

    if (images.length > 1) {
      media += renderSlideshow(images, label);
    } else if (images.length === 1) {
      media += `<figure class="modal-figure">
        <img src="${escapeHTML(images[0].src)}" alt="${escapeHTML(images[0].alt || label)}" />
      </figure>`;
    } else if (!data.video) {
      media += `<div class="modal-banner ${data.gradient}">
        <span>${label}</span>
      </div>`;
    }

    if (planning.length) {
      const planningLabel = data.planningLabel || 'SEE PLANNING PHASE';
      media += `<div class="planning">
        <button type="button" class="planning-toggle" data-planning-toggle data-label="${escapeHTML(planningLabel)}"
          aria-expanded="false" aria-controls="planning-panel">
          <span>${escapeHTML(planningLabel)}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
        </button>
        <div class="planning-panel" id="planning-panel" data-planning-panel hidden>
          <h3 class="modal-section-title">PLANNING PHASE</h3>
          ${renderSlideshow(planning, 'Planning phase', 'planning-slideshow')}
        </div>
      </div>`;
    }

    return media;
  }

  const slideshowInstances = new Map();

  function initSlideshow(root) {
    if (!root || slideshowInstances.has(root)) return;
    slideshowInstances.set(root, setupSlideshow(root));
  }

  function destroySlideshow(root) {
    const cleanup = slideshowInstances.get(root);
    if (typeof cleanup === 'function') cleanup();
    slideshowInstances.delete(root);
  }

  function destroyAllSlideshows() {
    slideshowInstances.forEach(cleanup => {
      if (typeof cleanup === 'function') cleanup();
    });
    slideshowInstances.clear();
  }

  function setupSlideshow(root) {
    if (!root) return null;

    const track = root.querySelector('.slideshow-track');
    const slides = Array.from(track.querySelectorAll('.slideshow-slide'));
    const viewport = root.querySelector('.slideshow-viewport');
    const prevBtn = root.querySelector('.slideshow-btn--prev');
    const nextBtn = root.querySelector('.slideshow-btn--next');
    const currentEl = root.querySelector('[data-slide-current]');
    const dots = Array.from(root.querySelectorAll('.slideshow-dot'));

    let index = 0;
    let dragStartX = null;

    // Wake up neighbouring slides so paging stays instant with long galleries.
    function prime(position) {
      const slide = slides[((position % slides.length) + slides.length) % slides.length];
      const img = slide && slide.querySelector('img');
      if (img && img.loading === 'lazy') img.loading = 'eager';
    }

    function go(next) {
      index = (next + slides.length) % slides.length;
      track.style.transform = `translateX(${-index * 100}%)`;
      if (currentEl) currentEl.textContent = String(index + 1);
      dots.forEach((dot, i) => {
        dot.classList.toggle('is-active', i === index);
        if (i === index) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
      slides.forEach((slide, i) => slide.setAttribute('aria-hidden', i === index ? 'false' : 'true'));
      const activeImg = slides[index] && slides[index].querySelector('img');
      if (activeImg) applyAspect(activeImg);
      prime(index + 1);
      prime(index - 1);
    }

    function onKeydown(e) {
      if (e.key === 'ArrowRight') {
        go(index + 1);
        e.preventDefault();
      } else if (e.key === 'ArrowLeft') {
        go(index - 1);
        e.preventDefault();
      }
    }

    if (prevBtn) prevBtn.addEventListener('click', () => go(index - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => go(index + 1));
    dots.forEach(dot => dot.addEventListener('click', () => go(Number(dot.dataset.index))));

    viewport.addEventListener('pointerdown', e => { dragStartX = e.clientX; });
    viewport.addEventListener('pointercancel', () => { dragStartX = null; });
    viewport.addEventListener('pointerup', e => {
      if (dragStartX === null) return;
      const dx = e.clientX - dragStartX;
      dragStartX = null;
      if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
    });

    document.addEventListener('keydown', onKeydown);

    // Fit the frame to whichever image is showing, so a mixed-orientation
    // gallery isn't letterboxed into one shape.
    function applyAspect(img) {
      if (!img || !img.naturalWidth || !img.naturalHeight) return;
      const ratio = img.naturalWidth / img.naturalHeight;
      const safe = Math.min(Math.max(ratio, 0.5), 1.85);
      root.style.setProperty('--slide-aspect', String(safe));
    }

    slides.forEach((slide, i) => {
      const img = slide.querySelector('img');
      if (!img) return;
      if (img.complete) {
        if (i === 0) applyAspect(img);
      } else {
        img.addEventListener('load', () => {
          if (i === index) applyAspect(img);
        }, { once: true });
      }
    });

    go(0);

    return () => document.removeEventListener('keydown', onKeydown);
  }

  function openProjectModal(projectId) {
    const data = projectData[projectId];
    if (!data || !projectModal || !modalContent) return;

    destroyAllSlideshows();

    const metaLine = [data.client, data.award, data.year].filter(Boolean).join('</span><span>•</span><span>');

    modalContent.innerHTML = `
      <div class="modal-header-meta">
        <span>${metaLine}</span>
      </div>
      <h2 class="modal-title">${data.title}</h2>
      ${renderModalMedia(data)}
      <h3 class="modal-section-title">THE BRIEF & OVERVIEW</h3>
      <p class="modal-body">${data.overview}</p>
      ${data.challenge ? `<h3 class="modal-section-title">THE CHALLENGE</h3>
      <p class="modal-body">${data.challenge}</p>` : ''}
      ${data.solution ? `<h3 class="modal-section-title">OUR SOLUTION</h3>
      <p class="modal-body">${data.solution}</p>` : ''}
      <div class="modal-credits">
        ${data.client ? `<div class="credit-item">
          <span class="credit-role">CLIENT</span>
          <span class="credit-val">${data.client}</span>
        </div>` : ''}
        <div class="credit-item">
          <span class="credit-role">DISCIPLINES</span>
          <span class="credit-val">${data.disciplines.length ? data.disciplines.map(i18nText).join(', ') : i18nText('Photography')}</span>
        </div>
        ${data.award ? `<div class="credit-item">
          <span class="credit-role">ACCOLADES</span>
          <span class="credit-val">${data.award}</span>
        </div>` : ''}
        <div class="credit-item">
          <span class="credit-role">STUDIO</span>
          <span class="credit-val">Big Bang Studio</span>
        </div>
      </div>
    `;

    translateTree(modalContent);
    slideshowInstances.clear();

    // Only galleries that are actually visible get wired up: the planning
    // phase stays empty until its button opens it.
    modalContent.querySelectorAll('[data-slideshow]').forEach(root => {
      if (!root.closest('[hidden]')) initSlideshow(root);
    });

    projectModal.classList.add('open');
    projectModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeProjectModal() {
    if (!projectModal) return;
    destroyAllSlideshows();
    projectModal.classList.remove('open');
    projectModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  workCards.forEach(card => {
    card.addEventListener('click', () => {
      const pId = card.getAttribute('data-project');
      if (pId) openProjectModal(pId);
    });
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeProjectModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeProjectModal);

  // Planning phase toggle (e.g. Motion Study: video first, boards on demand).
  if (modalContent) {
    modalContent.addEventListener('click', (e) => {
      const toggle = e.target.closest('[data-planning-toggle]');
      if (!toggle) return;

      const panel = modalContent.querySelector('[data-planning-panel]');
      if (!panel) return;

      const label = toggle.querySelector('span');
      const openLabel = toggle.getAttribute('data-label') || 'SEE PLANNING PHASE';
      const root = panel.querySelector('[data-slideshow]');

      if (panel.hidden) {
        panel.hidden = false;
        toggle.setAttribute('aria-expanded', 'true');
        setEnglishText(label, 'HIDE PLANNING PHASE');
        translateTree(panel);
        if (root) {
          root.querySelector('.slideshow-track').style.transform = 'translateX(0%)';
          initSlideshow(root);
        }
      } else {
        if (root) destroySlideshow(root);
        panel.hidden = true;
        toggle.setAttribute('aria-expanded', 'false');
        setEnglishText(label, openLabel);
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && projectModal && projectModal.classList.contains('open')) {
      closeProjectModal();
    }
  });

  // --- 7. Contact Form Validation & Feedback ---
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');

  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      let isValid = true;
      const nameInput = document.getElementById('contact-name');
      const emailInput = document.getElementById('contact-email');
      const messageInput = document.getElementById('contact-message');

      // Clear previous error states
      [nameInput, emailInput, messageInput].forEach(input => {
        if (input && input.parentElement) {
          input.parentElement.classList.remove('has-error');
        }
      });

      // Name check
      if (!nameInput.value.trim()) {
        nameInput.parentElement.classList.add('has-error');
        isValid = false;
      }

      // Email check
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailInput.value.trim() || !emailRegex.test(emailInput.value.trim())) {
        emailInput.parentElement.classList.add('has-error');
        isValid = false;
      }

      // Message check
      if (!messageInput.value.trim()) {
        messageInput.parentElement.classList.add('has-error');
        isValid = false;
      }

      if (isValid) {
        const submitBtn = document.getElementById('submit-btn');
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = `
            <span>TRANSMITTING...</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10" stroke-opacity="0.25"/>
              <path d="M12 2a10 10 0 0 1 10 10" />
            </svg>
          `;
          translateTree(submitBtn);
        }

        setTimeout(() => {
          formStatus.className = 'form-status success';
          setEnglishText(formStatus, 'Thank you. Your inquiry has been dispatched to our Global Pitch & Inquiries desk. We will respond within 24 hours.');
          contactForm.reset();

          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = `
              <span>INQUIRY SENT</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 6L9 17l-5-5"/>
              </svg>
            `;
            translateTree(submitBtn);
            setTimeout(() => {
              submitBtn.innerHTML = `
                <span>SEND INQUIRY</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              `;
              translateTree(submitBtn);
            }, 4000);
          }
        }, 800);
      }
    });
  }

  // --- 8. Back to Top Smooth Scroll ---
  const backToTopBtn = document.getElementById('back-to-top');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  // --- 9. Interactive Hero Globe ---
  const heroSection = document.querySelector('.hero-section');
  const heroMark = document.querySelector('.hero-mark');
  const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (heroSection && heroMark && finePointer && !reducedMotion) {
    heroSection.addEventListener('pointermove', (e) => {
      const rect = heroSection.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;

      heroMark.style.setProperty('--hero-rotate-x', `${(-y * 16).toFixed(2)}deg`);
      heroMark.style.setProperty('--hero-rotate-y', `${(x * 20).toFixed(2)}deg`);
      heroMark.style.setProperty('--hero-shift-x', `${(x * 28).toFixed(1)}px`);
      heroMark.style.setProperty('--hero-shift-y', `${(y * 20).toFixed(1)}px`);
    });

    heroSection.addEventListener('pointerleave', () => {
      heroMark.style.removeProperty('--hero-rotate-x');
      heroMark.style.removeProperty('--hero-rotate-y');
      heroMark.style.removeProperty('--hero-shift-x');
      heroMark.style.removeProperty('--hero-shift-y');
    });
  }

  // --- 10. Scroll-Triggered Reveal Animation (Premium Section Fades) ---
  function initScrollReveal() {
    // Select elements to reveal on scroll
    const revealTargets = [
      { selector: '.section-header', type: 'reveal', stagger: false },
      { selector: '.work-card', type: 'card', stagger: true },
      { selector: '.service-item', type: 'reveal', stagger: true },
      { selector: '.about-text-col', type: 'reveal', stagger: false },
      { selector: '.stat-card', type: 'card', stagger: true },
      { selector: '.location-card', type: 'card', stagger: true },
      { selector: '.news-item', type: 'reveal', stagger: true },
      { selector: '.careers-intro', type: 'reveal', stagger: false },
      { selector: '.job-item', type: 'reveal', stagger: true },
      { selector: '.contact-form-wrap', type: 'reveal', stagger: false },
      { selector: '.contact-info-wrap', type: 'reveal', stagger: false },
      { selector: '.footer-brand-huge', type: 'reveal', stagger: false },
      { selector: '.footer-bottom', type: 'reveal', stagger: false }
    ];

    const elementsToObserve = [];

    revealTargets.forEach(group => {
      const items = document.querySelectorAll(group.selector);
      items.forEach((item, index) => {
        const className = group.type === 'card' ? 'js-scroll-reveal-card' : 'js-scroll-reveal';
        item.classList.add(className);

        // Apply subtle staggered delays for grids and lists
        if (group.stagger) {
          const delay = (index % 4) * 0.12; // 0s, 0.12s, 0.24s, 0.36s
          item.style.transitionDelay = `${delay}s`;
        }

        elementsToObserve.push(item);
      });
    });

    if ('IntersectionObserver' in window) {
      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            // Unobserve after revealing for performance and permanence
            observer.unobserve(entry.target);
          }
        });
      }, {
        root: null,
        rootMargin: '0px 0px -50px 0px', // Trigger slightly before it hits bottom of viewport
        threshold: 0.12
      });

      elementsToObserve.forEach(el => {
        // If element is already above or within the viewport at load time, reveal immediately
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.85) {
          el.classList.add('is-visible');
        } else {
          revealObserver.observe(el);
        }
      });
    } else {
      // Fallback for browsers without IntersectionObserver
      elementsToObserve.forEach(el => el.classList.add('is-visible'));
    }
  }

  initScrollReveal();
});
