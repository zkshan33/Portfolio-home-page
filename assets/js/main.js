(() => {
  'use strict';

  // 1. Header scroll state
  const header = document.querySelector('.site-header');
  if (header) {
    const syncHeader = () => {
      header.classList.toggle('scrolled', window.scrollY > 24);
    };
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
  }

  // 2. Mobile menu toggle
  const menuBtn = document.querySelector('.menu-toggle');
  const mobileNav = document.querySelector('.nav-mobile');
  if (menuBtn && mobileNav) {
    const setMenu = (open) => {
      mobileNav.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    };
    menuBtn.addEventListener('click', () => {
      setMenu(!mobileNav.classList.contains('open'));
    });
    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileNav.classList.contains('open')) {
        setMenu(false);
        menuBtn.focus();
      }
    });
  }

  // 3. Bug-free Single-Active Scrollspy (home page anchor sections)
  const navLinks = Array.from(document.querySelectorAll('.nav-desktop a[data-section]'));
  if (navLinks.length > 0) {
    const sections = navLinks
      .map((a) => document.getElementById(a.dataset.section))
      .filter(Boolean);

    const setActive = (id) => {
      navLinks.forEach((link) => {
        link.classList.toggle('active', link.dataset.section === id);
      });
    };

    const pickActiveSection = () => {
      const marker = window.scrollY + 180;
      let current = sections[0]?.id || '';
      for (const sec of sections) {
        if (sec.offsetTop <= marker) {
          current = sec.id;
        }
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
        current = sections[sections.length - 1]?.id || current;
      }
      setActive(current);
    };

    pickActiveSection();
    window.addEventListener('scroll', pickActiveSection, { passive: true });
    window.addEventListener('resize', pickActiveSection, { passive: true });
  }

  // 4. Scroll Reveal Animations
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length > 0) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // 5. Interactive System Pipeline Detail Switcher (home page)
  const pipelineNodes = document.querySelectorAll('.pipeline-node[data-detail]');
  const pipelineDetailTag = document.getElementById('pipeline-detail-tag');
  const pipelineDetailText = document.getElementById('pipeline-detail-text');
  if (pipelineNodes.length > 0 && pipelineDetailTag && pipelineDetailText) {
    pipelineNodes.forEach((node) => {
      node.addEventListener('click', () => {
        pipelineNodes.forEach((n) => {
          n.classList.remove('active');
          n.setAttribute('aria-pressed', 'false');
        });
        node.classList.add('active');
        node.setAttribute('aria-pressed', 'true');
        pipelineDetailTag.textContent = node.dataset.stage || 'SELECTED';
        pipelineDetailText.textContent = node.dataset.detail || '';
      });
    });
  }

  // 6. Accessible Video & Image Lightbox Modal (Builds page)
  const modal = document.getElementById('media-modal');
  if (modal) {
    const modalTitle = modal.querySelector('.modal-title');
    const modalBody = modal.querySelector('.modal-body');
    const modalNav = modal.querySelector('.modal-nav');
    const closeBtn = modal.querySelector('.modal-close');
    const prevBtn = modal.querySelector('[data-modal-prev]');
    const nextBtn = modal.querySelector('[data-modal-next]');

    let lastFocused = null;
    let galleryItems = [];
    let currentIndex = -1;

    const closeModal = () => {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      modalBody.innerHTML = '';
      document.body.style.overflow = '';
      galleryItems = [];
      currentIndex = -1;
      if (lastFocused) lastFocused.focus();
    };

    const renderImageAt = (index) => {
      const item = galleryItems[index];
      if (!item) return;
      currentIndex = index;
      modalTitle.textContent = `${item.dataset.title} (${index + 1} / ${galleryItems.length})`;
      modalBody.innerHTML = `<div class="modal-image-frame"><img src="${item.dataset.galleryImg}" alt="${item.dataset.title}"></div>`;
      modalNav.style.display = galleryItems.length > 1 ? 'flex' : 'none';
    };

    document.querySelectorAll('[data-video-yt]').forEach((card) => {
      card.addEventListener('click', () => {
        lastFocused = card;
        const ytId = card.dataset.videoYt;
        const title = card.dataset.title || 'Video Walkthrough';
        galleryItems = [];
        modalTitle.textContent = title;
        modalNav.style.display = 'none';
        modalBody.innerHTML = `<div class="modal-video-frame"><iframe src="https://www.youtube.com/embed/${encodeURIComponent(ytId)}?autoplay=1&rel=0" title="${title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`;
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        closeBtn.focus();
      });
    });

    const shotCards = Array.from(document.querySelectorAll('[data-gallery-img]'));
    shotCards.forEach((card, idx) => {
      card.addEventListener('click', () => {
        lastFocused = card;
        galleryItems = shotCards;
        renderImageAt(idx);
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        closeBtn.focus();
      });
    });

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (galleryItems.length > 1) {
          renderImageAt((currentIndex - 1 + galleryItems.length) % galleryItems.length);
        }
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (galleryItems.length > 1) {
          renderImageAt((currentIndex + 1) % galleryItems.length);
        }
      });
    }

    document.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('open')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
      } else if (e.key === 'ArrowLeft' && galleryItems.length > 1) {
        renderImageAt((currentIndex - 1 + galleryItems.length) % galleryItems.length);
      } else if (e.key === 'ArrowRight' && galleryItems.length > 1) {
        renderImageAt((currentIndex + 1) % galleryItems.length);
      }
    });
  }
})();
