import { useSyncExternalStore } from "react";

/** Suscripción a una media query. En el servidor devuelve falso. */
export function useMedia(consulta: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(consulta);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(consulta).matches,
    () => false,
  );
}
