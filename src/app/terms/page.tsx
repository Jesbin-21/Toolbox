import type { Metadata } from "next";
import { SITE_CONTACT_EMAIL, SITE_DOMAIN, SITE_NAME } from "@/config/site";

const pageTitle = "Terms of Service";
const pageDescription = `Review the ${SITE_NAME} Terms of Service covering free personal and commercial tool usage, media copyright responsibilities, and platform disclaimers.`;

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: {
    canonical: `${SITE_DOMAIN}/terms`,
  },
  openGraph: {
    siteName: SITE_NAME,
    title: `${pageTitle} | ${SITE_NAME}`,
    description: pageDescription,
    url: `${SITE_DOMAIN}/terms`,
    type: "website",
  },
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <header className="mb-8 border-b border-[#E5E7EB] pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Legal
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl md:text-4xl">
          Terms of Service
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          Last updated: December 14, 2026
        </p>
      </header>

      <div className="space-y-6 text-sm leading-relaxed text-neutral-700">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#111111]">
            1. Acceptance of Terms
          </h2>
          <p>
            By accessing or using {SITE_NAME}, you agree to be bound by these
            Terms of Service and all applicable laws and regulations.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#111111]">
            2. Permitted Use &amp; Intellectual Property
          </h2>
          <p>
            All tools on {SITE_NAME} are provided free of charge for personal
            and commercial creative workflows. You retain full rights to any
            content you create or preview using our utilities. When downloading
            publicly available media (such as YouTube thumbnails), you are
            solely responsible for ensuring your use complies with the copyright
            owner&apos;s rights and applicable platform terms.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#111111]">
            3. Platform Affiliation Disclaimer
          </h2>
          <p>
            {SITE_NAME} is an independent utility suite and is not affiliated
            with, endorsed by, or sponsored by YouTube, Google, Instagram, Meta,
            TikTok, or X Corp. Overlay guides and character thresholds reflect
            standard interface guidelines and may vary by device, app version,
            or regional rollout.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#111111]">
            4. Disclaimer of Warranties
          </h2>
          <p>
            The tools on {SITE_NAME} are provided &ldquo;as is&rdquo; and
            &ldquo;as available&rdquo; without warranties of any kind, express
            or implied. We do not warrant uninterrupted availability or exact
            layout parity across third-party apps.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#111111]">
            5. Contact
          </h2>
          <p>
            Questions regarding these Terms may be directed to{" "}
            <a
              href={`mailto:${SITE_CONTACT_EMAIL}`}
              className="font-medium text-[#111111] underline"
            >
              {SITE_CONTACT_EMAIL}
            </a>
            .
          </p>
        </section>
      </div>
    </article>
  );
}
