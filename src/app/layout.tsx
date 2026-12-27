import type { Metadata, Viewport } from "next";
import { Rubik } from "next/font/google";
import "./globals.css";

const rubik = Rubik({ variable: "--font-rubik", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: "AutoSniper AI | Kapi veturat nën çmimin e tregut",
  description: "AI skanon shpalljet e veturave dhe të njofton në Telegram kur një veturë del të paktën 12% nën çmimin e tregut.",
};
export const viewport: Viewport = { themeColor: "#040914" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="sq" className={`${rubik.variable} antialiased`}>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
