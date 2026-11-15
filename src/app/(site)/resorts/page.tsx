import type { Metadata } from "next";
import { ResortCard } from "@/components/resorts/ResortCard";
import { ResortFilters } from "@/components/resorts/ResortFilters";
import { PRICE_BANDS } from "@/lib/price-bands";
import { ButtonLink } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { DatabaseNotice, Notice } from "@/components/shared/Notice";
import { PageHeader } from "@/components/shared/PageHeader";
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
        eyebrow="Our resorts"
        title="Find Your Perfect Stay in Wayanad."
        intro="Cottages, cabins, villas and more – choose a place, pick your accommodation and send us an enquiry."
      />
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
    </>
  );
}
