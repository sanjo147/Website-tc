-- =====================================================================
-- VAYORA - 5 DEMO RESORT LISTINGS
--
-- Fictional properties for previewing the website. Names, descriptions and prices are
-- illustrative only. Every demo resort has a code TR901-TR905 and an internal name
-- starting with "DEMO". Photos are served from the website's public/images/demo folder.
--
-- Add:    paste this whole file into the Supabase SQL Editor and click Run.
-- Remove: run supabase/remove-demo-listings.sql (or delete them in the admin dashboard).
-- Safe to run more than once.
-- =====================================================================

insert into public.resorts (
  resort_code, display_name, internal_name, slug, property_type, short_description, description,
  location, address, check_in_time, check_out_time, activities, policies, status, is_featured, sort_order
) values
(
  'TR901', 'Misty Ridge Resort & Spa', 'DEMO - remove before launch (Misty Ridge)', 'misty-ridge-resort-spa', 'resort',
  'An infinity pool above the clouds, valley-view rooms and private pool villas near Vythiri.',
  E'Set on a ridge above the Vythiri valley, Misty Ridge wakes up inside the clouds. Rooms open onto wide balconies, the infinity pool looks straight across the hills, and the spa uses Kerala''s traditional oils and herbs.\n\nIt is an easy base for Pookode Lake, the Lakkidi viewpoint and the tea estates around Vythiri.',
  'Vythiri', 'Near Vythiri, Wayanad, Kerala', '14:00', '11:00',
  E'Infinity pool and sun deck\nAyurvedic spa treatments\nGuided plantation walk\nSunset viewpoint drive\nIndoor games and library',
  E'Valid photo ID required for all guests at check-in.\nChildren under 6 stay free when sharing existing beds.\nNo smoking inside rooms.\nCancellation terms are shared with your booking confirmation.',
  'published', true, 1
),
(
  'TR902', 'Canopy Treehouses', 'DEMO - remove before launch (Canopy Treehouses)', 'canopy-treehouses', 'treehouse',
  'Sleep among the treetops in handcrafted treehouses, with forest cottages on the ground below.',
  E'A small, quiet hideaway in the forest near Meppadi. The treehouses sit high in old trees, with a private deck for watching birds at dawn; the cottages below are perfect for those who would rather keep their feet on the ground.\n\nChembra Peak and Soochipara are both close by.',
  'Meppadi', 'Near Meppadi, Wayanad, Kerala', '13:00', '11:00',
  E'Guided forest walk\nBirdwatching at dawn\nCampfire evenings\nChembra Peak trek on request',
  E'Treehouses are reached by stairs and are not suitable for children under 8.\nValid photo ID required at check-in.\nPlease keep noise low after 10 pm.',
  'published', true, 2
),
(
  'TR903', 'Pepper Trail Estate Bungalow', 'DEMO - remove before launch (Pepper Trail)', 'pepper-trail-estate-bungalow', 'plantation_stay',
  'A red-roofed planter''s bungalow on a working coffee and pepper estate near Kalpetta.',
  E'Stay in a classic estate bungalow surrounded by coffee, pepper and cardamom. Book a single suite, or take the whole bungalow for a family gathering, with home-style Kerala meals cooked in the estate kitchen.\n\nMornings start with a walk through the plantation and coffee brewed from the estate''s own beans.',
  'Kalpetta', 'Near Kalpetta, Wayanad, Kerala', '12:00', '11:00',
  E'Coffee and pepper estate walk\nHome-cooked Kerala meals\nBonfire in the garden\nDay trips to Edakkal Caves and Banasura Sagar',
  E'Whole-bungalow bookings sleep up to 10 guests.\nPets are welcome by prior arrangement.\nValid photo ID required at check-in.',
  'published', true, 3
),
(
  'TR904', 'Wildwood A-Frames', 'DEMO - remove before launch (Wildwood)', 'wildwood-a-frames', 'cottage',
  'Striking A-frame cabins with sleeping lofts, tucked into the forest near Mananthavady.',
  E'Simple, beautifully built A-frame cabins in a clearing in the woods. Each has a sleeping loft, big windows facing the trees and a small porch for morning tea.\n\nA good base for Thirunelli, Tholpetty wildlife drives and the Kabini backwaters.',
  'Mananthavady', 'Near Mananthavady, Wayanad, Kerala', '13:00', '10:30',
  E'Tholpetty wildlife drive\nForest walk with a naturalist\nCampfire and barbecue\nCycling on estate roads',
  E'Cabins have lofts reached by a ladder.\nValid photo ID required at check-in.\nQuiet hours from 10 pm.',
  'published', false, 4
),
(
  'TR905', 'Riverside Forest Camp', 'DEMO - remove before launch (Riverside Camp)', 'riverside-forest-camp', 'camp',
  'Glamping tents and group dorms by a forest stream - made for friends, groups and starry nights.',
  E'Spacious canvas tents with real beds, a riverside campfire every evening and a dormitory for larger groups. The camp is at its best for weekends with friends, team outings and adventurous couples.\n\nMeals are served together in the open-air dining hut.',
  'Panamaram', 'Near Panamaram, Wayanad, Kerala', '14:00', '10:00',
  E'Riverside campfire every evening\nGuided night walk\nBamboo rafting (seasonal)\nTeam games for groups',
  E'Shared bathrooms for dormitory guests.\nNo outside alcohol in common areas.\nValid photo ID required at check-in.',
  'published', false, 5
)
on conflict (resort_code) do nothing;

