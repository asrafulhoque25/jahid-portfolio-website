gsap.registerPlugin(ScrollTrigger);

const exists = (selector) => document.querySelector(selector);


// ──======================================= Smooth scroll (Lenis)======================================== ──
if (typeof Lenis !== 'undefined') {
  const lenis = new Lenis({
    duration: 1.4,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: 'vertical',
    gestureDirection: 'vertical',
    smoothWheel: true,
    wheelMultiplier: 1.3,
    infinite: false,
  });

  if (typeof ScrollTrigger !== 'undefined') {
    lenis.on('scroll', ScrollTrigger.update);
  }

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });

  gsap.ticker.lagSmoothing(0);
}


// mobile menu js
const hamburger = document.getElementById("hamburger");
const mobileMenu = document.getElementById("mobileMenu");
const spans = document.querySelectorAll(".hamburger span");

if (hamburger && mobileMenu && spans.length >= 3) {

  let isOpen = false;

  hamburger.addEventListener("click", () => {
    isOpen = !isOpen;

    if (isOpen) {
      // Open menu
      gsap.to(mobileMenu, {
        right: 0,
        duration: 0.5,
        ease: "power3.out"
      });

      // Animate hamburger to X
      gsap.to(spans[0], {
        rotate: 45,
        y: 6.2,
        duration: 0.3
      });

      gsap.to(spans[1], {
        opacity: 0,
        duration: 0.2
      });

      gsap.to(spans[2], {
        rotate: -45,
        y: -8,
        duration: 0.3
      });

    } else {
      // Close menu
      gsap.to(mobileMenu, {
        right: "-100%",
        duration: 0.5,
        ease: "power3.in"
      });

      // Reset hamburger
      gsap.to(spans[0], {
        rotate: 0,
        y: 0,
        duration: 0.3
      });

      gsap.to(spans[1], {
        opacity: 1,
        duration: 0.2
      });

      gsap.to(spans[2], {
        rotate: 0,
        y: 0,
        duration: 0.3
      });
    }
  });

}

// Header scroll animation
const header = document.querySelector(".header-section");
const marquee = document.querySelector(".marquee");

if (header && marquee) {

  ScrollTrigger.create({
    trigger: marquee,
    start: "bottom top",

    onEnter: () => {
      header.classList.add("is-sticky");

      gsap.fromTo(
        header,
        {
          y: -100,
          opacity: 0
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.4,
          ease: "power2.out"
        }
      );
    },

    onLeaveBack: () => {
      header.classList.remove("is-sticky");

      gsap.to(header, {
        y: 0,
        opacity: 1,
        duration: 0.2
      });
    }
  });

}


//   Hero content staged animation
document.addEventListener("DOMContentLoaded", () => {

  if (
    typeof gsap === "undefined" ||
    typeof SplitText === "undefined"
  ) return;

  const title = document.querySelector(".hero-title");

  // stop if hero not present
  if (!title) return;

  gsap.registerPlugin(SplitText);

  // =========================
  // HERO TITLE SPLIT REVEAL
  // =========================
  const split = new SplitText(title, {
    type: "words, lines",
    linesClass: "line"
  });

  if (split.lines?.length) {
    gsap.set(split.lines, {
      overflow: "hidden",
      display: "block"
    });
  }

  if (split.words?.length) {
    gsap.set(split.words, {
      display: "inline-block"
    });
  }

  // =========================
  // HERO STATS + DIVIDERS
  // =========================
  const stats = document.querySelectorAll(
    ".hero-bottom-stats .stat-item"
  );

  const dividers = document.querySelectorAll(
    ".hero-bottom-stats .bg-white\\/24"
  );

  if (stats.length) {
    gsap.set(stats, {
      opacity: 0,
      y: 40
    });
  }

  if (dividers.length) {
    gsap.set(dividers, {
      scaleY: 0,
      transformOrigin: "top center",
      opacity: 0.3
    });
  }

  // =========================
  // MASTER TIMELINE
  // =========================
  const tl = gsap.timeline({
    delay: 0.2
  });

  // Title animation
  if (split.words?.length) {
    tl.from(split.words, {
      yPercent: 120,
      rotateX: -40,
      opacity: 0,
      transformOrigin: "0% 50% -50",
      duration: 1,
      ease: "power4.out",
      stagger: 0.03
    });
  }

  // Stats animation
  if (stats.length) {
    tl.to(stats, {
      opacity: 1,
      y: 0,
      duration: 0.9,
      ease: "power4.out",
      stagger: 0.15
    }, "-=0.4");
  }

  // Divider animation
  if (dividers.length) {
    tl.to(dividers, {
      scaleY: 1,
      duration: 0.6,
      ease: "power2.out",
      stagger: 0.1
    }, "-=0.5");
  }

});


