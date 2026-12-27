import { CREATOR } from "./creator";
import { translate } from "./translations";

export const SITE_URL = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "autosniper-ai-ten.vercel.app"}`;
export const TITLE = "AutoSniper AI | Vetura nën çmimin e tregut nga Evropa";
export const DESCRIPTION = "AI krahason shpalljet e veturave në 8 shtete evropiane dhe të njofton në Telegram kur një veturë del të paktën 12% nën çmimin e tregut, me doganë të vlerësuar për Kosovë dhe Shqipëri.";
export const FAQ = ["1", "2", "3", "4"] as const;

const offer = (name: string, price: string) => ({
  "@type": "Offer", name, price, priceCurrency: "EUR",
  priceSpecification: { "@type": "UnitPriceSpecification", price, priceCurrency: "EUR", billingDuration: 30, unitCode: "DAY" },
});

const creator = { "@id": `${CREATOR.portfolio}/#person` };

export const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication", "@id": `${SITE_URL}/#app`, name: "AutoSniper AI", url: SITE_URL, description: DESCRIPTION,
      applicationCategory: "BusinessApplication", operatingSystem: "Web, Telegram", inLanguage: ["sq", "en", "de", "fr", "it", "pt"],
      author: creator, creator,
      offers: [offer("Starter", "39"), offer("Pro", "79")],
    },
    {
      "@type": "Person", ...creator, name: CREATOR.name, url: CREATOR.portfolio,
      sameAs: [CREATOR.portfolio, CREATOR.github, CREATOR.linkedin, CREATOR.api],
    },
    {
      "@type": "FAQPage", "@id": `${SITE_URL}/#faq`, inLanguage: "sq",
      mainEntity: FAQ.map((n) => ({ "@type": "Question", name: translate("sq", `faq.${n}.q`), acceptedAnswer: { "@type": "Answer", text: translate("sq", `faq.${n}.a`) } })),
    },
  ],
};
