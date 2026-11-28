import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { SIN_SESION } from "@/lib/mensajes";

/** Rutas que gastan recursos o emiten documentos: sin sesión solo en modo demo. */
const PROTEGIDAS = new Set(["/api/consulta", "/api/dictamen"]);

/**
 * Primera barrera. El proxy no lee el cuerpo, así que la interfaz marca las
 * peticiones demo con `?demo=1` y solo esas pasan sin sesión. La marca no concede
 * nada: cada ruta decide por el campo `demo` del cuerpo y vuelve a exigir sesión,
 * despacho y rol a todo lo que no sea demo.
 */
export default clerkMiddleware(async (auth, req) => {
  const { pathname, searchParams } = req.nextUrl;
  if (req.method !== "POST" || !PROTEGIDAS.has(pathname) || searchParams.has("demo")) return;
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: SIN_SESION }, { status: 401 });
});

export const config = {
  matcher: [
    // Todo salvo los recursos internos de Next.js y los archivos estáticos.
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/(.*)",
  ],
};