// Background blink animation
class BlinkingGrid {
  constructor(element, {
    activeColor = "#F4F4F4",
    inactiveColor = "rgba(255,255,255,0.02)",
    borderColor = "rgba(255,255,255,0.03)",

    mobileBreakpoint = 768,
    mobileCellSize = 140,
    desktopCellSize = 120,

    maxMobileRows = 20
  } = {}) {

    this.grid = element;

    this.ACTIVE_COLOR = activeColor;
    this.INACTIVE_COLOR = inactiveColor;
    this.BORDER_COLOR = borderColor;

    this.mobileBreakpoint = mobileBreakpoint;
    this.mobileCellSize = mobileCellSize;
    this.desktopCellSize = desktopCellSize;
    this.maxMobileRows = maxMobileRows;

    this.blinkInterval = null;
    this.resizeTimeout = null;

    this.init();
  }

  init() {
    if (!this.grid) return;

    this.createGrid();

    window.addEventListener("resize", () => {
      clearTimeout(this.resizeTimeout);
      this.resizeTimeout = setTimeout(() => this.createGrid(), 250);
    });
  }

  createGrid() {
    if (this.blinkInterval) clearInterval(this.blinkInterval);

    this.grid.innerHTML = "";

    const isMobile = window.innerWidth < this.mobileBreakpoint;

    const cellSize = isMobile
      ? this.mobileCellSize
      : this.desktopCellSize;

    // ✅ WIDTH based columns (stable everywhere)
    const cols = Math.ceil(window.innerWidth / cellSize);

    // ✅ HEIGHT based on ACTUAL SECTION, not viewport
    const gridHeight = this.grid.offsetHeight || this.grid.parentElement?.offsetHeight || window.innerHeight;

    let rows = Math.ceil(gridHeight / cellSize);

    // optional mobile cap (prevents extreme density)
    if (isMobile) {
      rows = Math.min(rows, this.maxMobileRows);
    }

    this.grid.style.display = "grid";
    this.grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    this.grid.style.gridTemplateRows = `repeat(${rows}, 1fr)`;

    const totalCells = cols * rows;

    for (let i = 0; i < totalCells; i++) {
      const cell = document.createElement("div");

      cell.className = "section-grid-cell";

      // base styling (border controlled per instance)
      cell.style.backgroundColor = this.INACTIVE_COLOR;
      cell.style.border = `1px solid ${this.BORDER_COLOR}`;

      this.grid.appendChild(cell);
    }

    this.startBlinking();
  }

  startBlinking() {
    const cells = this.grid.children;

    const blinkCell = () => {
      const cell = cells[Math.floor(Math.random() * cells.length)];
      if (!cell) return;

      gsap.fromTo(
        cell,
        {
          backgroundColor: this.INACTIVE_COLOR,
          boxShadow: "0 0 0px rgba(0,0,0,0)"
        },
        {
          backgroundColor: this.ACTIVE_COLOR,
          boxShadow: `0 0 12px ${this.ACTIVE_COLOR}33`,
          duration: gsap.utils.random(2.5, 4.5),
          ease: "sine.inOut",
          yoyo: true,
          repeat: 1,
          overwrite: "auto"
        }
      );
    };

    // initial wave
    for (let i = 0; i < 20; i++) {
      gsap.delayedCall(Math.random() * 4, blinkCell);
    }

    // continuous flow
    this.blinkInterval = setInterval(() => {
      const count = gsap.utils.random(1, 3, 1);

      for (let i = 0; i < count; i++) {
        gsap.delayedCall(Math.random() * 2.5, blinkCell);
      }
    }, 1000);
  }

