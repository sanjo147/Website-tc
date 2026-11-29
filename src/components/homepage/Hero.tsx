import Link from "next/link";
import { siteConfig } from "@/lib/config";
import { formatINR } from "@/lib/format";
import { accommodationTypes, honeymoonPackages } from "@/content/site";
import { HERO_CLIP_SECONDS, heroVideos } from "@/content/hero-videos";
import { HeroBackdrop } from "./HeroBackdrop";
import { HeroStage } from "./HeroStage";

export function Hero() {
  const fromPrice = formatINR(Math.min(...honeymoonPackages.map((p) => p.priceFrom)));
  return (
    <HeroStage className="relative flex min-h-svh flex-col justify-end overflow-hidden bg-forest-950 text-ivory">
      <div data-hero-media className="hero-pre absolute inset-0 origin-center overflow-hidden">
        <HeroBackdrop
          videos={siteConfig.heroVideoUrl ? [siteConfig.heroVideoUrl] : heroVideos}
          posterUrl={siteConfig.heroPosterUrl}
          clipSeconds={HERO_CLIP_SECONDS}
        />
      </div>

      <div data-hero-copy className="relative mx-auto w-full max-w-7xl px-5 pb-10 pt-36 sm:px-8">
        <p data-hero-fade className="hero-pre kicker text-olive-100/90">Wayanad tour packages and resort stays</p>
        <h1
          data-hero-title
          className="hero-pre mt-4 max-w-[14ch] font-display text-[clamp(3.25rem,10.5vw,10.5rem)] font-normal leading-[0.9] tracking-[-0.02em]"
        >
          Where the hills keep their mist.
        </h1>

        <div data-hero-fade className="hero-pre mt-10 grid gap-8 border-t border-ivory/25 pt-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="max-w-md">
            <p className="text-base text-ivory/85 sm:text-lg">
              Honeymoons, family breaks and group trips with hand-picked cottages, treehouses and villas, planned
              and confirmed by our Wayanad team.
            </p>
            <Link href="/packages" className="link-underline mt-5 inline-block pb-1 text-sm font-medium text-ivory">
              See tour packages from {fromPrice} for two
            </Link>
          </div>

          <form action="/resorts" className="flex w-full flex-col gap-2 bg-ivory p-2 text-charcoal sm:flex-row lg:w-auto">
            <label className="relative flex flex-1 flex-col px-3 py-1.5 sm:min-w-64">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute bottom-3.5 right-3 h-4 w-4 text-forest-900" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M6 9l6 6 6-6" />
              </svg>
              <span className="text-xs text-charcoal-600">I&rsquo;d like to stay in</span>
              <select
                name="category"
                defaultValue=""
                className="mt-0.5 cursor-pointer appearance-none bg-transparent pr-6 font-display text-xl text-forest-900 outline-none"
              >
                <option value="">Any kind of place</option>
                {accommodationTypes.map((t) => (
                  <option key={t.category} value={t.category}>{t.title}</option>
                ))}
              </select>
            </label>
            <button
              type="submit"
              className="min-h-14 bg-forest-900 px-7 text-sm font-medium tracking-wide text-ivory transition-colors hover:bg-forest-700"
            >
              Find a stay
            </button>
          </form>
        </div>
      </div>
    </HeroStage>
  );
}
