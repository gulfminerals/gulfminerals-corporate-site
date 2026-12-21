/**
 * Central company master configuration for Gulf Minerals International Trading LLC.
 * IMPORTANT: Never place private enquiry recipient addresses, SMTP credentials, or API keys here.
 */

const metaEnv = (import.meta as { env?: Record<string, string | undefined> }).env;

export const GROUP_SITE_URL =
  metaEnv?.VITE_GROUP_SITE_URL?.trim() || 'https://terraaxisgroup.com';

export const SITE_URL =
  metaEnv?.VITE_SITE_URL?.trim() || (typeof window !== 'undefined' ? window.location.origin : '');

export const companyConfig = {
  legalName: 'Gulf Minerals International Trading LLC',
  shortName: 'Gulf Minerals',
  country: 'Sultanate of Oman',
  city: 'Sohar',
  region: 'North Al Batinah Governorate',
  poBox: 'P.O. Box 80',
  postalCode: '327',
  addressLine1: 'Gulf Minerals International Trading LLC',
  addressLine2: 'North Al Batinah Governorate, P.O. Box 80, Postal Code 327',
  addressLine3: 'Sohar, Sultanate of Oman',
  fullAddress:
    'Gulf Minerals International Trading LLC, North Al Batinah Governorate, P.O. Box 80, Postal Code 327, Sohar, Sultanate of Oman.',
  publicEmail: 'info@gulfminerals.net',
  parentGroup: {
    name: 'Terra Axis Group',
    location: 'Dubai, UAE',
    url: GROUP_SITE_URL,
    displayDomain: (() => {
      try {
        return new URL(GROUP_SITE_URL).hostname.replace(/^www\./, '');
      } catch {
        return 'terraaxisgroup.com';
      }
    })(),
    definition:
      'Gulf Minerals International Trading LLC is the Oman-based trading entity of Terra Axis Group, a UAE-based diversified business group operating across international commodity trading, global procurement and technical services.',
  },
  /**
   * Optional Terra Axis Group WhatsApp contact flag.
   * Keep false by default. If later enabled, it MUST remain clearly labelled as the
   * Terra Axis Group contact and never as an Oman telephone number.
   */
  showGroupWhatsApp: false,
  groupWhatsApp: {
    label: 'Terra Axis Group Contact (UAE)',
    displayNumber: '+971 58 642 5788',
    href: 'https://wa.me/971586425788',
  },
  whatsApp: {
    displayNumber: '+968 71 98 6726',
    href: 'https://wa.me/96871986726',
  },
  logoPath: '/assets/gulf-minerals-logo.png',
  logoAlt: 'Gulf Minerals International Trading LLC logo',
  googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    'North Al Batinah Governorate, P.O. Box 80, Postal Code 327, Sohar, Sultanate of Oman',
  )}`,
  assets: {
    heroMinerals: '/src/assets/images/hero_minerals_1797717271581.jpg',
    heroChinaSourcing: '/src/assets/images/hero_china_sourcing_1797717267790.jpg',
    heroFreight: '/src/assets/images/hero_freight_1797717271083.jpg',
    companySohar: '/src/assets/images/company_sohar_1797717269187.jpg',
    productSulphur: '/src/assets/images/product_sulphur_1797717269911.jpg',
    productChromeOre: '/src/assets/images/product_chrome_ore_1797717271485.jpg',
    productBitumen: '/src/assets/images/product_bitumen_1797801824440.jpg',
    productUrea: '/src/assets/images/product_urea_1797801824216.jpg',
    productManganeseOre: '/src/assets/images/product_manganese_ore_1797801824082.jpg',
    productIronOre: '/src/assets/images/product_iron_ore_1797801824196.jpg',
    globalSourcingWarehouse: '/src/assets/images/global_sourcing_warehouse_1797801852616.jpg',
    soharOfficeFacade: '/src/assets/images/sohar_office_facade_1797801854372.jpg',
  },
} as const;
