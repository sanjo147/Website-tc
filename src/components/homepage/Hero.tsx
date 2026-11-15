import { siteConfig } from "@/lib/config";
import { ButtonLink } from "@/components/shared/Button";
import { HERO_CLIP_SECONDS, heroVideos } from "@/content/hero-videos";
import { HeroBackdrop } from "./HeroBackdrop";

export function Hero() {
  return (
    <section className="relative flex min-h-svh items-end text-ivory sm:items-center">
      <HeroBackdrop
        videos={siteConfig.heroVideoUrl ? [siteConfig.heroVideoUrl] : heroVideos}
        posterUrl={siteConfig.heroPosterUrl}
        clipSeconds={HERO_CLIP_SECONDS}
      />
      <div className="relative mx-auto w-full max-w-7xl px-5 pb-20 pt-32 sm:px-8 sm:pb-24">
        <div className="max-w-3xl">
          <p className="eyebrow animate-rise text-ivory/85">VAYORA · Wayanad, Kerala</p>
          <h1 className="mt-6 animate-rise text-5xl leading-[1.04] [animation-delay:120ms] sm:text-7xl lg:text-[5.25rem]">
            Find Your Escape in the Heart of Wayanad.
          </h1>
          <p className="mt-7 max-w-xl animate-rise text-base text-ivory/90 [animation-delay:240ms] sm:text-lg">
            Discover extraordinary stays, peaceful landscapes and memorable experiences in Kerala&rsquo;s most
            beautiful hill destination.
          </p>
          <div className="mt-10 flex animate-rise flex-col gap-3 [animation-delay:360ms] sm:flex-row">
            <ButtonLink href="/resorts" variant="light">Explore Resorts</ButtonLink>
            <ButtonLink href="/experiences" variant="ghost-light">Discover Experiences</ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
