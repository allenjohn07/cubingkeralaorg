import type { ReactNode } from "react";
import { NAVBAR_CONTAINER_CLASS } from "@/components/layout/navbar/layout";
import { SECTION_TITLE } from "@/lib/typography";

// Section scaffolding for the linear.app-style landing page. Plain markup —
// render straight from index.astro, no hydration.

/** A landing section: a small muted label, a large heading, then the
 *  section's content. */
export function LandingSection({
  label,
  title,
  children,
}: {
  label: string;
  title: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={NAVBAR_CONTAINER_CLASS}>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <h2 className={`mt-8 max-w-2xl ${SECTION_TITLE}`}>{title}</h2>
      </div>
      <div className="mt-12 sm:mt-16">{children}</div>
    </section>
  );
}
