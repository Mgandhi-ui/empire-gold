-- Revised plan, 14 Dec 2026: floors 9 to 15 all follow the typical five-home layout.
-- The 8th floor now holds the refuge area, the fitness centre, the society office and one small flat that is not promoted.
-- Safe to run more than once. Nothing is deleted. Run on production 19 Dec 2026.

alter table flats add column if not exists listed boolean not null default true;  -- false = kept in the back office, never shown on the website

-- 15th floor becomes typical: 1502 takes the typical 1 RK size, 1503–1505 are added.
update flats f set type = t.type, carpet_sqft = t.carpet_sqft, carpet_sqm = t.carpet_sqm, updated_at = now()
  from flats t where f.no = '1502' and t.no = '1402' and f.status = 'available';
insert into flats (no, floor, type, carpet_sqft, carpet_sqm, status)
  select '15' || right(no, 2), 15, type, carpet_sqft, carpet_sqm, 'available' from flats where no in ('1403', '1404', '1405')
  on conflict (no) do nothing;

-- Old 8th-floor homes (803 1.5 BHK, 804 1 BHK, 805 1 RK) no longer exist: kept for history, hidden everywhere.
update flats set listed = false where floor = 8;

select floor, count(*) homes, string_agg(no || ' ' || type || ' ' || carpet_sqft, ', ' order by no) from flats where floor >= 8 group by floor order by floor;
