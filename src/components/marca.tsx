export function Marca({ grande = false }: { grande?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden
        className={`grid place-items-center rounded-lg bg-acento font-semibold text-sobre-acento ${
          grande ? "size-10 text-xl" : "size-8 text-base"
        }`}
      >
        V
      </span>
      <span className={`font-semibold text-texto ${grande ? "text-2xl" : "text-lg"}`}>Verbatim</span>
    </span>
  );
}
