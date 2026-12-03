import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { mediaImageUrl } from "@/config/media";
import { DESCRIPTION_TEXT, SUBSECTION_TITLE } from "@/lib/typography";

const COMPETITION_DETAILS = [
  { label: "Competition", value: "Sanskara Cube Open 2025" },
  { label: "Date", value: "June 28–29, 2025" },
  { label: "Location", value: "Sanskara School, Kochi, Kerala, India" },
];

export function AchievementBanner() {
  return (
    // Media on top, description below — sits beside HighlightVideoSection on
    // large screens (see index.astro), with the photo at the same height as
    // the video.
    // Fixed-width block (same as HighlightVideoSection), centered in its
    // column; the photo fills its width and the text lines up under it.
    <section className="mx-auto flex w-full max-w-[24.7rem] flex-col gap-6">
      <div>
        <img
          // Displayed ~350–400px wide — 800px covers 2x screens.
          src={mediaImageUrl("images/achievements/hari-nr.jpg", 800)}
          alt="Hari Anjana Deepak celebrating the 3x3x3 Indian National Record"
          width={1110}
          height={1440}
          loading="lazy"
          decoding="async"
          className="aspect-[37/48] h-auto w-full rounded-2xl object-cover"
        />
      </div>

      <div className="flex w-full flex-col gap-4 text-left">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium uppercase tracking-wide text-primary">
            Former National Record · 2025
          </p>
          <h2 className={SUBSECTION_TITLE}>4.77 second solve in 3x3</h2>
          <p className={DESCRIPTION_TEXT}>
            <a
              href="/members/2022DEEP01"
              className="font-medium text-foreground hover:text-primary"
            >
              Hari A. Deepak
            </a>{" "}
            set the Indian National Record of 4.77 seconds at the Sanskara Cube Open
            2025, in the 3x3x3 Cube First Round on Saturday, June 28.
          </p>
        </div>

        <dl className="flex flex-col gap-1.5 text-sm">
          {COMPETITION_DETAILS.map((detail) => (
            <div key={detail.label}>
              <dt className="inline font-medium text-foreground">{detail.label}: </dt>
              <dd className="inline text-muted-foreground">{detail.value}</dd>
            </div>
          ))}
        </dl>

        <Button variant="link" className="h-auto w-fit px-0" asChild>
          <a
            href="https://www.worldcubeassociation.org/persons/2022DEEP01"
            target="_blank"
            rel="noopener noreferrer"
          >
            2022DEEP01
            <ArrowUpRight />
          </a>
        </Button>
      </div>
    </section>
  );
}
