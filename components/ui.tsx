import Image, { type StaticImageData } from "next/image";
import type { ComponentProps, ReactNode } from "react";
import { ArrowRight, ArrowUpRight, Coffee, Download } from "lucide-react";

/** A page section with the numbered, console-like label column used throughout the page. */
export function Section({
  id,
  channel,
  label,
  title,
  intro,
  children,
  className = "",
}: {
  id?: string;
  channel?: string;
  label: string;
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section id={id} aria-labelledby={headingId} className={`border-t border-line ${className}`}>
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
        <div className="reveal grid gap-6 lg:grid-cols-[12rem_1fr] lg:gap-12">
          <p className="eyebrow flex items-center gap-3 self-start lg:pt-4">
            {channel && <span className="text-mint">{channel}</span>}
            <span>{label}</span>
          </p>
          <div className="max-w-3xl">
            <h2 id={headingId} className="text-[clamp(2rem,4.4vw,3.4rem)] leading-[1.04] font-semibold tracking-[-0.035em] text-balance">
              {title}
            </h2>
            {intro && <div className="mt-5 max-w-2xl text-lg leading-relaxed text-muted text-pretty">{intro}</div>}
          </div>
        </div>
        {children && <div className="mt-12 lg:mt-16">{children}</div>}
      </div>
    </section>
  );
}

type LinkProps = ComponentProps<"a"> & { variant?: "primary" | "secondary" | "quiet"; icon?: "download" | "arrow" | "external" | "github" | "coffee" };

/** A link styled as a button. Every call-to-action on the page is a real link. */
export function ButtonLink({ variant = "primary", icon, children, className = "", ...props }: LinkProps) {
  const styles = {
    primary: "bg-mint text-mint-ink hover:bg-[#a9f6e3]",
    secondary: "bg-white/[0.08] text-fg ring-1 ring-inset ring-white/[0.12] hover:bg-white/[0.13]",
    quiet: "text-fg hover:text-mint",
  }[variant];
  const Icon = { download: Download, arrow: ArrowRight, external: ArrowUpRight, github: GitHubMark, coffee: Coffee }[icon ?? "arrow"];
  return (
    <a
      {...props}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full text-[15px] font-medium transition-colors ${
        variant === "quiet" ? "" : "px-5"
      } ${styles} ${className}`}
    >
      {icon === "download" || icon === "github" || icon === "coffee" ? <Icon size={17} aria-hidden="true" /> : null}
      {children}
      {icon === "arrow" || icon === "external" ? <Icon size={16} aria-hidden="true" /> : null}
    </a>
  );
}

/** GitHub's mark (lucide no longer ships brand icons). Used only to link to GitHub. */
export function GitHubMark({ size = 16, ...props }: { size?: number } & ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} fill="currentColor" {...props}>
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

/** A real screenshot of the app in a window-like frame. */
export function Screenshot({ src, alt, caption, priority, sizes, className = "" }: { src: StaticImageData; alt: string; caption?: string; priority?: boolean; sizes: string; className?: string }) {
  return (
    <figure className={className}>
      <div className="overflow-hidden rounded-xl border border-white/[0.12] bg-panel shadow-[0_24px_60px_-24px_rgb(0_0_0/0.9)]">
        <Image src={src} alt={alt} sizes={sizes} priority={priority} className="h-auto w-full" placeholder="blur" />
      </div>
      {caption && <figcaption className="mt-3 font-mono text-[12px] text-muted">{caption}</figcaption>}
    </figure>
  );
}

/** A keyboard key, for shortcuts. */
export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex min-w-7 items-center justify-center rounded-md border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[13px] text-fg shadow-[inset_0_-1px_0_rgb(255_255_255/0.06)]">
      {children}
    </kbd>
  );
}
