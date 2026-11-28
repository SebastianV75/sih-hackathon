import { SignUp } from "@clerk/nextjs";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Marca } from "@/components/marca";

export const metadata: Metadata = { title: "Crear cuenta" };

export default function PaginaRegistro() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center gap-6 px-4 py-12">
      <Link href="/" aria-label="Verbatim: ir al inicio" className="rounded-lg">
        <Marca grande />
      </Link>
      <Suspense fallback={<div aria-busy="true" className="h-96 w-full animate-pulse rounded-xl bg-hundido" />}>
        <SignUp />
      </Suspense>
    </main>
  );
}
