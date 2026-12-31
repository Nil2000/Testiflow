-- "privacy" and "terms" are now app routes, so spaces with those names no longer
-- load. Same suffix as 20261230120000_space_name_unique_slug.
UPDATE "Space"
SET "name" = lower("name") || '-' || "id"
WHERE lower("name") IN ('privacy', 'terms');
