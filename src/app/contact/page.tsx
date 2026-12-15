import type { Metadata } from "next";
import { Mail, MessageSquare } from "lucide-react";
import { SITE_CONTACT_EMAIL, SITE_DOMAIN, SITE_NAME } from "@/config/site";

const pageTitle = "Contact Support";
const pageDescription = `Contact the ${SITE_NAME} team for creator tool suggestions, safe-zone overlay feedback, bug reports, or privacy and advertising partnership inquiries.`;

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: {
    canonical: `${SITE_DOMAIN}/contact`,
  },
  openGraph: {
    siteName: SITE_NAME,
    title: `${pageTitle} | ${SITE_NAME}`,
    description: pageDescription,
    url: `${SITE_DOMAIN}/contact`,
    type: "website",
  },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <header className="mb-8 border-b border-[#E5E7EB] pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Support &amp; Feedback
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl md:text-4xl">
          Contact {SITE_NAME}
        </h1>
        <p className="mt-2 text-base text-neutral-600">
          Have a feature request, bug report, or category suggestion for our
          upcoming Image, Text, or Dev toolkits? We&apos;d love to hear from
          you.
        </p>
      </header>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-6">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#111111]">
            <Mail className="h-5 w-5" />
          </div>
          <h2 className="text-base font-semibold text-[#111111]">
            Direct Email
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
            Reach us directly for general support, privacy inquiries, or
            advertising questions.
          </p>
          <a
            href={`mailto:${SITE_CONTACT_EMAIL}`}
            className="mt-4 inline-flex min-h-[44px] items-center rounded-lg bg-[#111111] px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            {SITE_CONTACT_EMAIL}
          </a>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-6">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#111111]">
            <MessageSquare className="h-5 w-5" />
          </div>
          <h2 className="text-base font-semibold text-[#111111]">
            Tool Requests
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
            When reporting an issue with a safe-zone overlay or formatter,
            please include your browser name and device screen size so we can
            reproduce it quickly.
          </p>
        </div>
      </div>
    </div>
  );
}
