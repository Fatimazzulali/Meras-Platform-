/* =========================================================
   MIRAS motion & ambient site polish (GSAP / Lenis optional)
   ========================================================= */
(function () {
  const docEl = document.documentElement;
  let lenis = null;

  function initSiteScroll() {
    const bar = document.querySelector('.sitebar');
    if (bar) {
      bar.classList.toggle('solid', window.scrollY > 18);
    }

    // Story timeline scroll progression on homepage
    const storyItems = document.querySelectorAll('.fz-story .fz');
    if (storyItems.length && M.setStory) {
      let bestIdx = 0;
      const mid = window.innerHeight * 0.55;
      storyItems.forEach((el, i) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= mid) bestIdx = i;
      });
      M.setStory(bestIdx);
    }

    // Highlight words on scroll
    document.querySelectorAll('[data-highlight]').forEach(el => {
      const words = el.querySelectorAll('.hl-w');
      if (!words.length) return;
      const rect = el.getBoundingClientRect();
      const prog = Math.max(0, Math.min(1, (window.innerHeight * 0.8 - rect.top) / (rect.height + window.innerHeight * 0.35)));
      const litCount = Math.round(prog * words.length);
      words.forEach((w, idx) => w.classList.toggle('lit', idx < litCount));
    });
  }

  function prepHighlightWords(root) {
    root.querySelectorAll('[data-highlight]').forEach(el => {
      if (el.dataset.hlDone) return;
      el.dataset.hlDone = '1';
      const walk = node => {
        if (node.nodeType === 3) {
          const parts = node.nodeValue.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
            else {
              const span = document.createElement('span');
              span.className = 'hl-w';
              span.textContent = part;
              frag.appendChild(span);
            }
          });
          node.parentNode.replaceChild(frag, node);
        } else if (node.nodeType === 1) {
          Array.from(node.childNodes).forEach(walk);
        }
      };
      Array.from(el.childNodes).forEach(walk);
    });
  }

  function startParticles(root) {
    const canvas = root.querySelector('.particles');
    if (!canvas || canvas.dataset.running) return;
    canvas.dataset.running = '1';
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth || window.innerWidth;
      canvas.height = canvas.offsetHeight || 600;
    };
    resize();

    const dots = Array.from({ length: 28 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 1 + Math.random() * 2.2,
      vy: -0.15 - Math.random() * 0.3,
      vx: (Math.random() - 0.5) * 0.15,
      a: 0.12 + Math.random() * 0.25
    }));

    let raf;
    function tick() {
      if (!document.body.contains(canvas)) { cancelAnimationFrame(raf); return; }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      dots.forEach(d => {
        d.x += d.vx;
        d.y += d.vy;
        if (d.y < -10) { d.y = canvas.height + 10; d.x = Math.random() * canvas.width; }
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(93, 185, 138, ${d.a})`;
        ctx.fill();
      });
      raf = requestAnimationFrame(tick);
    }
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      raf = requestAnimationFrame(tick);
    }
    window.addEventListener('resize', resize, { passive: true });
  }

  function enter(root) {
    docEl.classList.add('motion-on');
    docEl.classList.remove('js-motion');
    prepHighlightWords(root);
    startParticles(root);
    initSiteScroll();

    // Gentle reveal with IntersectionObserver
    const reveals = root.querySelectorAll('[data-reveal]');
    if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.style.transition = 'opacity .55s cubic-bezier(.2,.8,.2,1), transform .55s cubic-bezier(.2,.8,.2,1)';
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'none';
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.06, rootMargin: '0px 0px -20px 0px' });

      reveals.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.95) {
          el.style.opacity = '1';
          el.style.transform = 'none';
        } else {
          el.style.opacity = '0';
          el.style.transform = 'translateY(14px)';
          io.observe(el);
        }
      });
    }
  }

  function scrollTo(el) {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -76 });
    else el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  window.addEventListener('scroll', initSiteScroll, { passive: true });
  docEl.classList.add('motion-on');
  docEl.classList.remove('js-motion');

  M.motion = { enter, scrollTo };
})();
