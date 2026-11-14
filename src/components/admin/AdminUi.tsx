import Link from "next/link";
import { ENQUIRY_STATUS_LABELS } from "@/lib/format";
import type { EnquiryStatus, ResortStatus } from "@/types/database";

export function AdminPage({
  title,
  description,
  actions,
  back,
  children,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  back?: { href: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
      {back && (
        <Link href={back.href} className="text-sm text-forest-800 underline underline-offset-4 hover:text-olive-700">
          ← {back.label}
        </Link>
      )}
      <div className={`flex flex-wrap items-end justify-between gap-4 ${back ? "mt-4" : ""}`}>
        <div>
          <h1 className="text-4xl text-forest-900">{title}</h1>
          {description && <p className="mt-2 max-w-2xl text-sm text-charcoal-600">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
      </div>
      <div className="mt-8">{children}</div>
    </div>
  );
}

export function Panel({ title, children, className = "" }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`border border-beige-200 bg-ivory-50 p-5 sm:p-6 ${className}`}>
      {title && <h2 className="mb-5 font-sans text-sm font-medium uppercase tracking-[0.14em] text-charcoal-600">{title}</h2>}
      {children}
    </section>
  );
}

const badge = "inline-block whitespace-nowrap px-2 py-0.5 text-xs font-medium";

const RESORT_STATUS_STYLE: Record<ResortStatus, string> = {
  published: "bg-forest-100 text-forest-800",
  draft: "bg-beige-200 text-earth-700",
  archived: "bg-beige-100 text-charcoal-400",
};

export function ResortStatusBadge({ status }: { status: ResortStatus }) {
  return <span className={`${badge} ${RESORT_STATUS_STYLE[status]}`}>{status[0].toUpperCase() + status.slice(1)}</span>;
}

const ENQUIRY_STATUS_STYLE: Record<EnquiryStatus, string> = {
  new: "bg-earth-600 text-ivory",
  contacted: "bg-olive-100 text-olive-700",
  availability_confirmed: "bg-olive-100 text-olive-700",
  awaiting_payment: "bg-beige-200 text-earth-700",
  confirmed: "bg-forest-100 text-forest-800",
  cancelled: "bg-beige-100 text-charcoal-400",
  closed: "bg-beige-100 text-charcoal-400",
};

export function EnquiryStatusBadge({ status }: { status: EnquiryStatus }) {
  return <span className={`${badge} ${ENQUIRY_STATUS_STYLE[status]}`}>{ENQUIRY_STATUS_LABELS[status]}</span>;
}

export function EmptyRow({ children }: { children: React.ReactNode }) {
  return <p className="border border-dashed border-beige-300 px-5 py-10 text-center text-sm text-charcoal-600">{children}</p>;
}

export const tableClass = "w-full min-w-[40rem] border-collapse text-left text-sm";
export const thClass = "border-b border-beige-300 px-3 py-2.5 text-xs font-medium uppercase tracking-wider text-charcoal-600";
export const tdClass = "border-b border-beige-200 px-3 py-3 align-top";
