import type { Metadata } from "next";
import { HomeToolbox } from "@/components/HomeToolbox";
import {
  SITE_DESCRIPTION,
  SITE_DOMAIN,
  SITE_NAME,
  SITE_TAGLINE,
} from "@/config/site";

const homeTitle = `${SITE_NAME} — ${SITE_TAGLINE}`;

export const metadata: Metadata = {
  title: {
    absolute: homeTitle,
  },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: `${SITE_DOMAIN}/`,
  },
  openGraph: {
    siteName: SITE_NAME,
    title: homeTitle,
    description: SITE_DESCRIPTION,
    url: `${SITE_DOMAIN}/`,
    type: "website",
  },
};

export default function HomePage() {
  return <HomeToolbox />;
}
