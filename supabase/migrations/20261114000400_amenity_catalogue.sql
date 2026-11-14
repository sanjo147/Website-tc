-- =====================================================================
-- Trikor Ventures – amenity catalogue (reference data, not sample data)
-- Codes marked is_filterable drive the filters on the resort listing page.
-- =====================================================================

insert into public.amenities (code, name, category, is_filterable, sort_order) values
  ('swimming_pool',       'Swimming pool',        'pool',        true,  10),
  ('private_pool',        'Private pool',         'pool',        true,  20),
  ('mountain_view',       'Mountain view',        'view',        true,  30),
  ('forest_view',         'Forest view',          'view',        true,  40),
  ('family_friendly',     'Family-friendly',      'suitability', true,  50),
  ('couple_friendly',     'Couple-friendly',      'suitability', true,  60),
  ('group_accommodation', 'Group accommodation',  'suitability', true,  70),
  ('restaurant',          'In-house restaurant',  'dining',      false, 100),
  ('breakfast_included',  'Breakfast included',   'dining',      false, 110),
  ('campfire',            'Campfire',             'activity',    false, 120),
  ('trekking',            'Guided trekking',      'activity',    false, 130),
  ('plantation_walk',     'Plantation walk',      'activity',    false, 140),
  ('wifi',                'Wi-Fi',                'general',     false, 200),
  ('parking',             'Parking',              'general',     false, 210),
  ('power_backup',        'Power backup',         'general',     false, 220),
  ('pet_friendly',        'Pet-friendly',         'general',     false, 230),
  ('hot_water',           'Hot water',            'room',        false, 300),
  ('attached_bathroom',   'Attached bathroom',    'room',        false, 310),
  ('balcony',             'Private balcony',      'room',        false, 320),
  ('room_service',        'Room service',         'room',        false, 330)
on conflict (code) do nothing;
