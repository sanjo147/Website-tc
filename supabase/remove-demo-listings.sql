-- Removes the five VAYORA demo resorts (TR901–TR905) together with their rooms,
-- amenity links and photo records. Real resorts are not touched: both the code
-- range and the "DEMO" internal name must match.
-- Enquiries that were made for a demo resort are kept, with the resort link cleared.
delete from public.resorts
where resort_code in ('TR901', 'TR902', 'TR903', 'TR904', 'TR905')
  and internal_name like 'DEMO%';
