import { MARCA, TINTA } from "./fuentes";

/** La "V" de Verbatim: blanca sobre fondo de tinta, con la banda de marcatexto debajo de la línea base. */
export function LogoV({ lado }: { lado: number }) {
  const u = lado / 32;
  return (
    <div
      style={{
        width: lado,
        height: lado,
        background: TINTA,
        borderRadius: 7 * u,
        display: "flex",
        position: "relative",
        fontFamily: "Geist",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 6 * u,
          right: 6 * u,
          top: 23.5 * u,
          height: 4.5 * u,
          background: MARCA,
          borderRadius: 1 * u,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0 * u,
          height: 24 * u,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 26 * u,
          fontWeight: 700,
          color: "#ffffff",
          lineHeight: 1,
          letterSpacing: -0.5 * u,
        }}
      >
        V
      </div>
    </div>
  );
}
