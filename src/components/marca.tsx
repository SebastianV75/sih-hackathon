export function Marca({ grande = false }: { grande?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        aria-hidden
        className={`grid place-items-center rounded-lg bg-acento font-semibold text-white ${
          grande ? "size-11 text-2xl" : "size-8 text-base"
        }`}
      >
        S
      </span>
      <span className={`font-semibold text-slate-900 ${grande ? "text-4xl" : "text-xl"}`}>Socius</span>
    </span>
  );
}
