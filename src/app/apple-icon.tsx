import { ImageResponse } from "next/og";
import { fuentesOg } from "./_og/fuentes";
import { LogoV } from "./_og/logo-v";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function IconoApple() {
  return new ImageResponse(<LogoV lado={180} />, { ...size, fonts: await fuentesOg() });
}