-- ---------- accommodation ----------
insert into public.room_types (
  resort_id, name, category, description, max_capacity, base_occupancy, bed_configuration,
  ac_status, total_units, pricing_model, base_price, extra_guest_price, sort_order
)
select r.id, v.name, v.category, v.description, v.max_capacity, v.base_occupancy, v.bed_configuration,
       v.ac_status, v.total_units, v.pricing_model, v.base_price, v.extra_guest_price, v.sort_order
from (values
  ('TR901', 'Valley View Room', 'room', 'Floor-to-ceiling windows and a private balcony facing the misty valley.', 3, 2, '1 king bed', 'ac', 12, 'per_room', 6500.00, 1200.00, 1),
  ('TR901', 'Twin Garden Room', 'room', 'Bright twin room opening onto the resort gardens.', 2, 2, '2 single beds', 'ac', 8, 'per_room', 5200.00, null, 2),
  ('TR901', 'Private Pool Villa', 'villa', 'A secluded villa with its own plunge pool and outdoor deck.', 4, 2, '1 king bed + day bed', 'ac', 3, 'per_room', 14500.00, 2000.00, 3),
  ('TR902', 'Canopy Treehouse', 'treehouse', 'A wooden treehouse with a private deck high in the forest canopy.', 3, 2, '1 queen bed', 'non_ac', 4, 'per_room', 7800.00, 1500.00, 1),
  ('TR902', 'Forest Cottage', 'cottage', 'A cosy ground-level cottage among the trees, with a sit-out.', 3, 2, '1 queen bed', 'non_ac', 6, 'per_room', 4500.00, 900.00, 2),
  ('TR903', 'Heritage Bungalow Suite', 'room', 'A spacious suite in the old bungalow with garden views.', 3, 2, '1 king bed', 'ac', 4, 'per_room', 5800.00, 1000.00, 1),
  ('TR903', 'Entire Estate Bungalow', 'villa', 'The whole bungalow - four bedrooms, living room, veranda and kitchen staff.', 10, 8, '4 double beds + 2 extra beds', 'non_ac', 1, 'per_room', 18000.00, 800.00, 2),
  ('TR904', 'A-Frame Cabin', 'a_frame_cabin', 'A-frame cabin with a sleeping loft and a porch facing the woods.', 3, 2, '1 queen bed + loft mattress', 'non_ac', 6, 'per_room', 4200.00, 800.00, 1),
  ('TR904', 'Family A-Frame', 'a_frame_cabin', 'A larger A-frame with a separate loft for children.', 5, 4, '1 queen bed + 2 single beds in loft', 'non_ac', 2, 'per_room', 5600.00, 800.00, 2),
  ('TR905', 'Riverside Glamping Tent', 'tent', 'A canvas tent with proper beds, lighting and a private sit-out by the stream.', 2, 2, '1 double bed', 'non_ac', 8, 'per_person', 2400.00, null, 1),
  ('TR905', 'Group Dormitory', 'dormitory', 'A clean, airy dormitory for groups of friends or teams.', 12, 1, '6 bunk beds', 'non_ac', 2, 'per_person', 1200.00, null, 2),
  ('TR905', 'Romantic Tent Package', 'tent', 'One night in a decorated tent with a private candle-lit dinner and breakfast.', 2, 2, '1 double bed', 'non_ac', 2, 'fixed_package', 9500.00, null, 3)
) as v(resort_code, name, category, description, max_capacity, base_occupancy, bed_configuration,
       ac_status, total_units, pricing_model, base_price, extra_guest_price, sort_order)
