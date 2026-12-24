import { useSyncExternalStore } from "react";

const readHash = () => window.location.hash.replace(/^#\/?/, "");

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

/** The program id in the address: `#/wifo` gives `wifo`. */
export const useHashRoute = () => useSyncExternalStore(subscribe, readHash);
