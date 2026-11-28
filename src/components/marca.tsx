/** Logotipo: la palabra con una banda de marcatexto detrás de su mitad inferior. */
export function Marca({ grande = false, sobreOscuro = false }: { grande?: boolean; sobreOscuro?: boolean }) {
  return (
    <span
      translate="no"
      className={`inline-block px-0.5 font-bold tracking-[-0.02em] ${sobreOscuro ? "text-white" : "text-texto"} ${
        grande ? "text-xl" : "text-lg"
      }`}
      style={{
        background: `linear-gradient(transparent 58%, ${sobreOscuro ? "var(--marca)" : "var(--marca-logo)"} 58% 92%, transparent 92%)`,
      }}
    >
      Verbatim
    </span>
  );
}
