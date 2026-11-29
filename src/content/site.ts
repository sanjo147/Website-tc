import type { RoomCategory } from "@/types/database";

/**
 * Editorial content for the brochure sections of the site.
 * Resort and room information is NOT here – that always comes from the database.
 *
 * EDIT FREELY: texts, durations, inclusions and indicative package prices below are
 * starting content to be reviewed and replaced by the VAYORA team before launch.
 * Photos live in public/images/site (sources in public/images/CREDITS.md).
 */
export interface Photo {
  src: string;
  alt: string;
}

export const sitePhotos = {
  intro: { src: "/images/site/intro.jpg", alt: "A quiet road winding through misty Kerala forest" },
  about: { src: "/images/site/about.jpg", alt: "Mist settling over the mountains of Wayanad at sunset" },
} satisfies Record<string, Photo>;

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

// ─────────────────────────── experiences ───────────────────────────
export interface Experience {
  slug: string;
  title: string;
  tagline: string;
  text: string;
  duration: string;
  bestTime: string;
  idealFor: string;
  highlights: string[];
  photo: Photo;
}

export const experiences: Experience[] = [
  {
    slug: "plantation-walks",
    title: "Plantation walks",
    tagline: "Tea, coffee and spice – from leaf to cup",
    text: "Walk the estate paths at first light with a local guide, see how tea is plucked and coffee is grown, and finish with a fresh brew overlooking the slopes.",
    duration: "2–3 hours",
    bestTime: "Early morning, all year",
    idealFor: "Couples, families, slow travellers",
    highlights: ["Guided estate walk", "Tea and coffee tasting", "Spice garden stop", "Valley viewpoints"],
    photo: { src: "/images/site/exp-plantation.jpg", alt: "Workers plucking tea on the green slopes of Wayanad" },
  },
  {
    slug: "guided-treks",
    title: "Guided treks",
    tagline: "Grassland ridges and shola forest",
    text: "From gentle half-day trails to the climb towards Chembra's heart-shaped lake, our guides match the route to your pace and arrange the forest permits.",
    duration: "Half day to full day",
    bestTime: "September to May",
    idealFor: "Active travellers, friends, groups",
    highlights: ["Trained local guide", "Permits arranged", "Packed refreshments", "Routes for every level"],
    photo: { src: "/images/site/exp-trek.jpg", alt: "Hikers crossing a green grassland ridge in Kerala" },
  },
  {
    slug: "waterfalls",
    title: "Waterfalls and streams",
    tagline: "Forest paths that end at cool, clear water",
    text: "Wayanad's falls are at their most spectacular after the monsoon. We plan the visit around the season, safe access points and the quietest hours.",
    duration: "3–5 hours",
    bestTime: "August to January",
    idealFor: "Nature lovers, photographers, families",
    highlights: ["Seasonal route planning", "Short forest walks", "Swim-safe spots where allowed", "Lunch on the way"],
    photo: { src: "/images/site/exp-waterfall.jpg", alt: "A waterfall cascading over rocks in the Wayanad forest" },
  },
  {
    slug: "wildlife",
    title: "Wildlife and forest drives",
    tagline: "Elephants, deer and birdsong at dawn",
    text: "Early-morning drives through the protected forests of the Nilgiri Biosphere Reserve, timed for the best chance of seeing elephants, gaur, deer and birds.",
    duration: "2–3 hours",
    bestTime: "October to May, early morning",
    idealFor: "Families, wildlife lovers, photographers",
    highlights: ["Forest Department safari slots", "Early start for sightings", "Birdwatching stops", "Pick-up from your stay"],
    photo: { src: "/images/site/exp-wildlife.jpg", alt: "An Asian elephant crossing a forest road in Kerala" },
  },
  {
    slug: "village-and-heritage",
    title: "Village life and heritage",
    tagline: "The people and history of the hills",
    text: "Visit traditional homesteads and paddy fields, taste home-cooked Wayanad food, and see the prehistoric rock engravings of the Edakkal Caves.",
    duration: "Half day",
    bestTime: "All year",
    idealFor: "Curious travellers, families, culture lovers",
    highlights: ["Village walk with a local host", "Home-cooked lunch", "Edakkal Caves visit", "Local crafts and produce"],
    photo: { src: "/images/site/exp-village.jpg", alt: "Traditional village houses among green hills in Wayanad" },
  },
  {
    slug: "campfire-evenings",
    title: "Evenings by the fire",
    tagline: "Stars, stories and the sound of the forest",
    text: "End the day around a campfire with music, a barbecue and the forest settling for the night – a favourite for groups and couples alike.",
    duration: "Evening",
    bestTime: "October to April",
    idealFor: "Couples, friends, groups",
    highlights: ["Private campfire", "Barbecue dinner on request", "Stargazing", "Music and stories"],
    photo: { src: "/images/site/exp-campfire.jpg", alt: "Friends gathered around a campfire in the forest at night" },
  },
];