join public.resorts r on r.resort_code = v.resort_code
on conflict (resort_id, name) do nothing;

-- ---------- resort amenities ----------
insert into public.resort_amenities (resort_id, amenity_id)
select r.id, a.id
from (values
  ('TR901', 'swimming_pool'), ('TR901', 'private_pool'), ('TR901', 'mountain_view'), ('TR901', 'couple_friendly'),
  ('TR901', 'family_friendly'), ('TR901', 'restaurant'), ('TR901', 'breakfast_included'), ('TR901', 'wifi'),
  ('TR901', 'parking'), ('TR901', 'power_backup'),
  ('TR902', 'forest_view'), ('TR902', 'couple_friendly'), ('TR902', 'campfire'), ('TR902', 'trekking'),
  ('TR902', 'breakfast_included'), ('TR902', 'parking'),
  ('TR903', 'mountain_view'), ('TR903', 'family_friendly'), ('TR903', 'group_accommodation'), ('TR903', 'plantation_walk'),
  ('TR903', 'restaurant'), ('TR903', 'wifi'), ('TR903', 'parking'), ('TR903', 'pet_friendly'),
  ('TR904', 'forest_view'), ('TR904', 'couple_friendly'), ('TR904', 'family_friendly'), ('TR904', 'campfire'),
  ('TR904', 'trekking'), ('TR904', 'parking'),
  ('TR905', 'forest_view'), ('TR905', 'group_accommodation'), ('TR905', 'couple_friendly'), ('TR905', 'campfire'),
  ('TR905', 'trekking'), ('TR905', 'breakfast_included')
) as v(resort_code, amenity_code)
join public.resorts r on r.resort_code = v.resort_code
join public.amenities a on a.code = v.amenity_code
on conflict do nothing;

-- ---------- room amenities ----------
insert into public.room_type_amenities (room_type_id, amenity_id)
select rt.id, a.id
from (values
  ('TR901', 'Valley View Room', 'balcony'), ('TR901', 'Valley View Room', 'attached_bathroom'), ('TR901', 'Valley View Room', 'hot_water'),
  ('TR901', 'Twin Garden Room', 'attached_bathroom'), ('TR901', 'Twin Garden Room', 'hot_water'),
  ('TR901', 'Private Pool Villa', 'private_pool'), ('TR901', 'Private Pool Villa', 'room_service'), ('TR901', 'Private Pool Villa', 'attached_bathroom'),
  ('TR902', 'Canopy Treehouse', 'balcony'), ('TR902', 'Canopy Treehouse', 'attached_bathroom'), ('TR902', 'Canopy Treehouse', 'hot_water'),
  ('TR902', 'Forest Cottage', 'attached_bathroom'), ('TR902', 'Forest Cottage', 'hot_water'),
  ('TR903', 'Heritage Bungalow Suite', 'attached_bathroom'), ('TR903', 'Heritage Bungalow Suite', 'hot_water'),
  ('TR903', 'Entire Estate Bungalow', 'attached_bathroom'), ('TR903', 'Entire Estate Bungalow', 'hot_water'),
  ('TR904', 'A-Frame Cabin', 'attached_bathroom'), ('TR904', 'A-Frame Cabin', 'hot_water'),
  ('TR904', 'Family A-Frame', 'attached_bathroom'), ('TR904', 'Family A-Frame', 'hot_water'),
  ('TR905', 'Riverside Glamping Tent', 'hot_water'), ('TR905', 'Romantic Tent Package', 'hot_water')
) as v(resort_code, room_name, amenity_code)
join public.resorts r on r.resort_code = v.resort_code
join public.room_types rt on rt.resort_id = r.id and rt.name = v.room_name
join public.amenities a on a.code = v.amenity_code
on conflict do nothing;

