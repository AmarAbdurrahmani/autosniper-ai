import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "AutoSniper AI: kapi veturat nën çmimin e tregut";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const logo = `data:image/svg+xml;base64,${readFileSync(join(process.cwd(), "src/app/icon.svg")).toString("base64")}`;

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, color: "#0f172a", background: "linear-gradient(135deg, #eff6ff, #bae6fd 55%, #60a5fa)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24, fontSize: 44, fontWeight: 700 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} width={88} height={88} alt="" />
          AutoSniper AI
        </div>
        <div style={{ fontSize: 88, fontWeight: 800, lineHeight: 1.05, maxWidth: 980 }}>Kapi veturat nën çmimin e tregut para të tjerëve</div>
        <div style={{ fontSize: 34, color: "#0f172a" }}>8 tregje evropiane, alarme në Telegram</div>
      </div>
    ),
    size,
  );
}