// ─────────────────────────── packages ───────────────────────────
export interface TourPackage {
  slug: string;
  title: string;
  duration: string;
  text: string;
  highlights: string[];
  photo: Photo;
}

export const packages: TourPackage[] = [
  {
    slug: "weekend-in-the-hills",
    title: "A weekend in the hills",
    duration: "2 nights",
    text: "One good stay, one or two experiences and plenty of time to do nothing at all.",
    highlights: ["Stay of your choice", "Plantation walk", "Sunset viewpoint", "Local dinner"],
    photo: { src: "/images/site/pkg-weekend.jpg", alt: "Misty mountains above tea gardens" },
  },
  {
    slug: "family-nature-break",
    title: "Family nature break",
    duration: "3–4 nights",
    text: "Easy walks, open space and stays that are comfortable for children and grandparents alike.",
    highlights: ["Family rooms or villa", "Wildlife drive", "Waterfall visit", "Kid-friendly activities"],
    photo: { src: "/images/site/pkg-family.jpg", alt: "A road winding through tea plantations in Wayanad" },
  },
  {
    slug: "groups-and-retreats",
    title: "Groups and retreats",
    duration: "Flexible",
    text: "Dormitories, villas and whole-property stays for friends, teams and gatherings.",
    highlights: ["Whole-property options", "Campfire and barbecue", "Guided trek", "Transport arranged"],
    photo: { src: "/images/site/pkg-groups.jpg", alt: "A campfire under a sky full of stars" },
  },
];

export interface HoneymoonPackage {
  slug: string;
  title: string;
  nights: string;
  tagline: string;
  text: string;
  /** Indicative starting price per couple, in rupees. Replace with real prices. */
  priceFrom: number;
  itinerary: { day: string; plan: string }[];
  inclusions: string[];
  photo: Photo;
}

export const honeymoonPackages: HoneymoonPackage[] = [
  {
    slug: "misty-hills-escape",
    title: "Misty Hills Escape",
    nights: "2 nights · 3 days",
    tagline: "A short, unhurried first trip together",
    text: "A private cottage with a valley view, slow breakfasts on the veranda and an evening that is just for the two of you.",
    priceFrom: 18500,
    itinerary: [
      { day: "Day 1", plan: "Arrive, welcome drink and a candle-lit dinner at your cottage" },
      { day: "Day 2", plan: "Sunrise plantation walk, afternoon at leisure, sunset viewpoint" },
      { day: "Day 3", plan: "Breakfast in bed and a relaxed departure" },
    ],
    inclusions: ["Private cottage", "Daily breakfast", "Candle-lit dinner", "Room decoration", "Plantation walk"],
    photo: { src: "/images/site/honeymoon-1.jpg", alt: "A couple walking hand in hand across a wooden bridge in the forest" },
  },
  {
    slug: "forest-romance",
    title: "Forest Romance",
    nights: "3 nights · 4 days",
    tagline: "Treehouses, waterfalls and starlit dinners",
    text: "Our most popular honeymoon: a night among the treetops, a guided waterfall trail and a private dinner under the stars.",
    priceFrom: 32000,
    itinerary: [
      { day: "Day 1", plan: "Check in to a forest-view stay, couples' welcome and spa hour" },
      { day: "Day 2", plan: "Waterfall trail and lunch in the hills; evening in a treehouse" },
      { day: "Day 3", plan: "Banasura Sagar boat ride and a private starlit dinner" },
      { day: "Day 4", plan: "Late breakfast and departure" },
    ],
    inclusions: ["3 nights' stay incl. one treehouse night", "Breakfast and two dinners", "Private transfers in Wayanad", "Waterfall trail", "Boat ride", "Honeymoon cake and decoration"],
    photo: { src: "/images/site/honeymoon-2.jpg", alt: "A newlywed couple walking through a sunlit forest" },
  },
  {
    slug: "private-pool-retreat",
    title: "Private Pool Retreat",
    nights: "4 nights · 5 days",
    tagline: "The full Wayanad honeymoon, at your own pace",
    text: "A villa with its own pool, every meal taken care of and a hand-picked mix of adventure and rest – designed around how you like to travel.",
    priceFrom: 54000,
    itinerary: [
      { day: "Day 1", plan: "Arrive at your private pool villa; floating breakfast the next morning" },
      { day: "Day 2", plan: "Chembra trek to the heart-shaped lake (or a gentle estate walk)" },
      { day: "Day 3", plan: "Couples' spa and a glamping evening under canvas" },
      { day: "Day 4", plan: "Wildlife drive at dawn, afternoon by the pool, farewell dinner" },
      { day: "Day 5", plan: "Departure with a gift hamper of Wayanad coffee and spices" },
    ],
    inclusions: ["Private pool villa", "All meals", "Couples' spa session", "Glamping night", "Chauffeured car for the stay", "Trek or estate walk", "Wildlife drive"],
    photo: { src: "/images/site/honeymoon-3.jpg", alt: "A glamping tent set with candles for a romantic evening" },
  },
];

