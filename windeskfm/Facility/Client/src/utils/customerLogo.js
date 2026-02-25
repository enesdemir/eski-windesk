import { Customers } from "@/Enums/Common/common.enum";

const IFM_LOGOS = {
  tr: {
    src: "/images/logos/ifm-logo-tr.png",
    alt: "İstanbul Finans Merkezi",
  },
  en: {
    src: "/images/logos/ifm-logo-en.png",
    alt: "Istanbul Financial Center",
  },
};

function normalizeLang(lang) {
  return (lang || localStorage.getItem("i18nextLng") || "en").toString().toLowerCase();
}

function getCustomerDisplayName(customerCode) {
  switch (customerCode) {
    case Customers.IFM:
      return "IFM";
    case Customers.EmlakYonetim:
      return "Emlak Yönetim";
    case Customers.AlHakeem:
      return "AL HAKEEM";
    case Customers.DEMO:
      return "Signum Demo";
    case Customers.BESK:
      return "BESK";
    default:
      return "Windesk";
  }
}

export function getIfmLogo(lang) {
  const currentLang = normalizeLang(lang);
  const isTurkish = currentLang.startsWith("tr");
  return isTurkish ? IFM_LOGOS.tr : IFM_LOGOS.en;
}

/**
 * Returns customer-specific logo when available.
 * If no special-case logo exists, returns the provided fallback.
 */
export function getCustomerLogo({ customerCode, lang, fallbackSrc, fallbackAlt }) {
  if (customerCode === Customers.IFM) {
    return getIfmLogo(lang);
  }

  return {
    src: fallbackSrc,
    alt: fallbackAlt || `${getCustomerDisplayName(customerCode)} logo`,
  };
}

