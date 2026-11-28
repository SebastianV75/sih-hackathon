/**
 * Logotipo: la palabra con una banda de marcatexto detrás de su mitad inferior.
 * Sobre fondo oscuro la palabra es blanca, así que la banda baja al 30 % inferior
 * (por debajo de la línea base) y el texto queda sobre el fondo, no sobre el amarillo.
 */
export function Marca({ grande = false, sobreOscuro = false }: { grande?: boolean; sobreOscuro?: boolean }) {
  const fondo = sobreOscuro
    ? "linear-gradient(transparent 79%, var(--marca) 79% 98%, transparent 98%)"
    : "linear-gradient(transparent 58%, var(--marca-logo) 58% 92%, transparent 92%)";
  return (
    <span
      translate="no"
      className={`inline-block px-0.5 font-bold tracking-[-0.02em] ${sobreOscuro ? "text-white leading-[1.3]" : "text-texto"} ${
        grande ? "text-xl" : "text-lg"
      }`}
      style={{ background: fondo }}
    >
      Verbatim
    </span>
  );
}
