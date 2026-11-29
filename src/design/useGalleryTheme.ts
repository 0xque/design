import {useSyncExternalStore} from "react";

function subscribe(onChange: () => void) {
  window.addEventListener("gallery-theme-change", onChange);
  return () => window.removeEventListener("gallery-theme-change", onChange);
}

function getTheme(): "dark" | "light" {
  return document.documentElement.dataset.galleryTheme === "light" ? "light" : "dark";
}

export function useGalleryTheme() {
  return useSyncExternalStore(subscribe, getTheme, () => "dark");
}

// Canvas contexts and native color inputs need a literal color.
export function useGalleryColor(token: string, darkFallback: string) {
  return useGalleryTheme() === "light"
    ? getComputedStyle(document.documentElement).getPropertyValue(token).trim()
    : darkFallback;
}
