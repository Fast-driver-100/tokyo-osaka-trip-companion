import { GA_ID } from "@/config/links";

declare global {
  interface Window { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void }
}

export function trackEvent(name: string, params: Record<string, string | number | boolean> = {}) {
  if (typeof window === "undefined") return;
  console.debug(name, params);
  window.dataLayer ??= [];
  window.dataLayer.push({ event: name, ...params });
  if (GA_ID && window.gtag) window.gtag("event", name, params);
}

export function initializeAnalytics() {
  if (!GA_ID || document.getElementById("jwalk-ga")) return;
  window.dataLayer ??= [];
  window.gtag = function (..._args: unknown[]) { window.dataLayer?.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", GA_ID);
  const script = document.createElement("script");
  script.id = "jwalk-ga";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(script);
}