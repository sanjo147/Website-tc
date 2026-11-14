-- =====================================================================
-- Trikor Ventures – SAMPLE DEVELOPMENT DATA
--
-- !! NOT REAL PROPERTIES. Names, descriptions and prices are placeholders so the
-- !! website can be developed and tested. Every record is labelled "Sample".
-- !! Do NOT run this file against the production database.
--
-- Safe to run more than once (uses ON CONFLICT DO NOTHING).
-- =====================================================================

insert into public.resorts (
  resort_code, display_name, internal_name, slug, property_type, short_description, description,
  location, address, check_in_time, check_out_time, activities, policies, status, is_featured, sort_order
) values
  ('TR001', 'Sample Hillside Retreat', 'SAMPLE – dev property 1', 'sample-hillside-retreat', 'resort',
   'Sample listing for development. Replace with a real property before launch.',
   'This is placeholder text for a sample property. It exists only so the listing, room selection and enquiry flows can be tested. Replace it with the real description from the admin dashboard.',
   'Vythiri', 'Sample address, Vythiri, Wayanad, Kerala', '14:00', '11:00',
   E'Sample activity one\nSample activity two',
   E'Sample policy: valid ID required at check-in.\nSample policy: cancellation terms to be confirmed.',
   'published', true, 10),
  ('TR002', 'Sample Forest Cabins', 'SAMPLE – dev property 2', 'sample-forest-cabins', 'camp',
   'Sample listing for development. Replace with a real property before launch.',
   'This is placeholder text for a second sample property with a different mix of accommodation and pricing models.',
   'Meppadi', 'Sample address, Meppadi, Wayanad, Kerala', '13:00', '11:00',
   E'Sample activity one',
   E'Sample policy: to be confirmed.',
   'published', false, 20),
  ('TR003', 'Sample Draft Property', 'SAMPLE – unpublished dev property', 'sample-draft-property', 'homestay',
   'Draft sample. Must never appear on the public website.',
   'Used by the audit to prove that unpublished properties stay hidden.',
   'Kalpetta', null, '14:00', '11:00', '', '', 'draft', false, 30)
on conflict (resort_code) do nothing;

insert into public.room_types (
  resort_id, name, category, description, max_capacity, base_occupancy, bed_configuration,
  ac_status, total_units, pricing_model, base_price, extra_guest_price, sort_order
)
select r.id, v.name, v.category, v.description, v.max_capacity, v.base_occupancy, v.bed_configuration,
       v.ac_status, v.total_units, v.pricing_model, v.base_price, v.extra_guest_price, v.sort_order
from (values
  ('TR001', 'Sample Private Cottage', 'cottage', 'Placeholder description for a sample cottage.', 3, 2, '1 king bed', 'ac', 4, 'per_room', 1000.00, 100.00, 10),
  ('TR001', 'Sample Twin Room', 'room', 'Placeholder description for a sample twin room.', 2, 2, '2 single beds', 'non_ac', 6, 'per_room', 800.00, null, 20),
  ('TR001', 'Sample Villa Package', 'villa', 'Placeholder description for a sample fixed-price villa package.', 8, 6, '3 queen beds', 'ac', 1, 'fixed_package', 5000.00, 200.00, 30),
  ('TR002', 'Sample A-Frame Cabin', 'a_frame_cabin', 'Placeholder description for a sample A-frame cabin.', 2, 2, '1 queen bed', 'non_ac', 5, 'per_person', 500.00, null, 10),
  ('TR002', 'Sample Dormitory', 'dormitory', 'Placeholder description for a sample dormitory.', 10, 10, '10 bunk beds', 'non_ac', 2, 'per_person', 300.00, null, 20),
  ('TR003', 'Sample Draft Room', 'room', 'Belongs to the draft sample property.', 2, 2, '1 double bed', 'non_ac', 1, 'per_room', 900.00, null, 10)
) as v(resort_code, name, category, description, max_capacity, base_occupancy, bed_configuration,
       ac_status, total_units, pricing_model, base_price, extra_guest_price, sort_order)
join public.resorts r on r.resort_code = v.resort_code
on conflict (resort_id, name) do nothing;

insert into public.resort_amenities (resort_id, amenity_id)
select r.id, a.id
from (values
  ('TR001', 'swimming_pool'), ('TR001', 'mountain_view'), ('TR001', 'family_friendly'),
  ('TR001', 'couple_friendly'), ('TR001', 'restaurant'), ('TR001', 'parking'),
  ('TR002', 'forest_view'), ('TR002', 'group_accommodation'), ('TR002', 'campfire'),
  ('TR002', 'trekking'), ('TR002', 'parking')
) as v(resort_code, amenity_code)
join public.resorts r on r.resort_code = v.resort_code
join public.amenities a on a.code = v.amenity_code
on conflict do nothing;

insert into public.room_type_amenities (room_type_id, amenity_id)
select rt.id, a.id
from (values
  ('Sample Private Cottage', 'attached_bathroom'), ('Sample Private Cottage', 'hot_water'),
  ('Sample Private Cottage', 'balcony'), ('Sample Twin Room', 'attached_bathroom'),
  ('Sample Villa Package', 'private_pool'), ('Sample Villa Package', 'attached_bathroom'),
  ('Sample A-Frame Cabin', 'hot_water'), ('Sample Dormitory', 'hot_water')
) as v(room_name, amenity_code)
join public.room_types rt on rt.name = v.room_name
join public.amenities a on a.code = v.amenity_code
on conflict do nothing;
