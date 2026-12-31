-- Space.name is the public URL segment. Rename only the names that cannot work
-- as one (encoded by the browser, reserved, or duplicated); working links stay.
-- Matches toSpaceSlug and reservedPathSegments in apps/web/lib/routes.ts.
WITH base AS (
  SELECT
    "id", "name", "isPublished", "deletedAt", "createdAt",
    "name" ~ '^[A-Za-z0-9_.!~*''()-]+$'
      AND "name" NOT IN ('.', '..')
      AND lower("name") NOT IN ('dashboard', 'space', 'buy-premium', 'auth', 'api', 'embed', 'not-found', 'signed-in-home', '404', '_next', 'og')
      AS "works",
    trim(BOTH '-' FROM regexp_replace(
      lower(regexp_replace(normalize("name", NFKD), U&'[\0300-\036F]', '', 'g')),
      '[^a-z0-9]+', '-', 'g'
    )) AS "slug"
  FROM "Space"
), target AS (
  SELECT *, CASE WHEN "works" THEN "name" ELSE COALESCE(NULLIF("slug", ''), 'space') END AS "candidate"
  FROM base
), ranked AS (
  SELECT *, row_number() OVER (
    PARTITION BY "candidate"
    ORDER BY "works" DESC, ("deletedAt" IS NULL) DESC, "isPublished" DESC, "createdAt", "id"
  ) AS "position"
  FROM target
)
UPDATE "Space"
SET "name" = CASE
  WHEN ranked."position" = 1
    AND ranked."candidate" NOT IN ('dashboard', 'space', 'buy-premium', 'auth', 'api', 'embed', 'not-found', 'signed-in-home', '404', 'og')
    THEN ranked."candidate"
  ELSE ranked."candidate" || '-' || ranked."id"
END
FROM ranked
WHERE ranked."id" = "Space"."id"
  AND (NOT ranked."works" OR ranked."position" > 1);

-- CreateIndex
CREATE UNIQUE INDEX "Space_name_key" ON "Space"("name");