  destroy() {
    if (this.blinkInterval) clearInterval(this.blinkInterval);
    if (this.resizeTimeout) clearTimeout(this.resizeTimeout);
    this.grid.innerHTML = "";
  }
}

/* INIT MULTIPLE GRIDS WITH DATA ATTRIBUTES */
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".section-grid-bg").forEach((grid) => {

    new BlinkingGrid(grid, {
      activeColor: grid.dataset.active || "#F4F4F4",
      borderColor: grid.dataset.border || "rgba(255,255,255,0.03)"
    });

  });
});

// Common CTA btn Animation
class CTAButtonHover {
    constructor(button) {
        this.button = button;
        this.flair = button.querySelector(".cta-btn-flair");

        if (!this.flair) return;

        this.xSet = gsap.quickSetter(this.flair, "xPercent");
        this.ySet = gsap.quickSetter(this.flair, "yPercent");

        this.initEvents();
    }

    getXY(e) {
        const rect = this.button.getBoundingClientRect();

        const x = gsap.utils.clamp(
            0,
            100,
            gsap.utils.mapRange(
                0,
                rect.width,
                0,
                100,
                e.clientX - rect.left
            )
        );

        const y = gsap.utils.clamp(
            0,
            100,
            gsap.utils.mapRange(
                0,
                rect.height,
                0,
                100,
                e.clientY - rect.top
            )
        );

        return { x, y };
    }

    initEvents() {
        this.button.addEventListener("mouseenter", (e) => {
            const { x, y } = this.getXY(e);

            this.xSet(x);
            this.ySet(y);

            gsap.to(this.flair, {
                scale: 1,
                duration: 0.45,
                ease: "power3.out"
            });
        });

        this.button.addEventListener("mousemove", (e) => {
            const { x, y } = this.getXY(e);

            gsap.to(this.flair, {
                xPercent: x,
                yPercent: y,
                duration: 0.3,
                ease: "power2.out"
            });
        });

        this.button.addEventListener("mouseleave", (e) => {
            const { x, y } = this.getXY(e);

            gsap.killTweensOf(this.flair);

            gsap.to(this.flair, {
                xPercent: x > 90 ? x + 20 : x < 10 ? x - 20 : x,
                yPercent: y > 90 ? y + 20 : y < 10 ? y - 20 : y,
                scale: 0,
                duration: 0.35,
                ease: "power3.out"
            });
        });
    }
}

document.querySelectorAll(".cta-btn-hover").forEach((button) => {
    new CTAButtonHover(button);
});



// PROFILE CARD ANIMATION 
const profileCard = document.querySelector(".profile-card");
const heroContents = document.querySelector(".hero-contents");

if (profileCard && heroContents) {

    gsap.fromTo(
        ".profile-card",
        {
            x: 120,
            opacity: 0
        },
        {
            x: 0,
            opacity: 1,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: {
                trigger: ".hero-contents",
                start: "top 80%",
                end: "bottom 50%",

                // play on enter, reverse on leave
                toggleActions: "play reverse play reverse",

                // makes it responsive on resize
                invalidateOnRefresh: true
            }
        }
    );

}


// Testimonial animation splidejs
document.addEventListener('DOMContentLoaded', function () {

  const slider = document.getElementById('testimonial-splide');

  if (typeof Splide === 'undefined' || !slider) return;

  const splide = new Splide('#testimonial-splide', {
    type: 'loop',
    perPage: 1,
    arrows: false,
    pagination: false,
    speed: 400,
    drag: true,
  }).mount();

  const prevBtn = document.getElementById('testimonial-prev');
  const nextBtn = document.getElementById('testimonial-next');

  if (prevBtn) {
    prevBtn.addEventListener('click', () => splide.go('<'));
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => splide.go('>'));
  }

});


