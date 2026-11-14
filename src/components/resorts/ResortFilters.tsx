"use client";

import Form from "next/form";
import Link from "next/link";
import { useState } from "react";
import { ROOM_CATEGORY_LABELS } from "@/lib/format";
import type { AmenityRow, RoomCategory } from "@/types/database";
import type { ResortFilters as Filters } from "@/types/resort";

export const PRICE_BANDS = [
  { value: "0-3000", label: "Under ₹3,000" },
  { value: "3000-6000", label: "₹3,000 – ₹6,000" },
  { value: "6000-10000", label: "₹6,000 – ₹10,000" },
  { value: "10000-", label: "Above ₹10,000" },
];

/**
 * Filters are a plain GET form: every choice is in the URL, so results can be
 * shared and bookmarked and the page still works without JavaScript.
 */
export function ResortFilters({
  filters,
  priceBand,
  locations,
  categories,
  amenities,
  activeCount,
}: {
  filters: Filters;
  priceBand: string;
  locations: string[];
  categories: RoomCategory[];
  amenities: AmenityRow[];
  activeCount: number;
}) {
  const [open, setOpen] = useState(false);
  const submit = (e: React.ChangeEvent<HTMLFormElement>) => e.currentTarget.requestSubmit();
  // remount the controls when the URL changes (e.g. "Clear all") so they show the current values
  const urlKey = JSON.stringify([filters, priceBand]);

  return (
    <Form action="/resorts" scroll={false} onChange={submit} className="border border-beige-200 bg-ivory-50">
      <div key={urlKey}>
        <div className="flex items-center justify-between gap-4 px-5 py-4 lg:px-6">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="filter-panel"
            className="min-h-11 text-sm font-medium text-forest-900 underline underline-offset-4 lg:hidden"
          >
            {open ? "Hide filters" : "Show filters"}
            {activeCount > 0 ? ` (${activeCount})` : ""}
          </button>
          <p className="eyebrow hidden text-charcoal-600 lg:block">Refine your search</p>
          <label className="flex items-center gap-3">
            <span className="hidden text-sm text-charcoal-600 sm:inline">Sort by</span>
            <select name="sort" defaultValue={filters.sort} aria-label="Sort resorts" className="field-input w-auto">
              <option value="recommended">Recommended</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
              <option value="newest">Recently added</option>
            </select>
          </label>
        </div>

        <div id="filter-panel" className={`${open ? "block" : "hidden"} border-t border-beige-200 p-5 lg:block lg:p-6`}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block">
              <span className="field-label">Location</span>
              <select name="location" defaultValue={filters.location ?? ""} className="field-input">
                <option value="">All locations</option>
                {locations.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="field-label">Accommodation type</span>
              <select name="category" defaultValue={filters.category ?? ""} className="field-input">
                <option value="">Any type</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{ROOM_CATEGORY_LABELS[c]}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="field-label">Price range</span>
              <select name="price" defaultValue={priceBand} className="field-input">
                <option value="">Any price</option>
                {PRICE_BANDS.map((b) => (
                  <option key={b.value} value={b.value}>{b.label}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="field-label">AC / Non-AC</span>
              <select name="ac" defaultValue={filters.ac ?? ""} className="field-input">
                <option value="">Either</option>
                <option value="ac">AC</option>
                <option value="non_ac">Non-AC</option>
              </select>
            </label>
          </div>

          {amenities.length > 0 && (
            <fieldset className="mt-5">
              <legend className="field-label">Features</legend>
              <div className="flex flex-wrap gap-x-6 gap-y-1">
                {amenities.map((a) => (
                  <label key={a.id} className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-charcoal">
                    <input
                      type="checkbox"
                      name="amenity"
                      value={a.code}
                      defaultChecked={filters.amenities.includes(a.code)}
                      className="h-4 w-4 accent-forest-800"
                    />
                    {a.name}
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <div className="mt-3 flex items-center gap-5">
            <noscript>
              <button type="submit" className="bg-forest-800 px-4 py-2 text-sm text-ivory">Apply filters</button>
            </noscript>
            {activeCount > 0 && (
              <Link href="/resorts" scroll={false} className="text-sm text-forest-800 underline underline-offset-4 hover:text-olive-700">
                Clear all filters
              </Link>
            )}
          </div>
        </div>
      </div>
    </Form>
  );
}
