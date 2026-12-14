
export const SITE_NAME = "Toolbox";

export const SITE_TAGLINE = "Free Browser-Based Creator & Web Tools";

export const SITE_DOMAIN = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://creator-web-toolbox.vercel.app"
).replace(/\/$/, "");

export const SITE_DESCRIPTION =
  "Free, instant, 100% browser-based creator toolbox. Check Shorts safe zones, grab YouTube thumbnails, format chapters, and optimize tags with zero uploads.";

export const SITE_CONTACT_EMAIL = "hello@toolbox.tools";

export const SITE_PRIVACY_BADGE = "100% Browser-Based • No File Uploads";

export const SITE_CONFIG = {
  name: SITE_NAME,
  tagline: SITE_TAGLINE,
  description: SITE_DESCRIPTION,
  url: SITE_DOMAIN,
  contactEmail: SITE_CONTACT_EMAIL,
  privacyBadge: SITE_PRIVACY_BADGE,
} as const;
