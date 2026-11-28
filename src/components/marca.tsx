/** Logotipo: la palabra en serif con la comilla de apertura colgada en el margen. */
export function Marca({ grande = false }: { grande?: boolean }) {
  return (
    <span translate="no" className={`serif relative inline-block font-medium text-texto ${grande ? "text-2xl" : "text-xl"}`}>
      <span aria-hidden className="absolute right-full top-[0.08em] pr-[0.04em] text-[1.35em] leading-none text-acento">
        “
      </span>
      Verbatim
    </span>
  );
}
