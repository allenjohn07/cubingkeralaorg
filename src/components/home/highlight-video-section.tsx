import { useEffect, useRef } from "react";
import { mediaUrl } from "@/config/media";
import { DESCRIPTION_TEXT, SUBSECTION_TITLE } from "@/lib/typography";
import { StickerIcon } from "@/components/ui/sticker-icon";

const EVENT_DETAILS = [
  { label: "Organizers", value: "Akshay Siva, Cubing Kerala, and Smijo P. Abraham" },
  { label: "WCA Delegate", value: "Muhammed Shehzad Khan" },
  { label: "Competitor limit", value: "66 competitors participated out of a 100-person limit" },
];

/**
 * Plays while the frame is on screen, pauses once it scrolls out — browsers
 * only allow unprompted autoplay when muted, so this starts muted; users can
 * unmute via the native controls, we just don't fight their choice afterwards.
 */
export function HighlightVideoSection() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {
            // Autoplay can still be blocked (e.g. low-power mode) — fine,
            // the native controls let the viewer start it manually.
          });
        } else {
          video.pause();
        }
      },
      { threshold: 0.5 },
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    // No container of its own — index.astro places it in a two-column row
    // with AchievementBanner (side by side on large screens): media on top,
    // description below. Media height matches AchievementBanner's photo.
    <section>
      {/* Fixed-width block (same as AchievementBanner), centered in its
          column; the video fills its width and the left-aligned text lines
          up under it. */}
      <div className="mx-auto flex w-full max-w-[24.7rem] flex-col gap-6">
        {/* The source clip is portrait (720x1280). It's shown in the same
            ~3:4 frame as AchievementBanner's photo (1110x1440) so the two
            match side by side, with object-cover filling the frame — a little
            of the clip's top and bottom is cropped, but there's no
            letterboxing around the native controls. */}
        <video
          ref={videoRef}
          src={mediaUrl("videos/hilite_comp.mp4")}
          muted
          loop
          playsInline
          controls
          preload="metadata"
          className="aspect-[37/48] w-full rounded-2xl bg-black object-cover"
        />

        <div className="flex w-full flex-col gap-4 text-left">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2.5">
              <StickerIcon name="pin" className="size-6" />
              <h2 className={SUBSECTION_TITLE}>HiLITE Cube Open 2026</h2>
            </div>
            <p className={DESCRIPTION_TEXT}>
              A speedcubing competition held September 12–13, 2026 at the HiLITE Mall Atrium in Thrissur, Kerala.
            </p>
          </div>

          <dl className="flex flex-col gap-1.5 text-sm">
            {EVENT_DETAILS.map((detail) => (
              <div key={detail.label}>
                <dt className="inline font-medium text-muted-foreground">{detail.label}: </dt>
                <dd className="inline text-muted-foreground">{detail.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
