import { ImageResponse } from "next/og";
import { fuentesOg, MARCA, TINTA } from "./_og/fuentes";

export const alt = "Verbatim: palabra por palabra, cada dato con su fuente.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const CITA = "La duración de la sociedad será de 99 años";

export default async function ImagenOg() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#ffffff",
          color: TINTA,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 80px",
          fontFamily: "Geist",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignSelf: "flex-start", fontSize: 104, fontWeight: 700, letterSpacing: -4, lineHeight: 1.1, padding: "0 10px", background: `linear-gradient(transparent 58%, ${MARCA} 58%, ${MARCA} 92%, transparent 92%)` }}>
            Verbatim
          </div>
          <div style={{ display: "flex", marginTop: 14, fontSize: 44, color: "#3a4252", letterSpacing: -1 }}>
            Palabra por palabra: cada dato con su fuente.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            border: "2px solid #e4e7ec",
            borderRadius: 20,
            padding: "28px 36px",
            background: "#ffffff",
            boxShadow: "0 18px 40px -16px rgba(10,15,28,0.25)",
          }}
        >
          <div style={{ display: "flex", fontSize: 24, color: "#5f6879" }}>Duración de la sociedad</div>
          <div style={{ display: "flex", marginTop: 2, fontSize: 38, fontWeight: 700, letterSpacing: -1 }}>99 años</div>
          <div style={{ display: "flex", marginTop: 14, fontSize: 30, color: "#3a4252", alignItems: "center" }}>
            <span style={{ marginRight: 2 }}>“</span>
            <span style={{ background: MARCA, color: TINTA, padding: "0 6px", borderRadius: 4 }}>{CITA}</span>
            <span style={{ marginLeft: 2 }}>”</span>
          </div>
          <div style={{ display: "flex", marginTop: 22, paddingTop: 20, borderTop: "2px solid #e4e7ec", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", border: "2px solid #e4e7ec", borderRadius: 10, padding: "6px 16px 6px 12px" }}>
              <div style={{ width: 10, height: 26, borderRadius: 3, background: "#2f6bff", marginRight: 12 }} />
              <div style={{ display: "flex", fontFamily: "Geist Mono", fontSize: 24, color: "#3a4252" }}>acta-constitutiva.pdf · p. 2</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", fontSize: 26, fontWeight: 700, color: "#13804b" }}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#13804b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 10 }}>
                <circle cx="12" cy="12" r="9" />
                <path d="m8 12.5 3 3 5-6" />
              </svg>
              Cita verificada
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: await fuentesOg() },
  );
}
