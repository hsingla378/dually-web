import { supportUrl } from "@/lib/site";
import { ButtonLink } from "./ui";

/** A quiet note near the end of the page. Deliberately smaller than the product sections. */
export function Support() {
  return (
    <section id="support" aria-labelledby="support-title" className="border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="reveal grid gap-6 lg:grid-cols-[12rem_1fr] lg:gap-12">
          <p className="eyebrow flex items-center gap-3 self-start lg:pt-1.5">
            <span className="text-mint">11</span>
            <span>Support</span>
          </p>
          <div className="flex flex-col gap-7 md:flex-row md:items-end md:justify-between md:gap-12">
            <div className="max-w-2xl">
              <h2 id="support-title" className="text-2xl font-semibold tracking-tight">
                Made independently.
              </h2>
              <p className="mt-3 leading-relaxed text-muted text-pretty">
                Dually is developed independently, in the open. If it’s become part of your day and you’d like to support
                its development, you can buy me a coffee. It’s completely optional: contributing doesn’t unlock anything,
                and Dually never asks.
              </p>
            </div>
            <ButtonLink href={supportUrl} icon="coffee" variant="secondary" className="shrink-0 self-start md:self-auto">
              Buy me a coffee
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
