// Isha Ostwal: theme, nav, the journey curve and the talk clip. The page is complete without any of it.
(() => {
  const root = document.documentElement;

  // Theme: same key as dreamsvin.com. The saved choice is applied by the inline script in <head>.
  const themeBtn = document.querySelector("[data-theme-toggle]");
  const label = () => themeBtn.setAttribute("aria-label", root.dataset.theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
  label();
  themeBtn.addEventListener("click", () => {
    const dark = root.dataset.theme !== "dark";
    if (dark) root.dataset.theme = "dark";
    else delete root.dataset.theme;
    try { localStorage.setItem("dsv-theme", dark ? "dark" : "light"); } catch {}
    label();
  });

  // Phone menu
  const menuBtn = document.querySelector("[data-menu]");
  const links = document.getElementById("nav-links");
  const setMenu = (open) => {
    links.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  };
  menuBtn.addEventListener("click", () => setMenu(!links.classList.contains("is-open")));
  links.addEventListener("click", (e) => e.target.closest("a") && setMenu(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && links.classList.contains("is-open")) { setMenu(false); menuBtn.focus(); }
  });

  // Reading progress, and the phone version of the journey line
  const nav = document.querySelector(".nav");
  const miles = document.querySelector(".miles");
  let queued = false;
  const onScroll = () => {
    queued = false;
    const max = root.scrollHeight - innerHeight;
    nav.style.setProperty("--p", max > 0 ? Math.min(1, scrollY / max) : 0);
    nav.classList.toggle("is-stuck", scrollY > 8);
    const r = miles.getBoundingClientRect();
    miles.style.setProperty("--draw", Math.min(1, Math.max(0, (innerHeight * 0.7 - r.top) / r.height)));
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  onScroll();

  // Current section in the nav
  const byId = new Map([...links.querySelectorAll("a[href^='#']")].map((a) => [a.hash.slice(1), a]));
  const spy = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const a = byId.get(e.target.id);
      if (e.isIntersecting) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    }
  }, { rootMargin: "-45% 0px -54% 0px" });
  byId.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });

  // Draw the curve once
  const curve = document.querySelector(".curve");
  const draw = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { curve.classList.add("is-in"); draw.disconnect(); }
  }, { rootMargin: "0px 0px -25% 0px" });
  draw.observe(curve);

  // The talk clip is muted and has controls. It plays only while on screen, and never for reduced motion.
  const clip = document.querySelector("video");
  if (clip && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    new IntersectionObserver(([e]) => { if (e.isIntersecting) clip.play().catch(() => {}); else clip.pause(); }, { threshold: 0.6 }).observe(clip);
  }
})();
