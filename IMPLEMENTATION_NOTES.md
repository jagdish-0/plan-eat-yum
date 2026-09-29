# Feasto cooking experience

This iteration adds a redesigned home page, live discovery at `/cook`, pantry discovery at `/cook?mode=pantry`, and recipe instructions / cooking mode at `/cook/[id]`.

## Run

The existing setup guide still applies. The new cooking routes can run with the Next.js app alone:

```powershell
cd app
node node_modules/next/dist/bin/next build
node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3000
```

These direct commands also work when the machine's global npm launcher is broken. The server needs internet access to TheMealDB. Existing account, saved-recipe, and legacy recipe features still require NestJS and MongoDB.

## Design and data

- Cream, burgundy, and muted olive styling; responsive recipe cards and kitchen tools.
- Weekly planning is optional, never a prerequisite for recipe search or cooking.
- `/api/cook` is a server-side Next.js adapter to the existing TheMealDB provider. It uses bounded requests, timeouts, and a one-hour response cache.
- Pantry search checks up to four entered ingredients to find candidates, then checks the full ingredient lists for up to 18 candidate recipes. Results are explicitly described as a selection, not exhaustive coverage.
- Matching is conservative: whole normalized ingredient names and a small set of explicit aliases. Quantities, substitutions, allergies, and nutrition are not inferred.
- The pantry is stored on this browser/device under `feasto.pantry.v1`; it is not account-synced.
- Recipe quantities remain as published. Missing serving counts, times, and nutrition are not fabricated.
- The API is separated from the matching code so another licensed provider can be added later.

## Checks

```powershell
cd app
node --test tests/pantry.test.mjs
node node_modules/next/dist/bin/next build
```

Backend unit tests can be run with `node node_modules/jest/bin/jest.js --runInBand` from `backend`. The three existing test dependency setups were repaired and focused behavior checks added.

## Still to implement

AI recipe generation and image-based pantry input, account-backed pantry quantities, expense history/settlements/exports, retailer checkout, unified legacy recipe/calendar data, accurate nutrition, and production authentication hardening. No paid provider or AI credentials are configured by this iteration.
