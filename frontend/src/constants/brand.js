/**
 * brand.js — central constants for brand identity assets and content.
 *
 * Logo path, brand name, tagline, and other brand-specific strings
 * are defined here so they can be used consistently throughout the app.
 */

export const BRAND = {
  NAME: 'Bloom Buds Academy',
  TAGLINE: 'Personalised Online Learning',
  
  // Official logo asset paths (relative to /public)
  LOGO: '/images/bloom-buds-logo-transparent.png',
  LOGO_FOOTER: '/images/bloom-buds-logo-footer.png', // Light variant for dark backgrounds

  // Header brand lockup — separate artwork and designed-name assets
  LOGO_SYMBOL: '/images/bloom-buds-symbol.png',      // flower/book artwork alone
  LOGO_NAME: '/images/bloom-buds-wordmark.png',       // designed BLOOM BUDS ACADEMY name + tagline
  LOGO_HEADER: '/images/bloom-buds-header-logo.jpeg', // horizontal header lockup (as supplied)

  // Tutor section imagery — set to '/images/<filename>' once the supplied
  // photo (friendly tutor with laptop, online learning environment) is placed
  // in frontend/public/images. Leave empty until the file exists.
  TUTORS_IMAGE: '',

  // Hero photograph — real client-selected image (children joining hands
  // together in a circle on grass).
  HERO_IMAGE: '/images/bloom-buds-hero.jpg',
  
  // Alt text for accessibility
  LOGO_ALT: 'Bloom Buds Academy logo - Personalised Online Learning',
  
  // Social media — central configuration (client-supplied official URLs).
  SOCIAL: {
    facebook: 'https://www.facebook.com/share/1AEmdZSWMy/?mibextid=wwXIfr',
    instagram: 'https://www.instagram.com/bloombuds_academy?gwpx=MzQzMmd3cWI4cmdw&utm_source=qr',
  },
  
  // Contact information
  CONTACT: {
    email: 'bloombudsacademy@gmail.com',
    phone: '07062191221',
    whatsapp: '07062191221',
  },
};
