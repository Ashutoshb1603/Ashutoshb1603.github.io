(() => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealTargets = document.querySelectorAll('.section-heading, .project-card, .resume-project-card, .education-card, .conference-card, .creative-note, .about-inner, .timeline-item, .toolkit-group, .contact-copy, .contact-art');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    document.body.classList.add('motion-ready');
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });
    revealTargets.forEach((target) => { target.classList.add('reveal'); revealObserver.observe(target); });
  }

  const heroPanel = document.querySelector('.hero-visual');
  const systemMap = document.querySelector('.system-map');
  const corePlus = systemMap?.querySelector('.core-plus');
  if (heroPanel && systemMap && corePlus) {
    let pointedNode = null;
    const updatePointer = (event) => {
      const target = event.target instanceof Element ? event.target.closest('.node') : null;
      if (target !== pointedNode) {
        pointedNode?.classList.remove('is-pointed');
        target?.classList.add('is-pointed');
        pointedNode = target;
      }

      if (!reduceMotion) {
        const matrix = systemMap.getScreenCTM();
        if (matrix) {
          const pointer = systemMap.createSVGPoint();
          pointer.x = event.clientX;
          pointer.y = event.clientY;
          const position = pointer.matrixTransform(matrix.inverse());
          const box = systemMap.viewBox.baseVal;
          const x = Math.max(24, Math.min(box.width - 24, position.x));
          const y = Math.max(24, Math.min(box.height - 24, position.y));
          corePlus.setAttribute('transform', `translate(${(x - 260).toFixed(1)} ${(y - 212).toFixed(1)})`);
        }
      }
    };
    const resetPointer = () => {
      corePlus.removeAttribute('transform');
      pointedNode?.classList.remove('is-pointed');
      pointedNode = null;
    };
    heroPanel.addEventListener('pointermove', updatePointer, { passive: true });
    heroPanel.addEventListener('pointerleave', resetPointer, { passive: true });
    heroPanel.addEventListener('pointercancel', resetPointer, { passive: true });
  }

  if (!reduceMotion) {
    let scrollFrame = 0;
    const timeline = document.querySelector('.timeline');
    const timelineTraveler = timeline?.querySelector('.timeline-traveler');
    const updateScrollProgress = () => {
      scrollFrame = 0;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      root.style.setProperty('--scroll-progress', String(scrollable > 0 ? window.scrollY / scrollable : 0));
      if (timeline && timelineTraveler) {
        const bounds = timeline.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, (window.innerHeight * 0.5 - bounds.top) / Math.max(bounds.height, 1)));
        const travel = Math.max(0, timeline.clientHeight - timelineTraveler.offsetHeight);
        timelineTraveler.style.setProperty('--timeline-travel', `${(travel * progress).toFixed(1)}px`);
      }
    };
    window.addEventListener('scroll', () => {
      if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateScrollProgress);
    }, { passive: true });
    window.addEventListener('resize', updateScrollProgress, { passive: true });
    updateScrollProgress();

    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      document.querySelectorAll('.project-card, .resume-project-card').forEach((card) => {
        card.addEventListener('pointermove', (event) => {
          const bounds = card.getBoundingClientRect();
          card.style.setProperty('--pointer-x', `${event.clientX - bounds.left}px`);
          card.style.setProperty('--pointer-y', `${event.clientY - bounds.top}px`);
        }, { passive: true });
        card.addEventListener('pointerleave', () => {
          card.style.removeProperty('--pointer-x');
          card.style.removeProperty('--pointer-y');
        });
      });
    }
  }

  const toggle = document.querySelector('.theme-toggle');
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  const stored = (() => {
    try { return localStorage.getItem('portfolio-theme'); } catch { return null; }
  })();

  const applyTheme = (theme) => {
    const isLight = theme === 'light';
    root.dataset.theme = isLight ? 'light' : 'dark';
    toggle.setAttribute('aria-label', `Switch to ${isLight ? 'dark' : 'light'} theme`);
    toggle.setAttribute('aria-pressed', String(isLight));
    metaTheme.setAttribute('content', isLight ? '#f5f6fb' : '#0d1117');
  };

  applyTheme(stored || 'dark');
  toggle.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('portfolio-theme', next); } catch { /* Theme still works when storage is unavailable. */ }
  });

  document.getElementById('year').textContent = new Date().getFullYear();
})();
