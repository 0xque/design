import Lenis from "lenis";
import "lenis/dist/lenis.css";

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
let scroll: Lenis | undefined;

function syncScrolling() {
  if (reduceMotion.matches) {
    scroll?.destroy();
    scroll = undefined;
  } else {
    scroll ??= new Lenis({
      autoRaf: true,
      lerp: 0.13,
      syncTouch: false,
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
      prevent: (node) => Boolean(node.closest("input, select, textarea, dialog, .discipline-nav-inner")),
    });
  }
}

reduceMotion.addEventListener("change", syncScrolling);
window.addEventListener("pageshow", syncScrolling);
window.addEventListener("pagehide", () => {
  scroll?.destroy();
  scroll = undefined;
});
syncScrolling();
