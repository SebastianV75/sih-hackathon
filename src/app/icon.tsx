import { ImageResponse } from "next/og";
import { fuentesOg } from "./_og/fuentes";
import { LogoV } from "./_og/logo-v";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default async function Icono() {
  return new ImageResponse(<LogoV lado={32} />, { ...size, fonts: await fuentesOg() });
}