// FAQ animation
document.addEventListener("DOMContentLoaded", () => {
  const items = document.querySelectorAll(".faq-item");

  items.forEach(item => {
    const content = item.querySelector(".faq-content");

    gsap.set(content, {
      height: 0,
      overflow: "hidden"
    });

    item.addEventListener("click", () => {
      const isOpen = item.classList.contains("is-active");

      document.querySelectorAll(".faq-item").forEach(el => {
        el.classList.remove("is-active");

        gsap.to(el.querySelector(".faq-content"), {
          height: 0,
          duration: 0.4,
          ease: "power2.inOut"
        });
      });

      if (!isOpen) {
        item.classList.add("is-active");

        gsap.to(content, {
          height: "auto",
          duration: 0.5,
          ease: "power2.inOut"
        });
      }
    });
  });
});


// Filter case study animations
// case studies — per-industry featured + filter + dynamic title + grid + pagination
(function () {
  const root = document.getElementById('case-studies');
  if (!root) return;

  /* ---- config ---- */
  const PAGE_SIZE      = 6;       // grid cards per page
  const TOTAL_LABEL    = '150+';  // number on "All industries"
  const FEATURED_TOTAL = '60+';
  const TOTAL_PROJECTS = '220+';

  const tabsEl    = root.querySelector('#cs-tabs');
  const featEl    = root.querySelector('#cs-featured');
  const eyebrowEl = root.querySelector('#cs-eyebrow');
  const headingEl = root.querySelector('#cs-heading');
  const gridEl    = root.querySelector('#cs-grid');
  const pagEl     = root.querySelector('#cs-pagination');
  const countEl   = root.querySelector('#cs-count-text');
  const worksEl   = root.querySelector('#cs-works');
  const allCards  = [].slice.call(gridEl.querySelectorAll('.work-card'));

  let currentFilter = 'all';
  let currentLabel  = 'All industries';
  let currentPage   = 1;

  /* ---- tab styling (inline tailwind) ---- */
  const TAB_BASE = 'filter-btn text-[14px] md:text-base lg:text-lg font-medium leading-[100%] md:leading-[130%] px-3.5 md:px-5.5 py-[10.5px] border md:border-2 rounded-md transition duration-300';
  const TAB_ON   = 'bg-tomato text-white border-tomato';
  const TAB_OFF  = 'bg-white text-black border-[#E5E8ED] hover:text-white hover:bg-tomato hover:border-tomato';
  function setTab(btn, on) { btn.className = TAB_BASE + ' ' + (on ? TAB_ON : TAB_OFF); }

  /* ---- read one card's data from its HTML ---- */
  function readCard(card) {
    const img = card.querySelector('img');
    const badge = card.querySelector('.fw-badge');
    return {
      href:  card.getAttribute('href') || '#',
      img:   img ? img.getAttribute('src') : '',
      badge: badge ? badge.textContent.trim() : (card.dataset.industry || ''),
      title: (card.querySelector('.fw-title') || {}).textContent || '',
      meta:  (card.querySelector('.fw-meta') || {}).textContent || '',
      desc:  card.dataset.featuredDesc || ((card.querySelector('.fw-meta') || {}).textContent || '')
    };
  }

  function getMatching() {
    return currentFilter === 'all'
      ? allCards
      : allCards.filter(function (c) { return c.dataset.industry === currentFilter; });
  }

  function pickFeatured(matching) {
    if (!matching.length) return null;
    if (currentFilter === 'all') {
      return matching.find(function (c) { return c.dataset.featuredDefault === 'true'; })
          || matching.find(function (c) { return c.dataset.featured === 'true'; })
          || matching[0];
    }
    return matching.find(function (c) { return c.dataset.featured === 'true'; }) || matching[0];
  }

  /* ---- featured showcase ---- */
  function renderFeatured(card) {
    if (!card) {
      featEl.innerHTML = '<div class="bg-white rounded-3xl p-10 text-center text-black/60">No featured work in this industry yet.</div>';
      return;
    }
    const d = readCard(card);
    featEl.innerHTML =
      '<a href="' + d.href + '" class="group block">' +
        '<div class="case-item bg-white rounded-xl sm:rounded-2xl md:rounded-3xl lg:rounded-4xl shadow-[8px_16px_64px_0_rgba(40,56,79,0.08)] p-2 md:p-4 flex flex-col md:flex-row gap-3 sm:gap-5 md:gap-8 items-stretch transition-all duration-300">' +
          '<div class="w-full md:w-[42%] h-75 sm:h-95 md:h-full overflow-hidden rounded-lg sm:rounded-xl md:rounded-2xl lg:rounded-3xl">' +
            '<img src="' + d.img + '" alt="' + d.title + '" class="w-full h-full object-cover block transform transition-transform duration-500 group-hover:scale-110" />' +
          '</div>' +
          '<div class="flex-1 flex flex-col justify-center items-start py-2">' +
            '<span class="text-black text-[12px] sm:text-[14px] md:text-base font-bold leading-[100%] md:leading-[150%] tracking-[1.6px] px-4 py-1 border border-black rounded-sm uppercase mb-4">' + d.badge + '</span>' +
            '<h2 class="text-black text-[28px] sm:text-[36px] md:text-[40px] font-semibold leading-[100%] md:leading-[130%] mb-4 transition-colors duration-300 group-hover:text-tomato">' + d.title + '</h2>' +
            '<p class="text-black text-[14px] sm:text-base md:text-lg lg:text-xl font-normal leading-[150%] mb-3 sm:mb-6 md:mb-12">' + d.desc + '</p>' +
            '<div class="cta-btn-hover bg-tomato text-white px-6 sm:px-8 py-2 sm:py-3.5 rounded-lg flex items-center justify-center gap-2 uppercase w-full sm:w-auto">' +
              '<span class="cta-btn-flair"></span>' +
              '<span class="cta-btn-label text-sm sm:text-base font-semibold leading-6 flex items-center gap-2 relative z-10">Read full case study <img src="assets/images/white-arrow-right.svg" alt="arrow"></span>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</a>';
  }

  /* ---- dynamic title ---- */
  function renderTitle(matching) {
    if (currentFilter === 'all') {
      eyebrowEl.textContent = 'All Works';
      headingEl.textContent = TOTAL_LABEL + ' projects — selected highlights';
    } else {
      const count = matching.length;
      eyebrowEl.textContent = currentLabel;
      headingEl.textContent = count + ' ' + currentLabel + ' project' +
                              (count === 1 ? '' : 's') + ' — selected highlights';
    }
  }

  /* ---- grid + pagination ---- */
  function renderGrid(gridCards, matchingTotal, hasFeatured) {
    allCards.forEach(function (c) { c.style.display = 'none'; });

    const totalPages = Math.ceil(gridCards.length / PAGE_SIZE);
    if (currentPage > totalPages) currentPage = 1;
    const start = (currentPage - 1) * PAGE_SIZE;
    const shown = gridCards.slice(start, start + PAGE_SIZE);
    shown.forEach(function (c) { c.style.display = ''; });

    renderPagination(totalPages);

    const visible = (hasFeatured ? 1 : 0) + shown.length;
    countEl.textContent = matchingTotal
      ? 'Showing ' + visible + ' of ' + matchingTotal + ' · ' + FEATURED_TOTAL + ' featured works · ' + TOTAL_PROJECTS + ' total projects completed'
      : 'No works in this industry yet — check back soon.';
  }

  function pageList(total, page) {
    if (total <= 5) return Array.from({ length: total }, function (_, i) { return i + 1; });
    const out = [1];
    if (page > 3) out.push('...');
    for (let i = Math.max(2, page - 1); i <= Math.min(total - 1, page + 1); i++) out.push(i);
    if (page < total - 2) out.push('...');
    out.push(total);
    return out;
  }

  const BTN_BASE = 'w-10 h-10 md:w-14 md:h-14 lg:w-16 lg:h-16 rounded-lg md:rounded-xl text-sm md:text-base lg:text-lg font-medium flex items-center justify-center transition duration-300';
  const BTN_ON   = 'bg-tomato text-white';
  const BTN_OFF  = 'bg-white border border-black text-black hover:bg-tomato hover:border-tomato hover:text-white';
  const NAV_CLS  = 'w-10 h-10 md:w-14 md:h-14 lg:w-16 lg:h-16 rounded-lg md:rounded-xl bg-[#f4f4f4] hover:bg-tomato flex items-center justify-center transition duration-300';
  const PREV_SVG = '<svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 md:w-6 md:h-6" viewBox="0 0 24 24" fill="none"><path d="M7.82843 10.9999H20V12.9999H7.82843L13.1924 18.3638L11.7782 19.778L4 11.9999L11.7782 4.22168L13.1924 5.63589L7.82843 10.9999Z" fill="#28384F"/></svg>';
  const NEXT_SVG = '<svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 md:w-6 md:h-6" viewBox="0 0 24 24" fill="none"><path d="M16.1716 11.0009L10.8076 5.63687L12.2218 4.22266L20 12.0009L12.2218 19.779L10.8076 18.3648L16.1716 13.0009H4V11.0009H16.1716Z" fill="#28384F"/></svg>';

  function renderPagination(total) {
    if (total <= 1) { pagEl.innerHTML = ''; return; }
    let html = '<button data-pg="prev" class="' + NAV_CLS + '" aria-label="Previous">' + PREV_SVG + '</button>';
    pageList(total, currentPage).forEach(function (p) {
      html += (p === '...')
        ? '<span class="hidden sm:block px-1 text-slate-500 text-base md:text-lg">…</span>'
        : '<button data-pg="' + p + '" class="' + BTN_BASE + ' ' + (p === currentPage ? BTN_ON : BTN_OFF) + '">' + p + '</button>';
    });
    html += '<button data-pg="next" class="' + NAV_CLS + '" aria-label="Next">' + NEXT_SVG + '</button>';
    pagEl.innerHTML = html;
  }

  /* ---- main render ---- */
  function render() {
    const matching = getMatching();
    const featured = pickFeatured(matching);
    renderFeatured(featured);
    renderTitle(matching);
    const gridCards = matching.filter(function (c) { return c !== featured; });
    renderGrid(gridCards, matching.length, !!featured);
  }

  /* ---- "View Work" cursor-follow (GSAP) ---- */
  function attachViewWork() {
    if (!window.gsap) return;
    const buttons = allCards.map(function (c) { return c.querySelector('.view-work'); });
    buttons.forEach(function (b) { if (b) gsap.set(b, { xPercent: -50, yPercent: -50, scale: 0, opacity: 0 }); });

    allCards.forEach(function (card) {
      const media = card.querySelector('.work-media');
      const btn   = card.querySelector('.view-work');
      if (!media || !btn) return;
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'power3' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'power3' });
      const pos = function (e) { const r = media.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

      media.addEventListener('mouseenter', function (e) {
        buttons.forEach(function (b) { if (b && b !== btn) gsap.to(b, { scale: 0, opacity: 0, duration: 0.3, ease: 'power2.in' }); });
        const p = pos(e); gsap.set(btn, { x: p.x, y: p.y });
        gsap.to(btn, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(1.8)' });
      });
      media.addEventListener('mousemove', function (e) { const p = pos(e); xTo(p.x); yTo(p.y); });
      media.addEventListener('mouseleave', function () { gsap.to(btn, { scale: 0, opacity: 0, duration: 0.3, ease: 'power2.in' }); });
    });
  }

  /* ---- events ---- */
  tabsEl.addEventListener('click', function (e) {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    tabsEl.querySelectorAll('.filter-btn').forEach(function (t) { setTab(t, false); });
    setTab(btn, true);
    currentFilter = btn.dataset.filter;
    currentLabel  = btn.textContent.trim();
    currentPage   = 1;
    render();
  });

  pagEl.addEventListener('click', function (e) {
    const btn = e.target.closest('button[data-pg]');
    if (!btn) return;
    const matching = getMatching();
    const featured = pickFeatured(matching);
    const gridCards = matching.filter(function (c) { return c !== featured; });
    const totalPages = Math.max(1, Math.ceil(gridCards.length / PAGE_SIZE));
    const val = btn.dataset.pg;
    if (val === 'prev') currentPage = Math.max(1, currentPage - 1);
    else if (val === 'next') currentPage = Math.min(totalPages, currentPage + 1);
    else currentPage = +val;
    renderGrid(gridCards, matching.length, !!featured);
    if (worksEl) worksEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /* ---- init ---- */
  tabsEl.querySelectorAll('.filter-btn').forEach(function (t) { setTab(t, t.dataset.filter === currentFilter); });
  attachViewWork();
  render();
})();

// Stats grid counter animation

document.addEventListener('DOMContentLoaded', () => {

    const counters = document.querySelectorAll('.counter');

    function formatNum(n, format) {
        return format === 'comma'
            ? n.toLocaleString()
            : n;
    }

    const observer = new IntersectionObserver((entries) => {

        entries.forEach(entry => {

            if (!entry.isIntersecting) return;

            const el = entry.target;

            if (el.dataset.animated === 'true') return;

            el.dataset.animated = 'true';

            const target = parseInt(el.dataset.target);
            const suffix = el.dataset.suffix || '';
            const prefix = el.dataset.prefix || '';
            const format = el.dataset.format || '';

            const duration = 1800;
            const steps = 60;
            const increment = target / steps;
            const interval = duration / steps;

            let current = 0;

            const timer = setInterval(() => {

                current += increment;

                if (current >= target) {
                    current = target;
                    clearInterval(timer);
                }

                el.textContent =
                    prefix +
                    formatNum(Math.round(current), format) +
                    suffix;

            }, interval);

            observer.unobserve(el);

        });

    }, {
        threshold: 0.5
    });

    counters.forEach(counter => {
        observer.observe(counter);
    });

});

// 
document.addEventListener('DOMContentLoaded', () => {
  if (!window.gsap) return;

  const grid = document.getElementById('works-grid');
  if (!grid) return;

  gsap.registerPlugin(ScrollTrigger);

  /* =========================
     SCROLL ANIMATIONS
  ========================= */

  gsap.from('.reveal-head', {
    y: 30,
    opacity: 0,
    duration: 0.8,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '#works',
      start: 'top 80%'
    }
  });

  gsap.from('.work-card', {
    y: 60,
    opacity: 0,
    duration: 0.8,
    stagger: 0.15,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '#works-grid',
      start: 'top 85%'
    }
  });

  /* =========================
     CURSOR VIEW WORK EFFECT
  ========================= */

  const medias = grid.querySelectorAll('.work-media');

  medias.forEach((media) => {
    const btn = media.querySelector('.view-work');
    if (!btn) return;

    // initial state
    gsap.set(btn, {
      xPercent: -50,
      yPercent: -50,
      scale: 0,
      opacity: 0
    });

    const xTo = gsap.quickTo(btn, 'x', {
      duration: 0.5,
      ease: 'power3.out'
    });

    const yTo = gsap.quickTo(btn, 'y', {
      duration: 0.5,
      ease: 'power3.out'
    });

    const getPos = (e) => {
      const rect = media.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    };

    const showBtn = () => {
      gsap.to(btn, {
        scale: 1,
        opacity: 1,
        duration: 0.45,
        ease: 'back.out(1.8)'
      });
    };

    const hideBtn = () => {
      gsap.to(btn, {
        scale: 0,
        opacity: 0,
        duration: 0.3,
        ease: 'power2.in'
      });
    };

    media.addEventListener('mouseenter', (e) => {
      const pos = getPos(e);

      gsap.set(btn, {
        x: pos.x,
        y: pos.y
      });

      showBtn();
    });

    media.addEventListener('mousemove', (e) => {
      const pos = getPos(e);
      xTo(pos.x);
      yTo(pos.y);
    });

    media.addEventListener('mouseleave', () => {
      hideBtn();
    });
  });

  /* Hide all when leaving grid */
  grid.addEventListener('mouseleave', () => {
    grid.querySelectorAll('.view-work').forEach((btn) => {
      gsap.to(btn, {
        scale: 0,
        opacity: 0,
        duration: 0.3,
        ease: 'power2.in'
      });
    });
  });
});