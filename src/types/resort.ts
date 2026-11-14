import type {
  AmenityRow, PricingModel, PricingRuleRow, ResortMediaRow, ResortRow, RoomCategory, RoomTypeRow,
} from "./database";

/** Columns the public (anonymous) role is allowed to read. */
export type PublicResort = Pick<
  ResortRow,
  | "id" | "resort_code" | "display_name" | "slug" | "property_type" | "short_description"
  | "description" | "location" | "address" | "latitude" | "longitude" | "check_in_time"
  | "check_out_time" | "activities" | "policies" | "is_featured" | "sort_order" | "created_at"
>;

export interface StartingPrice {
  amount: number;
  model: PricingModel;
}

export interface ResortListItem extends PublicResort {
  rooms: RoomTypeRow[];
  amenities: AmenityRow[];
  /** Amenity codes of the resort and all of its rooms, used by the filters. */
  amenityCodes: string[];
  coverPath: string | null;
  startingPrice: StartingPrice | null;
}

export interface RoomDetail extends RoomTypeRow {
  amenities: AmenityRow[];
  media: ResortMediaRow[];
  pricingRules: PricingRuleRow[];
}

export interface ResortDetail extends Omit<ResortListItem, "rooms"> {
  rooms: RoomDetail[];
  media: ResortMediaRow[];
}

export type ResortSort = "recommended" | "price_asc" | "price_desc" | "newest";

export interface ResortFilters {
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  category?: RoomCategory;
  ac?: "ac" | "non_ac";
  amenities: string[];
  sort: ResortSort;
}

export interface ServiceResult<T> {
  /** false when Supabase environment variables are missing */
  configured: boolean;
  error: string | null;
  data: T;
}