-- ---------- photographs (local files in public/images/demo) ----------
insert into public.resort_media (resort_id, room_type_id, category, storage_path, alt_text, is_cover, sort_order)
select r.id, rt.id, v.category, v.path, v.alt, v.is_cover, v.sort_order
from (values
  ('TR901', null, 'cover', '/images/demo/tr901-cover.jpg', 'Infinity pool overlooking misty hills', true, 10),
  ('TR901', null, 'facilities', '/images/demo/tr901-grounds.jpg', 'Red-roofed cottages around the resort pool', false, 20),
  ('TR901', 'Valley View Room', 'rooms', '/images/demo/tr901-room1.jpg', 'Wood-panelled room with a canopy bed', false, 30),
  ('TR901', 'Twin Garden Room', 'rooms', '/images/demo/tr901-room2.jpg', 'Bright twin room with two beds', false, 40),
  ('TR901', 'Private Pool Villa', 'rooms', '/images/demo/tr901-villa.jpg', 'Private plunge pool beside a wooden villa', false, 50),
  ('TR902', null, 'cover', '/images/demo/tr902-cover.jpg', 'Wooden treehouse among forest trees', true, 10),
  ('TR902', 'Canopy Treehouse', 'rooms', '/images/demo/tr902-treehouse.jpg', 'Treehouse cabin high in the canopy', false, 20),
  ('TR902', 'Forest Cottage', 'rooms', '/images/demo/tr902-room.jpg', 'Sunlit bedroom with wooden accents', false, 30),
  ('TR903', null, 'cover', '/images/demo/tr903-cover.jpg', 'Red-roofed estate bungalow among palms', true, 10),
  ('TR903', null, 'activities', '/images/demo/tr903-estate.jpg', 'Walking through the coffee plantation', false, 20),
  ('TR903', 'Heritage Bungalow Suite', 'rooms', '/images/demo/tr903-room.jpg', 'Rustic bedroom with a garden view', false, 30),
  ('TR904', null, 'cover', '/images/demo/tr904-cover.jpg', 'A-frame cabin surrounded by green forest', true, 10),
  ('TR904', 'Family A-Frame', 'rooms', '/images/demo/tr904-cabin.jpg', 'A-frame cabin in a woodland clearing', false, 20),
  ('TR904', 'A-Frame Cabin', 'rooms', '/images/demo/tr904-room.jpg', 'Bedroom under the sloping A-frame roof', false, 30),
  ('TR905', null, 'cover', '/images/demo/tr905-cover.jpg', 'Canvas glamping tent in the forest', true, 10),
  ('TR905', 'Riverside Glamping Tent', 'rooms', '/images/demo/tr905-tents.jpg', 'Glamping tents among tall trees', false, 20),
  ('TR905', null, 'activities', '/images/site/exp-campfire.jpg', 'Guests around the evening campfire', false, 30)
) as v(resort_code, room_name, category, path, alt, is_cover, sort_order)
join public.resorts r on r.resort_code = v.resort_code
left join public.room_types rt on rt.resort_id = r.id and rt.name = v.room_name
on conflict (storage_bucket, storage_path) do nothing;
