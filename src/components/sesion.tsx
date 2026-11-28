"use client";

import { OrganizationSwitcher, SignInButton, useAuth, UserButton } from "@clerk/nextjs";
import { SIN_DESPACHO, SIN_SESION } from "@/lib/mensajes";

/** Controles de cuenta del encabezado: entrar, o selector de despacho y usuario. */
export function Sesion() {
  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded) return <div aria-hidden className="h-10 w-20" />;
  if (!isSignedIn) {
    return (
      <SignInButton>
        <button
          type="button"
          className="presionable inline-flex h-10 items-center rounded-lg border border-control px-3 text-sm font-medium text-texto-2 hover:text-texto"
        >
          Entrar
        </button>
      </SignInButton>
    );
  }
  return (
    <div className="flex min-h-10 min-w-0 items-center gap-3">
      <OrganizationSwitcher hidePersonal />
      <UserButton />
    </div>
  );
}

/** Lo que falta para consultar un expediente propio. */
export function AvisoSesion() {
  const { isLoaded, isSignedIn, orgId } = useAuth();
  if (!isLoaded || (isSignedIn && orgId)) return null;
  return <p className="mt-2 text-sm text-texto-2">{isSignedIn ? SIN_DESPACHO : SIN_SESION}</p>;
}
