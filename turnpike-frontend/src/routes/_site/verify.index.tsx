import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Award, BadgeCheck, QrCode, Search, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";

export const Route = createFileRoute("/_site/verify/")({
  head: () => ({
    meta: [
      { title: "Verify Certificate — Turnpike Analyst" },
      {
        name: "description",
        content:
          "Verify the authenticity of any Turnpike Analyst internship certificate or offer letter against our live public register.",
      },
    ],
  }),
  component: VerifyPortal,
});

const GUARANTEES = [
  {
    icon: ShieldCheck,
    title: "Live Register Lookup",
    body: "Every credential is checked directly against Turnpike Analyst's active certification database in real time.",
  },
  {
    icon: QrCode,
    title: "QR Code Verification",
    body: "Scan the QR code printed beneath our logo on any official offer letter or certificate to verify instantly on mobile.",
  },
  {
    icon: Award,
    title: "Dual-Registered Issuer",
    body: "Backed by Turnpike Analyst LLC (USA) and Turnpike Analyst LLP (India · MCA ABZ-6948 · MSME & WB Trade Reg.).",
  },
];

function VerifyPortal() {
  const navigate = useNavigate();
  const [certInput, setCertInput] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = certInput.trim().toUpperCase();
    if (!cleaned) {
      setError("Please enter a certificate number (for example: TA-2026-W89VAR8ZP2).");
      return;
    }
    setError("");
    void navigate({
      to: "/verify/$certificateNumber",
      params: { certificateNumber: cleaned },
    });
  };

  return (
    <div className="px-4 py-12 sm:px-8 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-4xl">
        {/* Top Hero */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-emerald-600 dark:text-emerald-400">
            <BadgeCheck className="size-4" aria-hidden />
            Official Credential Registry
          </div>

          <h1 className="font-display mt-5 text-balance text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Verify a Turnpike Analyst Certificate
          </h1>

          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            For colleges, universities, and employers: enter the certificate number below or scan the
            official QR code on the document to confirm authenticity.
          </p>
        </div>

        {/* Lookup Card */}
        <div className="mx-auto mt-10 max-w-2xl rounded-3xl border border-border/80 bg-card/90 p-5 shadow-float backdrop-blur-sm sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <label
              htmlFor="certificate-number-input"
              className="block text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground"
            >
              Certificate / Credential Number
            </label>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden
                />
                <input
                  id="certificate-number-input"
                  type="text"
                  value={certInput}
                  onChange={(e) => {
                    setCertInput(e.target.value.toUpperCase());
                    if (error) setError("");
                  }}
                  placeholder="TA-2026-W89VAR8ZP2"
                  autoComplete="off"
                  spellCheck={false}
                  className="h-12 w-full rounded-2xl border border-border bg-background pl-11 pr-4 font-mono text-sm font-semibold uppercase tracking-wider text-foreground placeholder:font-sans placeholder:font-normal placeholder:normal-case placeholder:tracking-normal placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <button
                type="submit"
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-2xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-[0.99]"
              >
                Verify Certificate
                <ArrowRight className="size-4" />
              </button>
            </div>

            {error ? (
              <p className="text-xs font-medium text-destructive">{error}</p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Tip: Certificate IDs start with <code className="font-mono font-semibold text-foreground">TA-</code> followed by the year and unique verification code.
              </p>
            )}
          </form>
        </div>

        {/* Trust / Feature Pillars */}
        <div className="mt-10 grid gap-4 sm:mt-14 sm:grid-cols-3 sm:gap-6">
          {GUARANTEES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-border/70 bg-card/70 p-5 sm:p-6"
              >
                <div className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" aria-hidden />
                </div>
                <h2 className="font-display mt-4 text-base font-semibold text-foreground">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {item.body}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
