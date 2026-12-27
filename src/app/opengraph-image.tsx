import { ImageResponse } from "next/og";

export const alt = "AutoSniper AI: kapi veturat nën çmimin e tregut";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, color: "white", background: "linear-gradient(135deg, #040914, #06406e 55%, #0088cc)" }}>
        <div style={{ fontSize: 40, fontWeight: 700 }}>AutoSniper AI</div>
        <div style={{ fontSize: 88, fontWeight: 800, lineHeight: 1.05, maxWidth: 980 }}>Kapi veturat nën çmimin e tregut para të tjerëve</div>
        <div style={{ fontSize: 34, color: "#bae6fd" }}>8 tregje evropiane, alarme në Telegram</div>
      </div>
    ),
    size,
  );
}