// ─────────────────────────── destinations ───────────────────────────
export interface Destination {
  title: string;
  area: string;
  text: string;
  photo: Photo;
}

export const destinations: Destination[] = [
  {
    title: "Chembra Peak",
    area: "Near Meppadi",
    text: "The highest peak in Wayanad, known for the heart-shaped lake on the way up.",
    photo: { src: "/images/site/dest-chembra.jpg", alt: "The heart-shaped lake on the slopes of Chembra Peak" },
  },
  {
    title: "Banasura Sagar",
    area: "Near Padinjarathara",
    text: "A vast reservoir held by an earthen dam, ringed by the Banasura hills.",
    photo: { src: "/images/site/dest-banasura.jpg", alt: "A walkway beside the Banasura Sagar reservoir and hills" },
  },
  {
    title: "Tea and coffee country",
    area: "Across the district",
    text: "Rolling estates of tea, coffee and pepper that give Wayanad its green, patterned slopes.",
    photo: { src: "/images/site/dest-tea.jpg", alt: "Tea plantations beneath misty hills in Wayanad" },
  },
  {
    title: "Muthanga",
    area: "Wayanad Wildlife Sanctuary",
    text: "Protected forest that is home to elephants, deer, monkeys and rich birdlife.",
    photo: { src: "/images/site/dest-muthanga.jpg", alt: "A bonnet macaque cradling its baby in Muthanga" },
  },
  {
    title: "Forest trails",
    area: "Throughout Wayanad",
    text: "Shaded paths under tall trees – some of the best walking anywhere in Kerala.",
    photo: { src: "/images/site/dest-forest-roads.jpg", alt: "A path through tall forest trees in Wayanad" },
  },
  {
    title: "Villages and paddy fields",
    area: "Rural Wayanad",
    text: "Red-roofed homesteads, rice fields and the everyday rhythm of life in the hills.",
    photo: { src: "/images/site/dest-villages.jpg", alt: "A farmhouse surrounded by green hills in Wayanad" },
  },
];

export const destinationsNote =
  "Access, timings and trekking permissions are set by the Forest Department and can change with the season. We confirm what is open before you travel.";

export const reasons: { title: string; text: string }[] = [
  { title: "Only Wayanad", text: "We work in one place and aim to know it well, rather than selling everywhere." },
  { title: "Clear prices before you commit", text: "You see an estimate for your dates and group before you send an enquiry." },
  { title: "A person confirms every booking", text: "We check availability with the property and confirm with you directly. Nothing is assumed." },
  { title: "Stays for every kind of trip", text: "Cottages, cabins, villas, tents and dormitories – for couples, families and groups." },
];

// ─────────────────────────── booking and sales ───────────────────────────
/** Short promises shown next to booking calls to action. Keep them true. */
export const promises: { title: string; text: string }[] = [
  { title: "Clear prices up front", text: "See an estimate for your dates before you send anything." },
  { title: "Confirmed by a person", text: "We check availability with the property and confirm with you directly." },
  { title: "Nothing to pay online", text: "No payment is taken on this website. You pay only once we confirm." },
];

/** How a booking or package request moves from enquiry to confirmed trip. */
export const bookingSteps: { title: string; text: string }[] = [
  { title: "Tell us about your trip", text: "Pick a package or a stay, or just send your dates, group size and budget." },
  { title: "Get your plan and price", text: "We reply with an itinerary or availability and a clear price for your group." },
  { title: "We confirm everything", text: "Once you are happy, we book with the property and confirm with you on WhatsApp." },
];

export const packageFaqs: { question: string; answer: string }[] = [
  {
    question: "Are the package prices final?",
    answer: "The prices shown are indicative starting prices. Your final price depends on your dates, the stay you choose and availability, and we confirm it with you before anything is booked.",
  },
  {
    question: "Can I change the itinerary?",
    answer: "Yes. Every package is a starting point. Tell us what to add, remove or swap and we will reshape it around your dates, group and budget.",
  },
  {
    question: "Do I pay on this website?",
    answer: "No. Sending a request is free and takes no payment. Our team shares payment details only after availability is confirmed.",
  },
  {
    question: "Which resorts are included?",
    answer: "We match your package to stays from our collection. You can also pick a specific resort and we will build the package around it.",
  },
];

/** Prefilled message for the enquiry form when a visitor starts from a package or stay. */
export const quoteTopic = (title: string, detail?: string) =>
  `I'd like a quote for "${title}"${detail ? ` (${detail})` : ""}. Our dates and group size:`;
