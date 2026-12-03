import { NAVBAR_CONTAINER_CLASS } from "@/components/layout/navbar/layout";
import { WHATSAPP_GROUP_URL } from "@/config/social";
import { DESCRIPTION_TEXT, PAGE_TITLE } from "@/lib/typography";
import { Button } from "../ui/button";

export type HeroNext = { id: string; name: string } | null;


// linear.app-style hero: a large, left-aligned headline on the container
// edge, then one row with the description on the left and a single
// "what's new" link on the right — here the next competition (live data),
// falling back to the WhatsApp group when nothing is announced.
export default function HeroSection({ next }: { next: HeroNext }) {
  return (
    <section className={`${NAVBAR_CONTAINER_CLASS} pt-16 sm:pt-20`}>
      <h1
        className={`${PAGE_TITLE} lg:whitespace-nowrap`}
      >
        The Rubik&apos;s Cube <span className="text-primary">community</span> in Kerala
      </h1>
      <div
        className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"
      >
        <p className={`max-w-xl ${DESCRIPTION_TEXT}`}>
          Home to cubers from all the districts in Kerala. <br/> Competitions, rankings, and everything
          happening in the community.
        </p>
      </div>
    </section>
  );
}
