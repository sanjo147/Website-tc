import { LeafMark } from "./Icons";

/** Calm, centred message block: empty states, "not connected yet", errors. */
export function Notice({
  title,
  children,
  action,
}: {
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="border border-beige-200 bg-ivory-50 px-6 py-14 text-center">
      <LeafMark className="mx-auto h-8 w-8 text-olive-500" />
      <h3 className="mt-5 text-3xl text-forest-900">{title}</h3>
      {children && <div className="mx-auto mt-3 max-w-md text-sm text-charcoal-600">{children}</div>}
      {action && <div className="mt-7 flex justify-center">{action}</div>}
    </div>
  );
}

/** Shown in place of database content while Supabase is not configured. */
export function DatabaseNotice({ error }: { error?: string | null }) {
  return error ? (
    <Notice title="We could not load our stays just now">
      <p>Please refresh the page in a moment, or contact us and we will help you directly.</p>
    </Notice>
  ) : (
    <Notice title="Our collection is being prepared">
      <p>
        The resort catalogue is not connected yet. Once the database is configured, published resorts will
        appear here automatically.
      </p>
    </Notice>
  );
}
