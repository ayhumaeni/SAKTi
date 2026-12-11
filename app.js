(() => {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const totalSlides = slides.length;
  const topbar = document.getElementById('topbar');
  const dotRail = document.querySelector('.dot-rail');
  const currentSlidePill = document.getElementById('currentSlidePill');
  const deckCounter = document.getElementById('deckCounter');
  const scrollProgress = document.getElementById('scrollProgress');
  const prevSlideBtn = document.getElementById('prevSlideBtn');
  const nextSlideBtn = document.getElementById('nextSlideBtn');
  const snapToggleBtn = document.getElementById('snapToggleBtn');
  const fullscreenBtn = document.getElementById('fullscreenBtn');
  const heroFullscreenBtn = document.getElementById('heroFullscreenBtn');

  const menuToggleBtn = document.getElementById('menuToggleBtn');
  const menuCloseBtn = document.getElementById('menuCloseBtn');
  const slideDrawer = document.getElementById('slideDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const drawerLinks = Array.from(document.querySelectorAll('[data-slide-link]'));
  const dotItems = Array.from(document.querySelectorAll('[data-slide-dot]'));

  const previewModal = document.getElementById('previewModal');
  const modalIframe = document.getElementById('modalIframe');
  const modalTitle = document.getElementById('modalTitle');
  const modalCloseBtn = document.getElementById('modalCloseBtn');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let activeIndex = 0;
  let programmaticTarget = null;
  let programmaticUntil = 0;

  function cancelProgrammaticLock() {
    programmaticTarget = null;
    programmaticUntil = 0;
  }

  // 1. Scale 414x868 phone mockup cleanly to viewport height & width
  function updatePhoneScale() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const maxHeightScale = (vh - 175) / 868;
    const maxWidthScale = (vw - 44) / 414;
    const desktopCap = vw < 880 ? 0.78 : 0.96;
    const scale = Math.max(0.54, Math.min(desktopCap, maxHeightScale, maxWidthScale));
    document.documentElement.style.setProperty('--phone-scale', scale.toFixed(3));
  }

  // 2. Initialize parallax depth offsets
  const PARALLAX_MULTIPLIER = 190;
  document.querySelectorAll('[data-depth]').forEach((el) => {
    const depth = parseFloat(el.getAttribute('data-depth') || '0');
    el.style.setProperty('--depth-px', `${(depth * PARALLAX_MULTIPLIER).toFixed(1)}px`);
  });

  // 3. Scroll-driven parallax + active slide calculation
  let rafId = null;

  function updateOnScroll() {
    rafId = null;
    const vh = window.innerHeight || 1;
    const scrollTop = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    const pct = Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100));
    scrollProgress.style.width = `${Math.max(100 / totalSlides, pct).toFixed(2)}%`;

    let closestIdx = 0;
    let closestDist = Infinity;

    slides.forEach((slide, idx) => {
      const rect = slide.getBoundingClientRect();
      const slideCenter = rect.top + rect.height * 0.5;
      const viewportCenter = vh * 0.5;
      const dist = Math.abs(slideCenter - viewportCenter);

      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = idx;
      }

      if (rect.top < vh * 0.85 && rect.bottom > vh * 0.15) {
        slide.classList.add('is-visible');
      }

      if (!prefersReducedMotion) {
        const normalized = Math.max(-1.2, Math.min(1.2, (slideCenter - viewportCenter) / vh));
        slide.style.setProperty('--p', normalized.toFixed(4));
      }
    });

    if (programmaticTarget !== null) {
      const targetRect = slides[programmaticTarget].getBoundingClientRect();
      if (Math.abs(targetRect.top) <= 3 || performance.now() > programmaticUntil) {
        cancelProgrammaticLock();
      } else {
        return;
      }
    }

    if (closestIdx !== activeIndex || !topbar.dataset.init) {
      topbar.dataset.init = '1';
      setActiveSlideUI(closestIdx);
    }
  }

  function requestScrollTick() {
    if (rafId === null) {
      rafId = window.requestAnimationFrame(updateOnScroll);
    }
  }

  function getSlideTabs(slide) {
    return slide ? Array.from(slide.querySelectorAll('.switch-tab')) : [];
  }

  function getActiveTabIndex(tabs) {
    const idx = tabs.findIndex((t) => t.classList.contains('is-active'));
    return idx >= 0 ? idx : 0;
  }

  function activateTab(tab) {
    if (!tab) return;
    switchScreen(
      tab.getAttribute('data-target-frame'),
      tab.getAttribute('data-src'),
      tab.getAttribute('data-step-group'),
      tab.getAttribute('data-step-index')
    );
  }

  function updateSlideTitlePill(idx) {
    const slide = slides[idx];
    if (!slide) return;
    const baseTitle = slide.getAttribute('data-title') || `Slide ${idx + 1}`;
    const tabs = getSlideTabs(slide);
    if (tabs.length > 0) {
      const tabIdx = getActiveTabIndex(tabs);
      currentSlidePill.textContent = `${baseTitle} (${tabIdx + 1}/${tabs.length})`;
    } else {
      currentSlidePill.textContent = baseTitle;
    }
  }

  function setActiveSlideUI(idx) {
    activeIndex = idx;
    const slide = slides[idx];
    if (!slide) return;

    updateSlideTitlePill(idx);
    deckCounter.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`;

    const isDarkSlide = slide.classList.contains('slide-hero') || slide.classList.contains('slide-closing');
    topbar.classList.toggle('is-dark', isDarkSlide);
    if (dotRail) dotRail.classList.toggle('is-dark', isDarkSlide);

    prevSlideBtn.disabled = idx === 0;
    nextSlideBtn.disabled = idx === totalSlides - 1;

    dotItems.forEach((dot, i) => dot.classList.toggle('is-active', i === idx));
    drawerLinks.forEach((link, i) => link.classList.toggle('is-active', i === idx));
  }

  function goToSlide(idx) {
    const clamped = Math.max(0, Math.min(totalSlides - 1, idx));
    if (prefersReducedMotion) {
      cancelProgrammaticLock();
    } else {
      programmaticTarget = clamped;
      programmaticUntil = performance.now() + 800;
    }
    setActiveSlideUI(clamped);
    slides[clamped].scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
  }

  function stepForward() {
    const currentSlide = slides[activeIndex];
    const tabs = getSlideTabs(currentSlide);
    if (tabs.length > 0) {
      const tabIdx = getActiveTabIndex(tabs);
      if (tabIdx < tabs.length - 1) {
        activateTab(tabs[tabIdx + 1]);
        return;
      }
    }

    if (activeIndex < totalSlides - 1) {
      const nextSlide = slides[activeIndex + 1];
      const nextTabs = getSlideTabs(nextSlide);
      if (nextTabs.length > 0) {
        activateTab(nextTabs[0]);
      }
      goToSlide(activeIndex + 1);
    }
  }

  function stepBackward() {
    const currentSlide = slides[activeIndex];
    const tabs = getSlideTabs(currentSlide);
    if (tabs.length > 0) {
      const tabIdx = getActiveTabIndex(tabs);
      if (tabIdx > 0) {
        activateTab(tabs[tabIdx - 1]);
        return;
      }
    }

    if (activeIndex > 0) {
      const prevSlide = slides[activeIndex - 1];
      const prevTabs = getSlideTabs(prevSlide);
      if (prevTabs.length > 0) {
        activateTab(prevTabs[prevTabs.length - 1]);
      }
      goToSlide(activeIndex - 1);
    }
  }

  // 4. Controls & Keyboard Navigation
  prevSlideBtn.addEventListener('click', stepBackward);
  nextSlideBtn.addEventListener('click', stepForward);

  snapToggleBtn.addEventListener('click', () => {
    const enabled = document.documentElement.classList.toggle('snap-enabled');
    snapToggleBtn.setAttribute('aria-pressed', String(enabled));
  });

  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (_) {
      // Ignore if browser blocks fullscreen outside user gesture
    }
  }

  function syncFullscreenButton() {
    const active = Boolean(document.fullscreenElement);
    if (!fullscreenBtn) return;
    fullscreenBtn.setAttribute('aria-pressed', String(active));
    const icon = fullscreenBtn.querySelector('.material-symbols-outlined');
    const label = fullscreenBtn.querySelector('.chip-label');
    if (icon) icon.textContent = active ? 'fullscreen_exit' : 'fullscreen';
    if (label) label.textContent = active ? 'Keluar Penuh' : 'Layar Penuh';
    updatePhoneScale();
    requestScrollTick();
  }

  if (fullscreenBtn) {
    fullscreenBtn.addEventListener('click', toggleFullscreen);
    document.addEventListener('fullscreenchange', syncFullscreenButton);
  }
  document.querySelectorAll('#heroFullscreenBtn, [data-fullscreen-trigger]').forEach((btn) => {
    btn.addEventListener('click', toggleFullscreen);
  });

  function openDrawer() {
    slideDrawer.classList.add('is-open');
    drawerBackdrop.classList.add('is-open');
    slideDrawer.setAttribute('aria-hidden', 'false');
    menuToggleBtn.setAttribute('aria-expanded', 'true');
  }

  function closeDrawer() {
    if (document.activeElement && slideDrawer.contains(document.activeElement)) {
      menuToggleBtn.focus();
    }
    slideDrawer.classList.remove('is-open');
    drawerBackdrop.classList.remove('is-open');
    slideDrawer.setAttribute('aria-hidden', 'true');
    menuToggleBtn.setAttribute('aria-expanded', 'false');
  }

  menuToggleBtn.addEventListener('click', openDrawer);
  menuCloseBtn.addEventListener('click', closeDrawer);
  drawerBackdrop.addEventListener('click', closeDrawer);
  drawerLinks.forEach((link) => {
    link.addEventListener('click', () => closeDrawer());
  });

  // 5. Interactive Screen Switcher & Synced Step Cards
  function switchScreen(frameId, src, group, stepIndex) {
    const iframe = document.getElementById(frameId);
    if (iframe && iframe.getAttribute('src') !== src) {
      iframe.classList.add('is-loading');
      iframe.onload = () => iframe.classList.remove('is-loading');
      iframe.setAttribute('src', src);
    }

    if (group && stepIndex !== undefined) {
      document.querySelectorAll(`.switch-tab[data-step-group="${group}"]`).forEach((tab) => {
        tab.classList.toggle('is-active', tab.getAttribute('data-step-index') === String(stepIndex));
      });
      document.querySelectorAll(`.step-list[data-step-group="${group}"] .step-card`).forEach((card) => {
        card.classList.toggle('is-active', card.getAttribute('data-step-index') === String(stepIndex));
      });
    }

    const ownerSlide = iframe ? iframe.closest('.slide') : null;
    if (ownerSlide && slides.indexOf(ownerSlide) === activeIndex) {
      updateSlideTitlePill(activeIndex);
    }
  }

  document.querySelectorAll('.switch-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      switchScreen(
        tab.getAttribute('data-target-frame'),
        tab.getAttribute('data-src'),
        tab.getAttribute('data-step-group'),
        tab.getAttribute('data-step-index')
      );
    });
  });

  document.querySelectorAll('.step-card[data-switch-frame]').forEach((card) => {
    card.addEventListener('click', () => {
      const groupList = card.closest('[data-step-group]');
      switchScreen(
        card.getAttribute('data-switch-frame'),
        card.getAttribute('data-src'),
        groupList ? groupList.getAttribute('data-step-group') : null,
        card.getAttribute('data-step-index')
      );
    });
  });

  // 6. Fullscreen Preview Modal
  let lastModalTrigger = null;

  function openModal(frameId, title, triggerEl) {
    const sourceFrame = document.getElementById(frameId);
    if (!sourceFrame) return;
    lastModalTrigger = triggerEl || document.activeElement;
    modalTitle.textContent = title || 'Pratinjau Layar SAKTI';
    modalIframe.setAttribute('src', sourceFrame.getAttribute('src'));
    previewModal.classList.add('is-open');
    previewModal.setAttribute('aria-hidden', 'false');
  }

  function closeModal() {
    if (document.activeElement && previewModal.contains(document.activeElement)) {
      if (lastModalTrigger && typeof lastModalTrigger.focus === 'function') {
        lastModalTrigger.focus();
      } else {
        document.activeElement.blur();
      }
    }
    previewModal.classList.remove('is-open');
    previewModal.setAttribute('aria-hidden', 'true');
    modalIframe.setAttribute('src', 'about:blank');
  }

  document.querySelectorAll('[data-expand-frame]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openModal(btn.getAttribute('data-expand-frame'), btn.getAttribute('data-expand-title'), btn);
    });
  });

  modalCloseBtn.addEventListener('click', closeModal);
  previewModal.addEventListener('click', (e) => {
    if (e.target === previewModal) closeModal();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (previewModal.classList.contains('is-open')) closeModal();
      if (slideDrawer.classList.contains('is-open')) closeDrawer();
      return;
    }

    if (previewModal.classList.contains('is-open') || slideDrawer.classList.contains('is-open')) {
      return;
    }

    if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' && tag !== 'BUTTON' && tag !== 'A') {
        e.preventDefault();
        stepForward();
      } else if (e.key !== ' ') {
        e.preventDefault();
        stepForward();
      }
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      stepBackward();
    } else if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        e.preventDefault();
        toggleFullscreen();
      }
    }
  });

  window.addEventListener('resize', () => {
    updatePhoneScale();
    requestScrollTick();
  });

  window.addEventListener('wheel', cancelProgrammaticLock, { passive: true });
  window.addEventListener('touchstart', cancelProgrammaticLock, { passive: true });
  window.addEventListener('scroll', requestScrollTick, { passive: true });

  // Initial pass
  updatePhoneScale();
  updateOnScroll();
})();
