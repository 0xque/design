const root = document.documentElement;
const toggle = document.querySelector<HTMLButtonElement>(".gallery-theme-toggle");
const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');

function updateTheme(light: boolean) {
  root.dataset.galleryTheme = light ? "light" : "dark";
  root.classList.toggle("dark", !light);
  toggle?.setAttribute("aria-pressed", String(light));
  const canvasColor = getComputedStyle(root).getPropertyValue("--color-surface-canvas").trim();
  if (themeColor && canvasColor) themeColor.content = canvasColor;
}

if (toggle) {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let transition: ViewTransition | undefined;
  updateTheme(root.dataset.galleryTheme === "light");
  toggle.hidden = false;
  toggle.addEventListener("click", () => {
    if (transition) return;
    const light = root.dataset.galleryTheme !== "light";
    const applyTheme = () => {
      updateTheme(light);
      try { localStorage.setItem("design-theme", light ? "light" : "dark"); } catch {}
      window.dispatchEvent(new Event("gallery-theme-change"));
    };

    if (!document.startViewTransition || reduceMotion.matches) {
      applyTheme();
      return;
    }

    const dockOrigin = document.activeElement?.closest<HTMLElement>('.pm-dock-button[aria-label="Toggle theme"]');
    const origin = dockOrigin ?? toggle;
    const glyph = origin.querySelector<SVGSVGElement>(".q-theme-morph");
    glyph?.classList.add("gallery-theme-origin");
    const { left, top, width, height } = origin.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty("--gallery-reveal-origin", `${x}px ${y}px`);
    root.style.setProperty("--gallery-reveal-radius", `${Math.ceil(radius)}px`);
    root.classList.add("gallery-theme-reveal");
    transition = document.startViewTransition(applyTheme);
    const cleanup = () => {
      transition = undefined;
      glyph?.classList.remove("gallery-theme-origin");
      root.classList.remove("gallery-theme-reveal");
      root.style.removeProperty("--gallery-reveal-origin");
      root.style.removeProperty("--gallery-reveal-radius");
    };
    void transition.finished.then(cleanup, cleanup);
  });
}
