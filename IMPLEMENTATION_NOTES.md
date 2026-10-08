# Feasto implementation status

## Implemented
- Indian-first live recipe discovery with beef, veal and oxtail filtering. Planning stays optional.
- Pantry quantities, common aliases, fractions, compatible unit conversion and shortage calculations. Unknown quantities are explicitly flagged; no density conversions are guessed.
- Configurable server-side AI recipe generation, sign-in requirement, request limits, structured validation, pantry-only checks and saved generated recipes.
- Expense history, multiple payers, exact-paise equal splits, repayments, balances, reversible voids, CSV download and browser Print / Save as PDF.
- Missing ingredients to shopping list, manual price estimates, and BigBasket/Amazon search links. Checkout and final prices remain with retailers.
- One live recipe source for discovery, details, saved recipes, search and calendar. Calendar tracks portions and user-entered calories; unavailable nutrition is marked unknown.
- Chef biographies and external learning links; removed fictional profiles and unsupported recipe attribution.
- Salted scrypt passwords, automatic legacy-password migration, hashed expiring HttpOnly sessions, logout revocation, origin checks, login throttling and authenticated account storage. Profile now uses the shared session.
- Guest device storage, legacy pantry import, and recovery of unsynced account edits from device backups.

## Configuration
Run MongoDB and the Nest backend; run Next.js on port 3000. Direct Node commands work if the global npm launcher is broken:

```powershell
# From backend
node node_modules/@nestjs/cli/bin/nest.js start
# From app, separate terminal
node node_modules/next/dist/bin/next dev -H 127.0.0.1 -p 3000
```

Backend environment: MONGODB_URI, PORT=5000, FRONTEND_ORIGIN. Frontend server environment: BACKEND_URL. For HTTPS deployment set FRONTEND_ORIGIN to the public origin in both services; use production NODE_ENV for Secure cookies.

AI remains disabled until AI_API_URL (full OpenAI-compatible Chat Completions endpoint), AI_API_KEY and AI_MODEL are configured in app/.env.local. Never expose the key with NEXT_PUBLIC_. See app/.env.local.example. The endpoint uses JSON mode and validates returned data: https://developers.openai.com/api/docs/guides/structured-outputs . No live AI request was possible without credentials.

## Verification
- Frontend logic tests: node --test tests/*.test.mjs (10 passed).
- Backend: node node_modules/jest/bin/jest.js --runInBand (19 passed).
- Account integration: from backend, node account-smoke.cjs with both servers running. Creates and removes its own test account; verifies signup, HttpOnly cookie, database persistence, account isolation, logout and login.
- Live recipe endpoint returned 24 recipes, with Indian recipes first.

## Boundaries
Automatic nutrition needs a nutrition data source; calorie tracking currently uses explicitly entered values. Retailer links are not a checkout API. AI output cannot guarantee every requested dish or detect all ingredient references inside prose. Pantry photo recognition, password reset/email verification and shared household invitations are not implemented. Workspace writes currently use last-save-wins rather than collaborative conflict resolution. Existing legacy calendar/cart browser keys are retained, not automatically converted. Before public multi-instance deployment, use shared rate-limit storage and review production infrastructure and dependencies.

Final production build and backend typecheck passed. Existing lint warnings remain. All eight checked page routes returned HTTP 200. Browser interaction verification was not completed because the preview navigation failed; account integration and recipe endpoint checks ran successfully.

## Generated recipes and nutrition (October 2026)
- Configured Gemini 3.5 Flash-Lite after the provider explicitly rejected 2.5 Flash-Lite for new users. Free-tier availability is subject to Google quotas; no billing settings were changed.
- Generated recipes include descriptions, original servings, estimated prep/cook times, difficulty, equipment, tips, ingredient quantities and guided cooking steps.
- USDA FoodData Central supplies energy, protein, carbohydrate and fat values per 100 g. Measured gram quantities take precedence; AI-estimated gram weights for volumes/counts are labelled. Matched food descriptions are inspectable. Missing matches keep totals unavailable rather than silently using zero.
- Serving preview scales ingredient amounts and total estimated calories. Saved recipes and pantry/shopping actions retain original quantities, explicitly labelled in the UI. Calendar selection prefills available USDA calorie estimates and retains their source.
- A clearly labelled, previously generated rice sample is included for demonstrations when AI quota or internet access is unavailable. It is not presented as fresh generation.
- Add USDA_API_KEY to app/.env.local. Gemini uses AI_API_URL, AI_API_KEY and AI_MODEL. Keys remain server-only.
- Live generation smoke test: backend/generation-smoke.cjs (development app on 3001 and backend running). Creates/deletes its own test account. Successful test: 6 cooking steps, 3/3 USDA ingredients matched, 277.5 estimated kcal per serving.
- Browser checked generated detail display, serving preview (2 to 4 servings) and guided cooking. Logic tests: 14 passed.
- References: https://fdc.nal.usda.gov/api-guide/ and https://ai.google.dev/gemini-api/docs/openai .

October 8 fix: Non-strict AI generation accepts an empty pantry on both client and server. Workspace loading handles empty HTTP bodies for new accounts, fixing disabled Save buttons. Recipe save status and retry controls now appear next to details; retries deduplicate recipes. Live regression test confirmed empty initial library, generation with no pantry, database save and reload. 14 logic tests passed.
