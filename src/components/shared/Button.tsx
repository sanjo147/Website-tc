import Link from "next/link";

type Variant = "primary" | "outline" | "light" | "ghost-light" | "danger";
type Size = "md" | "sm";

const base =
  "inline-flex items-center justify-center gap-2 rounded-[2px] font-medium tracking-wide transition-colors " +
  "disabled:cursor-not-allowed disabled:opacity-60";

const variants: Record<Variant, string> = {
  primary: "bg-forest-800 text-ivory hover:bg-forest-700",
  outline: "border border-forest-800 text-forest-900 hover:bg-forest-800 hover:text-ivory",
  light: "bg-ivory text-forest-900 hover:bg-beige-100",
  "ghost-light": "border border-ivory/70 text-ivory hover:bg-ivory hover:text-forest-900",
  danger: "border border-danger/50 text-danger hover:bg-danger hover:text-ivory",
};

const sizes: Record<Size, string> = {
  md: "min-h-12 px-6 text-sm",
  sm: "min-h-9 px-3.5 text-[0.8125rem]",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`;
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
  size = "md",
  className = "",
  external = false,
}: {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  external?: boolean;
}) {
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={buttonClass(variant, size, className)}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={buttonClass(variant, size, className)}>
      {children}
    </Link>
  );
}
