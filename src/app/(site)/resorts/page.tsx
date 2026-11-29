import type { Metadata } from "next";
import { ResortCard } from "@/components/resorts/ResortCard";
import { ResortFilters } from "@/components/resorts/ResortFilters";
import { PRICE_BANDS } from "@/lib/price-bands";
import { ButtonLink } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { DatabaseNotice, Notice } from "@/components/shared/Notice";
import { PageHeader } from "@/components/shared/PageHeader";
import { Promises } from "@/components/shared/Promises";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { honeymoonPackages } from "@/content/site";
import { formatINR } from "@/lib/format";
import { ROOM_CATEGORIES } from "@/lib/validations/room";
import { applyResortFilters, listFilterAmenities, listPublishedResorts } from "@/services/resort-service";
import type { RoomCategory } from "@/types/database";
import type { ResortFilters as Filters, ResortSort } from "@/types/resort";

export const metadata: Metadata = {
  title: "Resorts in Wayanad",
  description: "Browse resorts, cottages, cabins, villas and more across Wayanad, Kerala.",
};

type SearchParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const SORTS: ResortSort[] = ["recommended", "price_asc", "price_desc", "newest"];

function parseFilters(params: SearchParams, knownAmenities: string[]) {
  const priceBand = PRICE_BANDS.some((b) => b.value === first(params.price)) ? first(params.price) : "";
  const [min, max] = priceBand ? priceBand.split("-") : ["", ""];
  const category = first(params.category);
  const ac = first(params.ac);
  const sort = first(params.sort) as ResortSort;
  const amenityParam = params.amenity === undefined ? [] : Array.isArray(params.amenity) ? params.amenity : [params.amenity];

  const filters: Filters = {
    location: first(params.location).slice(0, 80) || undefined,
    category: (ROOM_CATEGORIES as readonly string[]).includes(category) ? (category as RoomCategory) : undefined,
    ac: ac === "ac" || ac === "non_ac" ? ac : undefined,
    minPrice: min ? Number(min) : undefined,
    maxPrice: max ? Number(max) : undefined,
    amenities: amenityParam.filter((code) => knownAmenities.includes(code)),
    sort: SORTS.includes(sort) ? sort : "recommended",
  };
  const activeCount =
    [filters.location, filters.category, filters.ac, priceBand].filter(Boolean).length + filters.amenities.length;
  return { filters, priceBand, activeCount };
}

export default async function ResortsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const [params, result, amenities] = await Promise.all([searchParams, listPublishedResorts(), listFilterAmenities()]);
  const { filters, priceBand, activeCount } = parseFilters(params, amenities.map((a) => a.code));
  const all = result.data;
  const resorts = applyResortFilters([...all], filters);

  const locations = [...new Set(all.map((r) => r.location))].sort();
  const categories = ROOM_CATEGORIES.filter((c) => all.some((r) => r.rooms.some((room) => room.category === c)));

  return (
    <>
      <PageHeader
        eyebrow="Resorts in Wayanad"
        title="Choose your stay. We confirm it for you."
        intro="Cottages, cabins, treehouses and villas across Wayanad. Pick a room, see an estimate for your dates and send a booking request in a minute."
      />
      <Promises />
      <section className="py-12 sm:py-16">
        <Container wide>
          {!result.configured || result.error ? (
            <DatabaseNotice error={result.error} />
          ) : all.length === 0 ? (
            <Notice
              title="New stays are on their way"
              action={<ButtonLink href="/contact">Contact us</ButtonLink>}
            >
              <p>We are adding properties to our collection. Tell us what you are looking for and we will help.</p>
            </Notice>
          ) : (
            <>
              <ResortFilters
                filters={filters}
                priceBand={priceBand}
                locations={locations}
                categories={categories}
                amenities={amenities}
                activeCount={activeCount}
              />
              <p className="mt-8 text-sm text-charcoal-600" role="status">
                {resorts.length === all.length
                  ? `${all.length} ${all.length === 1 ? "stay" : "stays"}`
                  : `${resorts.length} of ${all.length} stays match your filters`}
              </p>
              {resorts.length === 0 ? (
                <div className="mt-6">
                  <Notice
                    title="No stays match these filters"
                    action={<ButtonLink href="/resorts" variant="outline">Clear all filters</ButtonLink>}
                  >
                    <p>
                      Try removing a filter or widening the price range. You can also tell us what you need and
                      we will suggest a stay.
                    </p>
                  </Notice>
                </div>
              ) : (
                <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                  {resorts.map((resort, i) => (
                    <ResortCard key={resort.id} resort={resort} priority={i < 3} />
                  ))}
                </div>
              )}
            </>
          )}
        </Container>
      </section>

      {/* help choosing, and the package alternative */}
      <section className="bg-forest-900 py-24 text-ivory sm:py-28">
        <Container wide className="grid gap-14 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading
              tone="light"
              eyebrow="Not sure which stay?"
              title="Tell us your dates. We suggest the right place."
              intro="Share your group, budget and the kind of place you like, and we reply with stays that are actually available."
            />
            <div className="mt-9">
              <ButtonLink href="/contact#enquiry" variant="light">Help me choose a stay</ButtonLink>
            </div>
          </div>
          <div className="border-t border-ivory/20 pt-10 lg:border-l lg:border-t-0 lg:pl-16 lg:pt-0">
            <SectionHeading
              tone="light"
              eyebrow="Want it all arranged?"
              title="Stay, transfers and experiences in one package."
              intro={`Honeymoons from ${formatINR(Math.min(...honeymoonPackages.map((p) => p.priceFrom)))} per couple, plus family, weekend and group packages.`}
            />
            <div className="mt-9">
              <ButtonLink href="/packages" variant="ghost-light">See tour packages</ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
