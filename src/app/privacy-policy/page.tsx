import type { Metadata } from "next";
import { SITE_CONTACT_EMAIL, SITE_DOMAIN, SITE_NAME } from "@/config/site";

const pageTitle = "Privacy Policy";
const pageDescription = `Read the ${SITE_NAME} Privacy Policy covering 100% client-side file processing, zero-upload data handling, browser storage, and Google AdSense cookies.`;

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: {
    canonical: `${SITE_DOMAIN}/privacy-policy`,
  },
  openGraph: {
    siteName: SITE_NAME,
    title: `${pageTitle} | ${SITE_NAME}`,
    description: pageDescription,
    url: `${SITE_DOMAIN}/privacy-policy`,
    type: "website",
  },
};

export default function PrivacyPolicyPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <header className="mb-8 border-b border-[#E5E7EB] pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Legal
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl md:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          Last updated: December 14, 2026
        </p>
      </header>

      <div className="space-y-6 text-sm leading-relaxed text-neutral-700">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#111111]">
            1. Zero-Upload Client-Side Processing
          </h2>
          <p>
            {SITE_NAME} is engineered as a 100% client-side web application. Files you select for tools such as the Shorts &amp;
            Reels Safe-Zone Checker or YouTube Feed Previewer are processed
            exclusively inside your browser using local Web APIs (such as
            FileReader and HTML5 Canvas). We do not upload, inspect, transmit, or
            store your images, text drafts, or video outlines on any remote
            server.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#111111]">
            2. Information Collected Automatically
          </h2>
          <p>
            Like most standard websites, our hosting infrastructure may log
            non-identifying technical metadata such as browser type, referring
            page, date/time stamps, and approximate region to maintain site
            reliability and security.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#111111]">
            3. Cookies &amp; Google AdSense
          </h2>
          <p>
            We may use third-party advertising partners, including Google
            AdSense, to keep {SITE_NAME} free to use. Third-party vendors, including Google, use cookies to serve ads based on a
            user&apos;s prior visits to this website or other websites.
          </p>
          <p>
            Google&apos;s use of advertising cookies enables it and its partners
            to serve ads based on your visit to our site and/or other sites on
            the Internet. You may opt out of personalized advertising by
            visiting{" "}
            <a
              href="https://www.google.com/settings/ads"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#111111] underline"
            >
              Google Ads Settings
            </a>{" "}
            or{" "}
            <a
              href="https://www.aboutads.info/choices/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#111111] underline"
            >
              aboutads.info
            </a>
            .
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#111111]">
            4. Third-Party Links &amp; Public Media
          </h2>
          <p>
            When using the YouTube Thumbnail Grabber, your browser fetches
            publicly hosted thumbnail images directly from YouTube&apos;s
            content delivery network (`i.ytimg.com`). Those requests are subject
            to Google/YouTube&apos;s own privacy policy.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#111111]">
            5. Contact Us
          </h2>
          <p>
            If you have questions about this Privacy Policy, please contact us
            at{" "}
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
