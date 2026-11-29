import { promises } from "@/content/site";
import { CheckIcon } from "./Icons";
import { Container } from "./Container";

/** The three booking promises, as a quiet band under a page header. */
export function Promises({ tone = "light" }: { tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <section aria-label="How booking with VAYORA works" className={dark ? "bg-forest-950 text-ivory" : "border-b border-beige-200 bg-ivory-50"}>
      <Container wide>
        <ul className="grid divide-y sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {promises.map((p) => (
            <li
              key={p.title}
              className={`flex gap-3 py-5 sm:px-6 sm:first:pl-0 sm:last:pr-0 ${dark ? "border-ivory/10" : "border-beige-200"}`}
            >
              <CheckIcon className={`mt-1 h-4 w-4 shrink-0 ${dark ? "text-olive-300" : "text-olive-600"}`} />
              <div>
                <p className={`text-sm font-medium ${dark ? "text-ivory" : "text-forest-900"}`}>{p.title}</p>
                <p className={`mt-0.5 text-sm ${dark ? "text-ivory/65" : "text-charcoal-600"}`}>{p.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
