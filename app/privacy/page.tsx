import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy — Lab Megu",
};

export default function PrivacyPage() {
  const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "hello@megu.my";

  return (
    <main className="mx-auto max-w-2xl px-6 py-24 sm:px-8 sm:py-32">
      <p className="font-mono text-sm tracking-widest text-accent">PRIVACY</p>

      <h1 className="mt-4 text-4xl font-display font-semibold tracking-tight sm:text-5xl">
        Privacy
      </h1>

      <div className="mt-10 space-y-10 text-lg text-muted">
        <section>
          <h2 className="font-display text-xl font-semibold text-text">
            What we collect
          </h2>
          <p className="mt-3">
            When you submit a problem through the form on this site, we
            collect your name, email address, company or project name (if
            you provide one), and the description of the problem you want
            fixed.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-text">
            Why we collect it
          </h2>
          <p className="mt-3">
            We use this information to review your submission and reply to
            you by email. Nothing more.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-text">
            How we use it
          </h2>
          <p className="mt-3">
            Your information is never sold and never shared with third
            parties. It stays with Lab Megu.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-text">
            Deletion
          </h2>
          <p className="mt-3">
            To ask us to delete your submission, email{" "}
            <a
              href={`mailto:${contactEmail}`}
              className="text-accent underline-offset-4 hover:underline"
            >
              {contactEmail}
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-text">
            Contact
          </h2>
          <p className="mt-3">
            Questions about this policy go to the same address:{" "}
            <a
              href={`mailto:${contactEmail}`}
              className="text-accent underline-offset-4 hover:underline"
            >
              {contactEmail}
            </a>
            .
          </p>
        </section>
      </div>

      <Link
        href="/"
        className="mt-16 inline-block font-mono text-sm text-muted transition-colors hover:text-text"
      >
        Back to lab.megu.my
      </Link>
    </main>
  );
}
