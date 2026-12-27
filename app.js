/* ==========================================================================
   Fenil & Shivani — Royal Wedding Invitation Interactive Controller
   ========================================================================== */

(function () {
  const WEDDING_TARGET_ISO = '2027-02-14T20:00:00+05:30';
  const HASHTAG = '#FenilWedsShivani';
  const SHARE_MESSAGE =
    'You are warmly invited to celebrate the wedding of Fenil Mali & Shivani Mali (12–14 February 2027, Surat, Gujarat).';

  const GALLERY_ITEMS = [
    { src: 'assets/images/gallery/gallery-1.jpg?v=2', caption: 'Golden sunshine & endless smiles together' },
    { src: 'assets/images/gallery/gallery-2.jpg?v=2', caption: 'Laughter that feels like home' },
    { src: 'assets/images/gallery/gallery-3.jpg?v=2', caption: 'Every glance says forever' },
    { src: 'assets/images/gallery/gallery-4.jpg?v=2', caption: 'Lost in a moment of love' },
    { src: 'assets/images/gallery/gallery-5.jpg?v=2', caption: 'Glowing brighter side by side' },
  ];

  const CALENDAR_EVENTS = {
    haldi: {
      title: 'Haldi Ceremony — Fenil & Shivani',
      start: '20270212T100000',
      end: '20270212T130000',
      location: 'Singapuri Wadi, Salabatpura, Surat, Gujarat',
      description: 'Haldi ceremony of Fenil Mali & Shivani Mali. Map: https://maps.app.goo.gl/CbDBNnUndEsnfFiG8?g_st=ac',
    },
    sangeet: {
      title: 'Sangeet Night — Fenil & Shivani',
      start: '20270212T190000',
      end: '20270212T230000',
      location: 'Singapuri Wadi, Salabatpura, Surat, Gujarat',
      description: 'Sangeet celebration of Fenil Mali & Shivani Mali. Map: https://maps.app.goo.gl/CbDBNnUndEsnfFiG8?g_st=ac',
    },
    saatak: {
      title: 'Saatak Ceremony — Fenil & Shivani',
      start: '20270213T110000',
      end: '20270213T140000',
      location: 'Purple Iris Party Plot, Pal Gam, Surat, Gujarat',
      description: 'Saatak ceremony of Fenil Mali & Shivani Mali. Map: https://maps.app.goo.gl/yAi6eA1z88QS8zom7?g_st=ac',
    },
    reception: {
      title: 'Reception — Fenil & Shivani',
      start: '20270213T190000',
      end: '20270213T230000',
      location: 'Purple Iris Party Plot, Pal Gam, Surat, Gujarat',
      description: 'Wedding Reception of Fenil Mali & Shivani Mali. Map: https://maps.app.goo.gl/yAi6eA1z88QS8zom7?g_st=ac',
    },
    wedding: {
      title: 'Wedding Ceremony — Fenil & Shivani',
      start: '20270214T200000',
      end: '20270214T235900',
      location: 'Jogani Nagar Party Plot, Near Jyotindra Dave Garden, Adajan, Surat, Gujarat',
      description: 'With the blessings of our families, we joyfully invite you to celebrate the wedding of Fenil Mali & Shivani Mali. Map: https://maps.app.goo.gl/5Uwcu4X8PagTJvpB6',
    },
  };

  /* ------------------------------------------------------------------------
     Toast Helper
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2400);
  }

  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast(successMsg);
    } catch (_) {
      showToast('Unable to copy');
    }
  }

  /* ------------------------------------------------------------------------
     1. Ambient Sparkles & Falling Petals
     ------------------------------------------------------------------------ */
  function createSparkles(containerId, count, isDust) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('span');
      dot.className = isDust ? 'dust-dot' : 'intro-sparkle';
      const size = (Math.random() * 4 + 2).toFixed(1);
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.left = `${(Math.random() * 100).toFixed(1)}%`;
      dot.style.top = `${(Math.random() * 100).toFixed(1)}%`;
      dot.style.animationDuration = `${(Math.random() * (isDust ? 8 : 3.5) + (isDust ? 8 : 2.2)).toFixed(1)}s`;
      dot.style.animationDelay = `${(-Math.random() * 8).toFixed(1)}s`;
      frag.appendChild(dot);
    }
    container.appendChild(frag);
  }

  function createPetals() {
    const layer = document.getElementById('petalsLayer');
    if (!layer) return;
    const colors = [
      'rgba(244, 179, 52, 0.72)',  // Marigold gold
      'rgba(229, 134, 42, 0.65)',  // Marigold orange
      'rgba(181, 48, 66, 0.6)',    // Royal rose maroon
      'rgba(237, 176, 176, 0.68)', // Blush petal
    ];
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 16; i++) {
      const p = document.createElement('span');
      p.className = 'petal';
      const size = (Math.random() * 6 + 7).toFixed(1);
      p.style.width = `${size}px`;
      p.style.height = `${(size * 1.15).toFixed(1)}px`;
      p.style.left = `${(Math.random() * 96 + 2).toFixed(1)}%`;
      p.style.background = colors[i % colors.length];
      p.style.setProperty('--drift', `${(Math.random() * 70 - 35).toFixed(0)}px`);
      p.style.animationDuration = `${(Math.random() * 8 + 10).toFixed(1)}s`;
      p.style.animationDelay = `${(-Math.random() * 14).toFixed(1)}s`;
      frag.appendChild(p);
    }
    layer.appendChild(frag);
  }

  createSparkles('ambientDust', 28, true);
  createSparkles('introSparkles', 36, false);
  createPetals();

  /* ------------------------------------------------------------------------
     2. Royal Scroll Intro Unroll + Background Music Auto-Start
     ------------------------------------------------------------------------ */
  const introOverlay = document.getElementById('introOverlay');
  let isUnrolled = false;

  function unrollInvitation() {
    if (isUnrolled || !introOverlay) return;
    isUnrolled = true;
    introOverlay.classList.add('is-unrolling');
    document.body.classList.remove('scroll-locked');

    // Start soothing royal background music cleanly inside the user gesture
    if (window.royalMusic) {
      window.royalMusic.play();
    }

    setTimeout(() => {
      introOverlay.classList.add('is-hidden');
    }, 900);
  }

  function replayScroll() {
    closeDrawer();
    window.scrollTo({ top: 0, behavior: 'instant' });
    isUnrolled = false;
    introOverlay.classList.remove('is-hidden', 'is-unrolling');
    document.body.classList.add('scroll-locked');
  }

  if (introOverlay) {
    introOverlay.addEventListener('click', unrollInvitation);
    introOverlay.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        unrollInvitation();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Floating Background Music Button Sync
     ------------------------------------------------------------------------ */
  const musicBtn = document.getElementById('musicToggle');
  if (musicBtn && window.royalMusic) {
    window.royalMusic.onChange((playing) => {
      musicBtn.classList.toggle('is-playing', playing);
      musicBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    });
    musicBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      window.royalMusic.toggle();
    });
  }

  /* ------------------------------------------------------------------------
     4. Slide-In Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menuToggle');
  const royalDrawer = document.getElementById('royalDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const drawerClose = document.getElementById('drawerClose');
  const replayBtn = document.getElementById('replayScrollBtn');

  function openDrawer() {
    royalDrawer.classList.add('is-open');
    drawerBackdrop.classList.add('is-open');
    menuToggle.setAttribute('aria-expanded', 'true');
  }

  function closeDrawer() {
    royalDrawer.classList.remove('is-open');
    drawerBackdrop.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }

  if (menuToggle) menuToggle.addEventListener('click', openDrawer);
  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeDrawer);
  if (replayBtn) replayBtn.addEventListener('click', replayScroll);
  document.querySelectorAll('.drawer-links a').forEach((a) => {
    a.addEventListener('click', () => {
      if (!isUnrolled) unrollInvitation();
      closeDrawer();
    });
  });

  /* ------------------------------------------------------------------------
     5. Intersection Observer for Scroll Reveals
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -36px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     6. Live Countdown Timer (IST)
     ------------------------------------------------------------------------ */
  const cdDays = document.getElementById('cdDays');
  const cdHours = document.getElementById('cdHours');
  const cdMinutes = document.getElementById('cdMinutes');
  const cdSeconds = document.getElementById('cdSeconds');
  const cdCaption = document.getElementById('countdownCaption');
  const targetMs = new Date(WEDDING_TARGET_ISO).getTime();

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function updateCountdown() {
    const diff = targetMs - Date.now();
    if (diff <= 0) {
      if (cdDays) cdDays.textContent = '00';
      if (cdHours) cdHours.textContent = '00';
      if (cdMinutes) cdMinutes.textContent = '00';
      if (cdSeconds) cdSeconds.textContent = '00';
      if (cdCaption) cdCaption.textContent = 'Celebrating Fenil & Shivani!';
      return;
    }
    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    if (cdDays) cdDays.textContent = String(days).padStart(days >= 100 ? 3 : 2, '0');
    if (cdHours) cdHours.textContent = pad2(hours);
    if (cdMinutes) cdMinutes.textContent = pad2(mins);
    if (cdSeconds) cdSeconds.textContent = pad2(secs);
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ------------------------------------------------------------------------
     7. Interactive 3D Carved Royal Doors (Scroll auto-open + Tap toggle)
     ------------------------------------------------------------------------ */
  const doorsStage = document.getElementById('doorsStage');
  let userToggledDoors = false;

  if (doorsStage) {
    doorsStage.addEventListener('click', () => {
      userToggledDoors = true;
      doorsStage.classList.toggle('is-open');
    });
    doorsStage.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        userToggledDoors = true;
        doorsStage.classList.toggle('is-open');
      }
    });

    if ('IntersectionObserver' in window) {
      const doorIO = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !userToggledDoors) {
              setTimeout(() => {
                if (!userToggledDoors) doorsStage.classList.add('is-open');
              }, 380);
            }
          });
        },
        { threshold: 0.48 }
      );
      doorIO.observe(doorsStage);
    }
  }

  /* ------------------------------------------------------------------------
     8. Add to Calendar (.ics download for each ceremony)
     ------------------------------------------------------------------------ */
  function downloadIcs(key) {
    const ev = CALENDAR_EVENTS[key];
    if (!ev) return;
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Fenil & Shivani Wedding//EN',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      `DTSTART;TZID=Asia/Kolkata:${ev.start}`,
      `DTEND;TZID=Asia/Kolkata:${ev.end}`,
      `SUMMARY:${ev.title}`,
      `LOCATION:${ev.location}`,
      `DESCRIPTION:${ev.description}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fenil-shivani-${key}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Calendar invite downloaded');
  }

  document.querySelectorAll('[data-ics]').forEach((btn) => {
    btn.addEventListener('click', () => downloadIcs(btn.dataset.ics));
  });

  /* ------------------------------------------------------------------------
     9. Gallery Carousel + Touch Swipe + Lightbox
     ------------------------------------------------------------------------ */
  const galleryTrack = document.getElementById('galleryTrack');
  const galleryCaption = document.getElementById('galleryCaption');
  const galCounter = document.getElementById('galCounter');
  const galPrev = document.getElementById('galPrev');
  const galNext = document.getElementById('galNext');
  const galleryViewport = document.getElementById('galleryViewport');

  let currentSlide = 0;

  function renderGallery() {
    if (!galleryTrack) return;
    galleryTrack.innerHTML = '';
    GALLERY_ITEMS.forEach((item, idx) => {
      const slide = document.createElement('div');
      slide.className = 'gallery-slide' + (idx === currentSlide ? ' is-active' : '');
      slide.innerHTML = `<div class="gallery-frame"><img src="${item.src}" alt="${item.caption}" loading="lazy" /></div>`;
      slide.addEventListener('click', () => {
        if (idx === currentSlide) {
          openLightbox(idx);
        } else {
          goToSlide(idx);
        }
      });
      galleryTrack.appendChild(slide);
    });
    updateGalleryPosition();
  }

  function updateGalleryPosition() {
    if (!galleryTrack) return;
    const slides = galleryTrack.querySelectorAll('.gallery-slide');
    slides.forEach((s, i) => s.classList.toggle('is-active', i === currentSlide));
    // Slide width is 72%; center active slide with 14% offset on each side
    const offsetPercent = 14 - currentSlide * 72;
    galleryTrack.style.transform = `translateX(${offsetPercent}%)`;
    if (galleryCaption) galleryCaption.textContent = GALLERY_ITEMS[currentSlide].caption;
    if (galCounter) galCounter.textContent = `${currentSlide + 1} / ${GALLERY_ITEMS.length}`;
  }

  function goToSlide(idx) {
    const n = GALLERY_ITEMS.length;
    currentSlide = ((idx % n) + n) % n;
    updateGalleryPosition();
  }

  renderGallery();
  if (galPrev) galPrev.addEventListener('click', () => goToSlide(currentSlide - 1));
  if (galNext) galNext.addEventListener('click', () => goToSlide(currentSlide + 1));

  // Touch swipe support
  if (galleryViewport) {
    let startX = 0;
    let deltaX = 0;
    galleryViewport.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      deltaX = 0;
    }, { passive: true });
    galleryViewport.addEventListener('touchmove', (e) => {
      deltaX = e.touches[0].clientX - startX;
    }, { passive: true });
    galleryViewport.addEventListener('touchend', () => {
      if (Math.abs(deltaX) > 42) {
        goToSlide(deltaX < 0 ? currentSlide + 1 : currentSlide - 1);
      }
    });
  }

  // Lightbox
  const lightbox = document.getElementById('lightbox');
  const lbImage = document.getElementById('lbImage');
  const lbCaption = document.getElementById('lbCaption');
  const lbClose = document.getElementById('lbClose');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');
  let lbIndex = 0;

  function openLightbox(idx) {
    lbIndex = idx;
    updateLightbox();
    lightbox.classList.add('is-open');
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
  }

  function updateLightbox() {
    const item = GALLERY_ITEMS[lbIndex];
    lbImage.src = item.src;
    lbImage.alt = item.caption;
    lbCaption.textContent = item.caption;
  }

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  if (lbPrev) {
    lbPrev.addEventListener('click', (e) => {
      e.stopPropagation();
      lbIndex = (lbIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
      updateLightbox();
    });
  }
  if (lbNext) {
    lbNext.addEventListener('click', (e) => {
      e.stopPropagation();
      lbIndex = (lbIndex + 1) % GALLERY_ITEMS.length;
      updateLightbox();
    });
  }

  /* ------------------------------------------------------------------------
     10. Hashtag Copy, Share Links & Offline QR Modal
     ------------------------------------------------------------------------ */
  const copyHashtagBtn = document.getElementById('copyHashtagBtn');
  if (copyHashtagBtn) {
    copyHashtagBtn.addEventListener('click', () =>
      copyText(HASHTAG, `Copied ${HASHTAG}!`)
    );
  }

  const pageUrl = window.location.href;
  const fullShareText = `${SHARE_MESSAGE}\n${pageUrl}`;

  const shareCopyBtn = document.getElementById('shareCopyBtn');
  const shareWhatsappBtn = document.getElementById('shareWhatsappBtn');
  const shareSmsBtn = document.getElementById('shareSmsBtn');
  const shareNativeBtn = document.getElementById('shareNativeBtn');
  const shareQrBtn = document.getElementById('shareQrBtn');

  if (shareCopyBtn) {
    shareCopyBtn.addEventListener('click', () =>
      copyText(pageUrl, 'Invitation link copied!')
    );
  }
  if (shareWhatsappBtn) {
    shareWhatsappBtn.href = `https://wa.me/?text=${encodeURIComponent(fullShareText)}`;
  }
  if (shareSmsBtn) {
    shareSmsBtn.href = `sms:?&body=${encodeURIComponent(fullShareText)}`;
  }
  if (shareNativeBtn) {
    shareNativeBtn.addEventListener('click', async () => {
      if (navigator.share) {
        try {
          await navigator.share({
            title: 'Fenil & Shivani — Wedding Invitation',
            text: SHARE_MESSAGE,
            url: pageUrl,
          });
        } catch (_) {}
      } else {
        copyText(pageUrl, 'Invitation link copied to share!');
      }
    });
  }

  // QR Modal
  const qrModal = document.getElementById('qrModal');
  const qrBox = document.getElementById('qrBox');
  const qrClose = document.getElementById('qrClose');
  const qrCopyUrlBtn = document.getElementById('qrCopyUrlBtn');

  function openQrModal() {
    if (qrBox && window.renderQrSvg) {
      qrBox.innerHTML = window.renderQrSvg(pageUrl, { size: 196, fg: '#4A0E17', bg: '#FBF3E6' });
    }
    qrModal.classList.add('is-open');
  }

  function closeQrModal() {
    qrModal.classList.remove('is-open');
  }

  if (shareQrBtn) shareQrBtn.addEventListener('click', openQrModal);
  if (qrClose) qrClose.addEventListener('click', closeQrModal);
  if (qrModal) {
    qrModal.addEventListener('click', (e) => {
      if (e.target === qrModal) closeQrModal();
    });
  }
  if (qrCopyUrlBtn) {
    qrCopyUrlBtn.addEventListener('click', () =>
      copyText(pageUrl, 'Invitation link copied!')
    );
  }

  // Keyboard shortcuts for modals
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeQrModal();
      closeDrawer();
    } else if (lightbox.classList.contains('is-open')) {
      if (e.key === 'ArrowLeft') lbPrev.click();
      if (e.key === 'ArrowRight') lbNext.click();
    }
  });
})();
