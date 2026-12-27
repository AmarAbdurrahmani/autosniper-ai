import { PLAN_PRICES, YEARLY_PAID_MONTHS } from "./catalog";
import { CREATOR } from "./creator";
import { translate } from "./translations";

/** Adresa zyrtare; adresa vercel.app mbetet aktive për cron-in dhe linqet e vjetra. */
export const SITE_URL = "https://radar.usedcarapi.com";
export const TITLE = "AutoRadar AI | Vetura nën çmimin e tregut nga Evropa";
export const DESCRIPTION = "AI krahason shpalljet e veturave në 8 shtete evropiane dhe të njofton në Telegram kur një veturë del të paktën 12% nën çmimin e tregut, me doganë të vlerësuar për Kosovë dhe Shqipëri.";
export const FAQ = ["1", "2", "3", "4"] as const;

const offer = (name: string, price: number, days = 30) => ({
  "@type": "Offer", name, price, priceCurrency: "EUR",
  priceSpecification: { "@type": "UnitPriceSpecification", price, priceCurrency: "EUR", billingDuration: days, unitCode: "DAY" },
});

const creator = { "@id": `${CREATOR.portfolio}/#person` };

export const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication", "@id": `${SITE_URL}/#app`, name: "AutoRadar AI", url: SITE_URL, description: DESCRIPTION,
      applicationCategory: "BusinessApplication", operatingSystem: "Web, Telegram", inLanguage: ["sq", "en", "de", "fr", "it", "pt"],
      author: creator, creator,
      offers: [
        offer("Starter", PLAN_PRICES.starter), offer("Pro", PLAN_PRICES.pro),
        offer("Starter Yearly", PLAN_PRICES.starter * YEARLY_PAID_MONTHS, 365), offer("Pro Yearly", PLAN_PRICES.pro * YEARLY_PAID_MONTHS, 365),
      ],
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
