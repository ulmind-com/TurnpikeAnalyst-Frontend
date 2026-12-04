import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileCheck2,
  Hash,
  Layers,
  Loader2,
  Printer,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  UserCheck,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { API_BASE_URL, getCertificateDownloadUrl } from "@turnpike/shared/constants/config";
import { useVerifyCertificate } from "@turnpike/shared/hooks/use-internship";

export const Route = createFileRoute("/_site/verify/$certificateNumber")({
  head: ({ params }) => ({
    meta: [
      { title: `Verify ${params.certificateNumber} — Turnpike Analyst` },
      {
        name: "description",
        content:
          "Official public credential verification for Turnpike Analyst internship certificates and offer letters.",
      },
    ],
  }),
  component: VerifyCertificate,
});

function formatDateLong(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatMonthYear(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });
}

function VerifyCertificate() {
  const { certificateNumber } = Route.useParams();
  const navigate = useNavigate();
  const verification = useVerifyCertificate(certificateNumber);
  const [lookupInput, setLookupInput] = useState("");
  const [copiedId, setCopiedId] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleQuickLookup = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = lookupInput.trim().toUpperCase();
    if (!cleaned) return;
    setLookupInput("");
    void navigate({
      to: "/verify/$certificateNumber",
      params: { certificateNumber: cleaned },
    });
  };

  const handleCopyId = async () => {
    const id = verification.data?.certificate_number || certificateNumber;
    try {
      await navigator.clipboard.writeText(id);
      setCopiedId(true);
      toast.success("Certificate ID copied");
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      toast.error("Could not copy certificate ID");
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      toast.success("Verification link copied");
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      toast.error("Could not copy verification link");
    }
  };

  const data = verification.data;
  const isOfferLetter = data?.credential_type === "OFFER_LETTER";
  const durationLabel =
    data?.duration_months && data.duration_months > 0
      ? `${data.duration_months} ${data.duration_months === 1 ? "Month" : "Months"}`
      : null;

  return (
    <div className="px-4 py-8 sm:px-8 sm:py-14 lg:py-20">
      <div className="mx-auto w-full max-w-4xl">
        {/* Top Utility Bar */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
          <Link
            to="/verify"
            className="inline-flex w-fit items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Verify another certificate
          </Link>

          <form onSubmit={handleQuickLookup} className="flex w-full items-center gap-2 sm:w-auto">
            <div className="relative flex-1 sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value.toUpperCase())}
                placeholder="Check another ID..."
                aria-label="Check another certificate number"
                className="h-9 w-full rounded-xl border border-border bg-card pl-8 pr-3 font-mono text-xs uppercase text-foreground placeholder:font-sans placeholder:normal-case placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="h-9 shrink-0 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-accent"
            >
              Check
            </button>
          </form>
        </div>

        {/* Loading State */}
        {verification.isLoading ? (
          <div className="mt-8 rounded-3xl border border-border bg-card p-8 shadow-sm sm:p-12">
            <div className="flex flex-col items-center justify-center text-center">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Loader2 className="size-7 animate-spin" />
              </div>
              <h1 className="font-display mt-5 text-xl font-bold text-foreground sm:text-2xl">
                Verifying Credential…
              </h1>
              <p className="mt-2 font-mono text-sm text-muted-foreground">{certificateNumber}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Checking Turnpike Analyst&apos;s official certification register.
              </p>
            </div>
          </div>
        ) : verification.isError ? (
          /* Not Found State */
          <div className="mt-8 overflow-hidden rounded-3xl border border-destructive/30 bg-card shadow-float">
            <div className="border-b border-destructive/20 bg-destructive/10 px-6 py-6 sm:px-10 sm:py-8">
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-destructive/15 text-destructive">
                  <ShieldX className="size-8" aria-hidden />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-destructive">
                    Record Not Found
                  </span>
                  <h1 className="font-display mt-2 text-2xl font-bold text-foreground sm:text-3xl">
                    Certificate Could Not Be Verified
                  </h1>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-10">
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                No credential matching{" "}
                <code className="rounded-md bg-muted px-2 py-0.5 font-mono text-sm font-semibold text-foreground">
                  {certificateNumber}
                </code>{" "}
                exists in Turnpike Analyst&apos;s official register. Please ensure the full ID
                (including the <span className="font-mono font-semibold">TA-</span> prefix) was
                entered accurately or re-scan the QR code on the document.
              </p>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/verify"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  <Search className="size-4" />
                  Try Another Certificate ID
                </Link>
              </div>
            </div>
          </div>
        ) : data ? (
          /* Found State (Verified OR Revoked) */
          <div
            className={`mt-6 overflow-hidden rounded-3xl border bg-card shadow-float sm:mt-8 ${
              data.valid ? "border-emerald-500/35" : "border-destructive/40"
            }`}
          >
            {/* Status Hero Header */}
            <div
              className={`relative border-b px-5 py-7 sm:px-10 sm:py-9 ${
                data.valid
                  ? "border-emerald-500/20 bg-gradient-to-br from-emerald-500/12 via-teal-500/8 to-transparent"
                  : "border-destructive/20 bg-gradient-to-br from-destructive/12 via-destructive/5 to-transparent"
              }`}
            >
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4 sm:items-center sm:gap-5">
                  <div
                    className={`flex size-14 shrink-0 items-center justify-center rounded-2xl shadow-sm sm:size-16 ${
                      data.valid
                        ? "bg-emerald-500 text-white ring-4 ring-emerald-500/20"
                        : "bg-destructive text-white ring-4 ring-destructive/20"
                    }`}
                  >
                    {data.valid ? (
                      <BadgeCheck className="size-8 sm:size-9" aria-hidden />
                    ) : (
                      <ShieldAlert className="size-8 sm:size-9" aria-hidden />
                    )}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                          data.valid
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            : "bg-destructive/15 text-destructive"
                        }`}
                      >
                        {data.valid ? (
                          <>
                            <CheckCircle2 className="size-3.5" />
                            {isOfferLetter ? "Verified Offer Letter" : "Verified & Authentic"}
                          </>
                        ) : (
                          <>
                            <ShieldX className="size-3.5" />
                            Revoked Credential
                          </>
                        )}
                      </span>
                      <span className="inline-flex items-center rounded-full border border-border/80 bg-background/80 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-muted-foreground">
                        {data.certificate_number}
                      </span>
                    </div>

                    <h1 className="font-display mt-2.5 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                      {data.valid
                        ? isOfferLetter
                          ? "Internship Offer Letter Verified"
                          : "Certificate Verified"
                        : "This Certificate Has Been Revoked"}
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                      {data.valid
                        ? isOfferLetter
                          ? "Officially issued upon enrollment and active in the Turnpike Analyst internship register."
                          : "Officially issued and active in the Turnpike Analyst public credential register."
                        : "This credential was withdrawn after issuance and is no longer valid."}
                    </p>
                  </div>
                </div>

                {/* Official Turnpike Logo on Desktop */}
                <div className="hidden shrink-0 sm:block">
                  <img
                    src="/turnpike-logo.png"
                    alt="Turnpike Analyst"
                    className="h-10 w-auto object-contain opacity-90 dark:hidden"
                  />
                  <img
                    src="/turnpike-logo-dark.png"
                    alt="Turnpike Analyst"
                    className="hidden h-10 w-auto object-contain opacity-95 dark:block"
                  />
                </div>
              </div>
            </div>

            {/* Body Content */}
            <div className="space-y-7 p-5 sm:p-10">
              {data.revoked ? (
                <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive sm:p-5">
                  <strong>Verification Warning:</strong> This certificate has been officially
                  revoked by Turnpike Analyst and should not be accepted as proof of internship
                  completion.
                </div>
              ) : null}

              {/* Highlighted Recipient & Program Block */}
              <div className="grid gap-4 rounded-2xl border border-border/80 bg-muted/30 p-5 sm:grid-cols-2 sm:p-6">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <UserCheck className="size-3.5 text-primary" />
                    Verified Student / Recipient
                  </div>
                  <p className="font-display mt-1.5 text-xl font-bold text-foreground sm:text-2xl">
                    {data.recipient_name}
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <FileCheck2 className="size-3.5 text-primary" />
                    Project / Internship Role
                  </div>
                  <p className="font-display mt-1.5 text-lg font-semibold text-foreground sm:text-xl">
                    {data.track_title}
                  </p>
                </div>
              </div>

              {/* Credential Details Grid */}
              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-2xl border border-border/70 bg-background/60 p-4">
                  <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <Hash className="size-3.5" />
                    Certificate ID
                  </dt>
                  <dd className="mt-1.5 flex items-center justify-between gap-2">
                    <span className="truncate font-mono text-sm font-semibold text-foreground">
                      {data.certificate_number}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopyId()}
                      title="Copy Certificate ID"
                      className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground print:hidden"
                    >
                      {copiedId ? (
                        <Check className="size-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                    </button>
                  </dd>
                </div>

                <div className="rounded-2xl border border-border/70 bg-background/60 p-4">
                  <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <Calendar className="size-3.5" />
                    Issued Date
                  </dt>
                  <dd className="mt-1.5 text-sm font-semibold text-foreground">
                    {formatDateLong(data.issued_at)}
                  </dd>
                </div>

                <div className="rounded-2xl border border-border/70 bg-background/60 p-4">
                  <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <Building2 className="size-3.5" />
                    Issuing Organization
                  </dt>
                  <dd className="mt-1.5 text-sm font-semibold text-foreground">{data.issuer}</dd>
                </div>

                {data.consignment_no ? (
                  <div className="rounded-2xl border border-border/70 bg-background/60 p-4">
                    <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                      <ShieldCheck className="size-3.5" />
                      Consignment No.
                    </dt>
                    <dd className="mt-1.5 font-mono text-sm font-semibold text-foreground">
                      {data.consignment_no}
                    </dd>
                  </div>
                ) : null}

                {durationLabel ? (
                  <div className="rounded-2xl border border-border/70 bg-background/60 p-4">
                    <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                      <Clock className="size-3.5" />
                      Program Duration
                    </dt>
                    <dd className="mt-1.5 text-sm font-semibold text-foreground">
                      {durationLabel} Internship
                    </dd>
                  </div>
                ) : null}

                {data.started_at ? (
                  <div className="rounded-2xl border border-border/70 bg-background/60 p-4">
                    <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                      <Calendar className="size-3.5" />
                      {data.ended_at ? "Internship Period" : "Commenced"}
                    </dt>
                    <dd className="mt-1.5 text-sm font-semibold text-foreground">
                      {data.ended_at
                        ? `${formatDateLong(data.started_at)} – ${formatDateLong(data.ended_at)}`
                        : formatMonthYear(data.started_at)}
                    </dd>
                  </div>
                ) : null}
              </dl>

              {/* Verified Technologies Stack */}
              {data.technologies && data.technologies.length > 0 ? (
                <div className="rounded-2xl border border-border/70 bg-background/40 p-4 sm:p-5">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <Layers className="size-3.5 text-primary" />
                    Technologies &amp; Skills Demonstrated
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {data.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Action Buttons (Mobile Full-Width Stack / Desktop Row) */}
              {data.valid ? (
                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap print:hidden">
                  {data.pdf_url ? (
                    <a
                      href={getCertificateDownloadUrl(data.pdf_url, data.certificate_number)}
                      download={`${isOfferLetter ? "Turnpike-Offer-Letter" : "Turnpike-Certificate"}-${data.certificate_number}.pdf`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
                    >
                      <Download className="size-4" />
                      {isOfferLetter
                        ? "Download Official Offer Letter PDF"
                        : "Download Official Certificate PDF"}
                    </a>
                  ) : null}

                  {!isOfferLetter && data.offer_letter_url ? (
                    <a
                      href={
                        data.offer_letter_url.startsWith("http")
                          ? data.offer_letter_url
                          : `${API_BASE_URL}${data.offer_letter_url}`
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
                    >
                      <FileCheck2 className="size-4" />
                      View Offer Letter PDF
                    </a>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => void handleCopyLink()}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
                  >
                    {copiedLink ? (
                      <Check className="size-4 text-emerald-500" />
                    ) : (
                      <Copy className="size-4" />
                    )}
                    {copiedLink ? "Link Copied" : "Copy Verification Link"}
                  </button>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
                  >
                    <Printer className="size-4" />
                    Print Verification Record
                  </button>
                </div>
              ) : null}

              {/* Statutory Registrations & Full Company Details */}
              <div className="border-t border-border/70 pt-6">
                <p className="text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Registered &amp; Accredited Issuing Entity — Full Company Details
                </p>

                <div className="mt-4 grid grid-cols-1 gap-4 rounded-2xl border border-border/60 bg-white/95 p-4 text-slate-800 sm:grid-cols-3">
                  <div className="flex items-center gap-3 sm:justify-center">
                    <img
                      src="/branding/msme_logo.png"
                      alt="MSME Registered"
                      className="h-11 w-auto shrink-0 object-contain"
                    />
                    <div className="text-left text-xs leading-tight">
                      <p className="font-bold text-slate-900">MSME Govt. of India</p>
                      <p className="text-[11px] text-slate-600">Registered Enterprise</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 sm:justify-center">
                    <img
                      src="/branding/mca_gov_logo.png"
                      alt="Ministry of Corporate Affairs"
                      className="h-11 w-auto shrink-0 object-contain"
                    />
                    <div className="text-left text-xs leading-tight">
                      <p className="font-bold text-slate-900">Ministry of Corporate Affairs</p>
                      <p className="font-mono text-[11px] text-slate-600">LLP ID: ABZ-6948</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 sm:justify-center">
                    <img
                      src="/branding/wb_trade_logo.png"
                      alt="West Bengal Trade Registration"
                      className="h-11 w-auto shrink-0 object-contain"
                    />
                    <div className="text-left text-xs leading-tight">
                      <p className="font-bold text-slate-900">Govt. of West Bengal</p>
                      <p className="font-mono text-[11px] text-slate-600">Trade Reg. No: 1318</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 rounded-2xl border border-border/70 bg-muted/20 p-4 text-xs sm:grid-cols-3">
                  <div>
                    <p className="font-semibold uppercase tracking-wider text-[10px] text-muted-foreground">
                      Global Headquarter (USA)
                    </p>
                    <p className="mt-1 font-semibold text-foreground">Turnpike Analyst LLC</p>
                    <p className="mt-0.5 leading-relaxed text-muted-foreground">
                      Hamilton Business Center – Suite 328, 1101 Hamilton St, Allentown,
                      Pennsylvania 18101, USA
                    </p>
                  </div>

                  <div>
                    <p className="font-semibold uppercase tracking-wider text-[10px] text-muted-foreground">
                      India Division Office
                    </p>
                    <p className="mt-1 font-semibold text-foreground">Turnpike Analyst LLP</p>
                    <p className="mt-0.5 leading-relaxed text-muted-foreground">
                      Kolkata, West Bengal 700091, India &middot; MCA LLP ID:{" "}
                      <span className="font-mono font-semibold text-foreground">ABZ-6948</span>{" "}
                      &middot; Trade Reg:{" "}
                      <span className="font-mono font-semibold text-foreground">1318</span>
                    </p>
                  </div>

                  <div>
                    <p className="font-semibold uppercase tracking-wider text-[10px] text-muted-foreground">
                      Official Verification Desk
                    </p>
                    <p className="mt-1 text-foreground">
                      <a
                        href="mailto:hr@turnpikeanalyst.com"
                        className="font-semibold text-primary hover:underline"
                      >
                        hr@turnpikeanalyst.com
                      </a>
                    </p>
                    <p className="mt-0.5 text-muted-foreground">
                      <a
                        href="https://www.turnpikeanalyst.com"
                        target="_blank"
                        rel="noreferrer"
                        className="hover:underline"
                      >
                        www.turnpikeanalyst.com
                      </a>{" "}
                      &middot; VP Sales &amp; Marketing: Rajib Hossain &middot; Client Partner:
                      Mohammed Ekbaluddin
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
