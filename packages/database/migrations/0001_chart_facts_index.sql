alter table charts drop constraint if exists charts_facts_hash_key;
drop index if exists charts_facts_hash_idx;
create index charts_facts_hash_idx on charts (facts_hash);
