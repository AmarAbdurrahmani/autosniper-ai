import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { CREATOR } from "@/lib/creator";
import { DESCRIPTION, JSON_LD, SITE_URL, TITLE } from "@/lib/seo";
import "./globals.css";

const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  applicationName: "AutoSniper AI",
  authors: [{ name: CREATOR.name, url: CREATOR.portfolio }],
  creator: CREATOR.name,
  // Adresat me ?market= dhe ?brand= janë pamje të së njëjtës faqe.
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "AutoSniper AI", url: "/", title: TITLE, description: DESCRIPTION, locale: "sq_AL" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};
export const viewport: Viewport = { themeColor: "#bfdbfe" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="sq" className={`${hanken.variable} antialiased`}>
      <body className="min-h-dvh font-sans">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c") }} />
        {children}
      </body>
    </html>
  );
}
