// No container of its own — index.astro places it inside a LandingSection,
// which already sits in the site's usual max-width container.
export function CommunityBannerSection() {
  return (
    <section>
      <div className="rounded-xl border border-border">
        <img
          src="/community-banner.webp"
          alt="The Cubing Kerala community"
          width={1671}
          height={889}
          loading="lazy"
          decoding="async"
          className="h-auto w-full rounded-lg"
        />
      </div>
    </section>
  );
}
