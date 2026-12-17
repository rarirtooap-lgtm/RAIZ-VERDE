/* =========================================================
   RAÍZ VERDE · Interacciones del sitio
   ========================================================= */
(function () {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ---------- Menú móvil ---------- */
  const toggle = $(".nav-toggle");
  const menu = $("#menu");
  const backdrop = document.createElement("div");
  backdrop.className = "nav-backdrop";
  document.body.appendChild(backdrop);

  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.classList.toggle("open", open);
    menu.classList.toggle("open", open);
    backdrop.classList.toggle("show", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    document.body.style.overflow = open ? "hidden" : "";
  }
  if (toggle) toggle.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
  backdrop.addEventListener("click", () => setMenu(false));
  $$("#menu a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* ---------- Enlace activo ---------- */
  const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  $$("#menu a").forEach((a) => {
    const href = (a.getAttribute("href") || "").toLowerCase();
    if (href === page || (page === "index.html" && href === "index.html")) a.classList.add("active");
  });

  /* ---------- Header al hacer scroll + progreso + volver arriba ---------- */
  const header = $(".site-header");
  const toTop = $(".to-top");
  const progress = $(".read-progress");
  const topbar = $(".topbar");
  function setTopbarHeight() {
    if (topbar) document.documentElement.style.setProperty("--tb-h", topbar.offsetHeight + "px");
  }
  setTopbarHeight();
  window.addEventListener("resize", setTopbarHeight);

  function onScroll() {
    const y = window.scrollY;
    if (header) header.classList.toggle("scrolled", y > 60);
    if (toTop) toTop.classList.toggle("show", y > 500);
    if (progress) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* ---------- Animaciones al aparecer ---------- */
  const revealEls = $$(".reveal, .reveal-left, .reveal-right, .reveal-zoom");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in-view"); io.unobserve(en.target); }
      });
    }, { threshold: 0, rootMargin: "0px 0px -60px 0px" });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in-view"));
  }

  /* ---------- Luz que sigue al cursor en tarjetas ---------- */
  $$(".card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });

  /* ---------- Imágenes aún no insertadas ---------- */
  $$("img[data-optional]").forEach((img) => {
    const fail = () => img.classList.add("img-missing");
    if (img.complete && img.naturalWidth === 0) fail();
    img.addEventListener("error", fail);
  });

  /* ---------- Slider / carrusel ---------- */
  const slider = $(".slider");
  if (slider) {
    const slides = $$(".slide", slider);
    const dotsWrap = $(".slider-dots", slider);
    const bar = $(".slider-progress", slider);
    const time = parseInt(slider.dataset.interval || "6000", 10);
    slider.style.setProperty("--slide-time", time + "ms");
    let index = 0, timer = null;

    const dots = slides.map((_, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Ir a la diapositiva " + (i + 1));
      b.addEventListener("click", () => { go(i); restart(); });
      dotsWrap.appendChild(b);
      return b;
    });

    function go(i) {
      slides[index].classList.remove("active");
      dots[index].classList.remove("active");
      index = (i + slides.length) % slides.length;
      slides[index].classList.add("active");
      dots[index].classList.add("active");
      if (bar) { bar.classList.remove("run"); void bar.offsetWidth; bar.classList.add("run"); }
    }
    function restart() { clearInterval(timer); timer = setInterval(() => go(index + 1), time); }
    function stop() { clearInterval(timer); if (bar) bar.classList.remove("run"); }

    $(".slider-btn.next", slider).addEventListener("click", () => { go(index + 1); restart(); });
    $(".slider-btn.prev", slider).addEventListener("click", () => { go(index - 1); restart(); });
    slider.addEventListener("mouseenter", stop);
    slider.addEventListener("mouseleave", () => { go(index); restart(); });

    let startX = 0;
    slider.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 45) { go(dx < 0 ? index + 1 : index - 1); restart(); }
    });
    slider.setAttribute("tabindex", "0");
    slider.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { go(index + 1); restart(); }
      if (e.key === "ArrowLeft") { go(index - 1); restart(); }
    });

    slides.forEach((s) => s.classList.remove("active"));
    index = 0;
    slides[0].classList.add("active");
    dots[0].classList.add("active");
    if (bar) bar.classList.add("run");
    restart();
  }

  /* ---------- Pestañas de ideas ---------- */
  $$(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".tab-btn").forEach((b) => { b.classList.remove("active"); b.setAttribute("aria-selected", "false"); });
      $$(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      const panel = document.getElementById(btn.dataset.tab);
      if (panel) panel.classList.add("active");
    });
  });

  /* ---------- Plato interactivo ---------- */
  $$("[data-seg]").forEach((el) => {
    const key = el.dataset.seg;
    const pair = $$('[data-seg="' + key + '"]');
    el.addEventListener("mouseenter", () => pair.forEach((p) => p.classList.add("hl")));
    el.addEventListener("mouseleave", () => pair.forEach((p) => p.classList.remove("hl")));
  });

  /* ---------- Índice de páginas legales ---------- */
  const tocLinks = $$('.legal-aside ol a[href^="#"]');
  if (tocLinks.length && "IntersectionObserver" in window) {
    const map = new Map();
    tocLinks.forEach((a) => {
      const t = document.getElementById(a.getAttribute("href").slice(1));
      if (t) map.set(t, a);
    });
    const tio = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          tocLinks.forEach((l) => l.classList.remove("active"));
          const a = map.get(en.target);
          if (a) a.classList.add("active");
        }
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    map.forEach((_, t) => tio.observe(t));
  }

  /* ---------- Anclas (#contacto, #ideas…): mostrar sin retraso ---------- */
  function revealVisibleNow() {
    revealEls.forEach((el) => {
      if (el.classList.contains("in-view")) return;
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) {
        el.style.transition = "none";
        el.classList.add("in-view");
        requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transition = ""; }));
      }
    });
  }
  // Si la página se abre con un ancla, se muestra todo el contenido al instante
  // (sin animaciones de entrada) y se salta a la sección sin retrasos.
  if (location.hash) {
    revealEls.forEach((el) => { el.style.transition = "none"; el.classList.add("in-view"); });
    requestAnimationFrame(() => requestAnimationFrame(() => revealEls.forEach((el) => { el.style.transition = ""; })));
    window.addEventListener("load", () => {
      let target = null;
      try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { /* ancla inválida */ }
      if (target) target.scrollIntoView({ behavior: "instant", block: "start" });
    });
  }
  window.addEventListener("hashchange", () => { revealVisibleNow(); setTimeout(revealVisibleNow, 700); });

  /* ---------- Año actual ---------- */
  $$("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
