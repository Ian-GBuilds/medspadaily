"use client";

import { useId, useState, type FormEvent } from "react";
import { trackEvent } from "@/lib/analytics";
import { isValidEmail } from "@/lib/newsletter/validate";

const ENDPOINT = "https://biosignal.dev/api/subscribe";
const SOURCE = "medspadaily.com";

export default function NewsletterForm({ source = "footer" }: { source?: string }) {
  const emailId = useId();
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [company, setCompany] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "ok" | "err">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!isValidEmail(trimmed)) {
      setStatus("err");
      setMessage("Please enter a valid email.");
      return;
    }
    if (!consent) {
      setStatus("err");
      setMessage("Please tick the box to agree.");
      return;
    }

    setStatus("submitting");
    setMessage("");

    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: trimmed,
          consent: true,
          source: SOURCE,
          company,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean };
      if (res.ok && body.ok) {
        setEmail("");
        setConsent(false);
        setCompany("");
        setStatus("ok");
        setMessage("You're in — thanks for subscribing!");
        trackEvent("newsletter_signup", { source });
      } else {
        setStatus("err");
        setMessage("Something went wrong. Please try again.");
      }
    } catch {
      setStatus("err");
      setMessage("Something went wrong. Please try again.");
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="mt-4 flex flex-col gap-2"
      aria-label="Subscribe to the daily edition"
    >
      <label htmlFor={emailId} className="sr-only">
        Email address
      </label>
      <input
        id={emailId}
        type="email"
        name="email"
        autoComplete="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        className="w-full border border-line bg-paper px-3 py-2 font-sans text-sm text-ink placeholder:text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      />
      <label className="flex items-start gap-2 font-sans text-xs leading-relaxed text-ink-muted">
        <input
          type="checkbox"
          name="consent"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          required
          className="mt-0.5 accent-ink"
        />
        <span>
          I agree to receive peptide-information emails and the newsletter from
          the Biosignal network.
        </span>
      </label>
      <input
        type="text"
        name="company"
        value={company}
        onChange={(e) => setCompany(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="pointer-events-none fixed -left-[9999px] h-px w-px opacity-0"
      />
      <button
        type="submit"
        disabled={status === "submitting"}
        className="border border-ink bg-ink px-3 py-2 font-sans text-xs uppercase tracking-[0.12em] text-paper transition-colors hover:bg-transparent hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "submitting" ? "Subscribing…" : "Subscribe"}
      </button>
      {message && (
        <p
          role="status"
          aria-live="polite"
          className={`text-sm ${status === "ok" ? "text-ink" : "text-ink-muted"}`}
        >
          {message}
        </p>
      )}
    </form>
  );
}
