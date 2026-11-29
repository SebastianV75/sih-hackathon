import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Cambia los nombres de los archivos generados: producción servía la hoja de estilos de un despliegue anterior.
  outputHashSalt: "marcatexto-1",
  experimental: {
    // El proxy retiene el cuerpo en memoria y por defecto lo corta en 10 MB; los expedientes pueden pesar más.
    proxyClientMaxBodySize: "40mb",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
