import type { RoomCategory } from "@/types/database";
import type { LandscapePalette } from "@/components/shared/LandscapeArt";

/**
 * Editorial content for the brochure sections of the site.
 * Resort, room and price information is NOT here – that always comes from the database.
 * Destination notes are general public knowledge about Wayanad; nothing here is a
 * price, a review or an availability claim.
 */
export interface ContentCard {
  title: string;
  text: string;
  palette: LandscapePalette;
}

export const accommodationTypes: { category: RoomCategory; title: string; text: string }[] = [
  { category: "cottage", title: "Private cottages", text: "A place of your own, tucked into the green." },
  { category: "a_frame_cabin", title: "A-frame cabins", text: "Simple, striking and close to the forest." },
  { category: "villa", title: "Villas", text: "Room to gather for families and friends." },
  { category: "treehouse", title: "Treehouses", text: "Wake up level with the canopy." },
  { category: "wooden_hut", title: "Wooden huts", text: "Warm timber and quiet evenings." },
  { category: "tent", title: "Tents", text: "Under canvas, under the stars." },
  { category: "room", title: "Rooms", text: "Comfortable twin and double rooms." },
  { category: "dormitory", title: "Dormitories", text: "Easy, sociable stays for groups." },
];

export const experiences: ContentCard[] = [
  { title: "Plantation walks", text: "Slow mornings among tea, coffee and spice estates, with the hills opening up around you.", palette: "olive" },
  { title: "Guided treks", text: "Trails through grassland and shola forest to viewpoints above the valleys.", palette: "mist" },
  { title: "Waterfalls and streams", text: "Forest paths that end at cool, clear water – at their best after the monsoon.", palette: "forest" },
  { title: "Wildlife and forest drives", text: "Early drives through protected forest that is part of the Nilgiri Biosphere Reserve.", palette: "dusk" },
  { title: "Caves and heritage", text: "Ancient rock engravings, old temples and the stories of the people of these hills.", palette: "dawn" },
  { title: "Evenings by the fire", text: "Campfires, local food and the sound of the forest settling for the night.", palette: "forest" },
];

export const packages: (ContentCard & { duration: string })[] = [
  { title: "A weekend in the hills", duration: "2 nights", text: "A short, unhurried break: one good stay, one or two experiences and time to do nothing at all.", palette: "mist" },
  { title: "Wayanad for two", duration: "2–3 nights", text: "Private stays and quiet corners, planned around the pace you want to keep.", palette: "dawn" },
  { title: "Family nature break", duration: "3–4 nights", text: "Easy walks, open space and stays that are comfortable for children and grandparents alike.", palette: "olive" },
  { title: "Groups and retreats", duration: "Flexible", text: "Dormitories, villas and whole-property stays for friends, teams and gatherings.", palette: "forest" },
];

export const destinations: (ContentCard & { area: string })[] = [
  { title: "Chembra Peak", area: "Near Meppadi", text: "The highest peak in Wayanad, known for the heart-shaped lake on the way up.", palette: "mist" },
  { title: "Edakkal Caves", area: "Ambukuthi Hills", text: "Rock shelters with prehistoric engravings, reached by a steep climb.", palette: "dusk" },
  { title: "Banasura Sagar", area: "Near Padinjarathara", text: "A vast reservoir held by an earthen dam, ringed by the Banasura hills.", palette: "olive" },
  { title: "Pookode Lake", area: "Near Vythiri", text: "A freshwater lake surrounded by evergreen forest.", palette: "forest" },
  { title: "Soochipara Falls", area: "Near Meppadi", text: "A three-tiered waterfall deep in the forest.", palette: "forest" },
  { title: "Muthanga", area: "Wayanad Wildlife Sanctuary", text: "Protected forest that is home to elephants, deer and a rich birdlife.", palette: "dawn" },
];

export const destinationsNote =
  "Access, timings and trekking permissions are set by the Forest Department and can change with the season. We confirm what is open before you travel.";

export const reasons: { title: string; text: string }[] = [
  { title: "Only Wayanad", text: "We work in one place and aim to know it well, rather than selling everywhere." },
  { title: "Clear prices before you commit", text: "You see an estimate for your dates and group before you send an enquiry." },
  { title: "A person confirms every booking", text: "We check availability with the property and confirm with you directly. Nothing is assumed." },
  { title: "Stays for every kind of trip", text: "Cottages, cabins, villas, tents and dormitories – for couples, families and groups." },
];
