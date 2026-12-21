# Daydreamer — project handoff for Claude

**Date:** 21 December 2026  
**Purpose of this document:** Give Claude enough context to understand, maintain and extend the Daydreamer app without breaking its product rules.

## Start here

Before changing anything, read these project files in this order:

1. `docs/brief.md` — the product specification and authoritative arithmetic.
2. `docs/sketch.html` — the visual reference for screens, order and labels.
3. `AGENTS.md` — project architecture, security, testing and linting rules.
4. `roadmap.md` — completed work and remaining gaps.
5. This handoff — a concise map of the whole app.

If a new instruction conflicts with the brief or the visual reference, stop and ask the owner. Do not silently choose a different product behavior.

## 1. What Daydreamer is

Daydreamer helps a corporate professional explore a way out of their job through one of three paths:

- run their own business;
- take a long break;
- stop working for good.

The person answers a short interview, describes the life they want, enters their own financial figures, and sees scenarios for what that life could cost, how much their savings already fund, and when they might be able to go. Every important number can be changed.

Daydreamer is an educational planning tool. It provides **scenarios, not predictions or advice**. It must not tell someone to quit a job, invest in a particular way, or make another financial decision.

The intended tone is warm, hopeful, calm and plain-spoken. Say **“you could”**, never **“you should”**.

## 2. Non-negotiable product rules

These rules apply to every screen and every change:

- Never invent a figure, source, story or place.
- Every displayed number must come from a reference table, the person, or a checked AI estimate.
- Label AI money figures exactly **“Estimate, not checked”** until the person changes them; after that, label them **“Your figures”**.
- Show the source, source date and status beside sourced figures. A partial total must say what is missing.
- Never show or price a place in a country listed in `left_out`. Show **“We do not cover places in [country]”**, its reason and its official link instead.
- US rent must come from `us_rents`, never from AI.
- The country ranking has no default order. Show nothing until at least one slider is moved above zero, and call it **“your ranking”**, never an official ranking.
- No account is required for the interview or reveal. Email sign-in is intended for saving a plan.
- Do not ask for a name, employer or bank details.
- Only a plan’s owner may read or change it. Every table must have row-level security.
- AI calls run only on the server. Never expose a private key in browser code, source control or chat.
- Under **“Plan the money”**, always show exactly:  
  **“These are scenarios, not predictions or advice. Returns are before tax and fees.”**
- The app must work on phones and in dark mode.

## 3. Main screens and routes

| Route | Screen | What it does |
|---|---|---|
| `/` | Front page | Explains the product, offers email-link sign-in and guest access, and links to the four main screens. Live reference rows supply the place and country counts. |
| `/auth` | Sign in | Sends a passwordless email link and offers guest access. |
| `/dream` | Tell us the dream + reveal | Runs the interview beside a growing dream sentence and postcard, then shows costs, funding and a first step. |
| `/my-money-plan` | Plan the money | Lets the person change savings, contributions, income after going, investment mix, returns, price rises and a market fall; shows dates, chart, mix comparison and after-going scenarios. |
| `/my-journey` | Your journey | Shows funding progress, editable monthly check-in figures and stamps for real steps. |
| `/postcard` | What friends see | Shows a share-oriented postcard with the dream, percentage funded and stamps, but no dollar figures. The date can be omitted. |
| `/admin` | Owner administration | Protected reference-table editing, CSV upload and Unsplash photo selection. |

`Shell` in `src/components/Shell.tsx` provides the shared navigation, sky panel and footer. Pages should not create their own competing header or footer.

## 4. The interview

The interview normally has six questions, with an additional business-kind question when relevant:

1. **What would you do with your days?**  
   Run my own business; Take a long break; Stop working for good.
2. **Where?**  
   Stay where I am; choose a listed place; type another place; or use the country-ranking flow.
3. **Who is coming with you?**  
   Just me; Me and a partner; My family, with kids. Family answers include adults and children.
4. **When would you like to go?**  
   Within a year; one to three years; three to five years; no date yet.
5. **What is holding you back most?**  
   Money; fear it will not work; feeling too old; not sure what to do.
6. **Two numbers**  
   Savings available to spend and current monthly spending.

Every question except the final one supports a typed answer. Listed answers advance the flow. The flow has a progress indicator, Back navigation and brief encouraging pauses. These pauses are presentation only and must not alter the saved answers.

The right-hand postcard and dream sentence develop as answers arrive. After the final question, the reveal shows the relevant business figures, three monthly-cost levels, editable cost lines, moving cost, funding figures, visa information and a small first step.

### Place selection and exclusions

- Listed places use the sourced rows in `places` and `cost_lines`.
- A typed or unlisted place goes through the server-side `pricePlace` flow.
- `left_out` is checked both before the AI request and against the AI’s normalized answer.
- If exclusion data cannot be read, the place must not be priced.
- A place already present in `places` is returned to the sourced-data path.
- US places use HUD rent data and US-average assumption rows, not AI monthly costs.
- Estimated non-US places use checked AI figures and show **“Estimate, not checked”**.
- The visa line for an estimated place outside the US is **“Check the official page”**.

The current Where box performs its lookup when **Search** is pressed. As-you-type suggestions over all `world_cities` rows remain unfinished.

## 5. The money model

All shared calculations live in `src/lib/arithmetic.ts` as plain functions with no screen code. Screens transform reference and plan data through `src/lib/dream.ts`, then call those shared functions. Do not duplicate financial formulas in components.

All calculated amounts are US dollars. Rates inside arithmetic functions are decimals; percentage fields in the UI hold percentages as typed.

### Core rules

- **Household multiplier:** `1 + 0.5 × additional adults + 0.35 × children`.
- **Monthly cost:** Sum the selected place and level’s cost lines, adjusted for household. Staying put uses the person’s current monthly spending.
- **Months to fund:** Business = months before owner pay, clamped to 1–120; long break = 9; stopping work = 312 (26 years).
- **Business pay:** Off by default. The person may count none, low, middle or high pay. It ramps in linearly until the months-before-pay point.
- **Monthly shortfall:** Monthly cost minus other income and counted business pay, never below zero.
- **Funding needed:** One-off costs plus every monthly shortfall over the funding period.
- **Months funded:** After subtracting one-off costs, count consecutive monthly shortfalls covered by savings.
- **Share funded:** Savings divided by funding needed, rounded to a whole percent and capped at 100.
- **Amount needed per month for a chosen date:** Funding gap divided by months remaining, rounded up to the next $10. This reveal-only figure ignores returns.
- **Growth:** Convert annual returns and price rises to monthly rates with `(1 + annualRate)^(1/12) - 1`; normalize portfolio weights; add monthly contributions after growth.
- **Funding date:** First month, up to 600, when the balance reaches the inflation-adjusted target. Month 0 means the person can go now.
- **Market fall:** At the normal funding month, reduce the balance by `index-fund share × fall fraction`, then continue the projection.
- **After going:** Project inflation-adjusted income, spending and portfolio growth; report when money runs out, when income first covers spending and the lowest balance.
- **Caution:** Show it when the funding date is under 60 months away and any money is in index funds.

### US-specific rules

For an unlisted US place:

- Match HUD’s county or New England town row in `us_rents`.
- Frugal starts with a studio, Typical with one bedroom and Comfortable with two bedrooms.
- Add one bedroom for every two children, capped at four bedrooms.
- Groceries use USDA person costs and the household-size adjustment: +20% for one, +10% for two, +5% for three, 0% for four, −5% for five or six, and −10% for seven or more.
- The total is marked **Partial**.
- By the owner’s explicit decision, groceries and health cover currently count adults only because the supplied assumptions lack children’s figures. The UI says children are not counted yet. Do not quietly change this to treating children as adults.
- Eating out currently has one supplied figure, so it does not vary by level.

### Country ranking

Only rows marked ranked participate. Each country receives percentile-style scores for:

- lower price level;
- higher life rating;
- higher life expectancy.

The three scores are combined using the person’s slider weights. Zero total weight returns no ranking. The UI may show the top 10 and optionally the top 100, with source names and travel-advisory flags.

## 6. Reference data and access

The section 4 data model includes:

| Table | Purpose |
|---|---|
| `places` | The 32 listed places, three cost totals, visa information, moving cost and picture metadata. |
| `cost_lines` | Itemized monthly costs by place and level, with fact, source, link, date and status. |
| `assumptions` | Exchange rates, return and inflation assumptions, US food and health figures, and ranking assumptions. |
| `countries` | Country ranking inputs and metadata; 221 supplied rows, 129 rankable in the source dataset. |
| `largest_cities` | Up to ten major urban areas per country. |
| `left_out` | Excluded countries or areas, with reason, official source, link and date read. |
| `us_rents` | HUD fair-market rents by US county and New England town, studio through four bedrooms. |
| `photos` | Candidate and selected Unsplash photos, photographer details and attribution links. |
| `world_cities` | The large city/town reference list; 137,684 supplied rows. |
| `stories` | Real-story references; currently no supplied story rows. |
| `plans` | Intended owner-specific saved answers and edited figures. |

Supporting access-control tables include `user_roles` and the protected admin-email allowlist. Reference data is publicly readable but admin-editable. Plans must be owner-only.

The CSV source files for the smaller tables are in `docs/data/`. The large city file is handled through the admin uploader.

`src/lib/admin/table-specs.ts` is the single description of table columns, CSV headings and row keys. The editor, uploader and SQL helper all use it. A schema or CSV-column change must update this specification and the database migration together.

CSV imports upsert by the defined key, so loading the same file twice must not create duplicates. The browser uploader reads incrementally, sends batches of 1,000, displays progress and keeps per-file resume progress. The large city list has a generated repeatable row key so repeated rows remain distinguishable without causing duplicates on reimport.

## 7. Accounts, privacy and administration

- Sign-in uses a passwordless email link through Lovable Cloud auth.
- Guest access to the interview remains available.
- Shared account state comes from `src/lib/account.ts`, using verified identity and the protected role check.
- Admin navigation appears only when that role check succeeds.
- The admin role is stored in `user_roles` and granted by a database trigger to addresses in the protected admin allowlist. Never authorize admin access by comparing an email address in browser code.
- Sign-out cancels and clears cached queries before ending the session and replacing the current URL, so private cached rows and admin options are removed.
- `/admin` sits behind an authenticated route and owner-only admin checks, but UI guards are not a substitute for database row-level security or checks inside server functions.

### Important persistence limitation

`PlanProvider` currently holds `PlanState` in memory while moving between screens. The code comment explicitly says answers are not saved or sent anywhere. Email sign-in exists, but durable saved-plan loading and saving are not wired yet. Do not describe sign-in as proof that a plan has been saved.

## 8. AI calls

AI code is split across:

- `src/lib/ai.functions.ts` — public server-function entry points with Zod input validation;
- `src/lib/ai.server.ts` — Lovable AI Gateway requests and place-pricing orchestration;
- `src/lib/ai-checks.ts` — response schemas, range checks, text limits, safe fallbacks and place/exclusion matching.

The six implemented calls are:

1. Read a typed **what would you do** answer.
2. Read a typed **who is coming** answer.
3. Read a typed **when** answer relative to the current date.
4. Read a typed **what is holding you back** answer and propose one small first step.
5. Identify and estimate a place.
6. Estimate business opening cost, owner pay and months before pay.

The current model call requests strict JSON and treats visitor text as data, not instructions. Every reply is validated before a screen can use it. Invalid or failed calls return a stated fallback for text interpretation; money fields remain empty when no trustworthy figure exists.

Notable current validation limits include:

- typed server-function input: 120 characters;
- adults: 1–8; children: 0–8;
- typed timing: 0–600 months;
- place monthly cost: Frugal $200–$30,000, Typical $200–$40,000, Comfortable $200–$60,000, in nondecreasing order;
- moving cost: $0–$60,000;
- business opening range: low $0–$5 million and high $0–$10 million;
- owner monthly pay range: low $0–$100,000 and high $0–$200,000;
- months before business pay: 1–120.

A first step is rejected if it tells the person to quit, resign, leave their job or says **“should”**.

For US places, the AI may still supply a moving-cost estimate; only its monthly living costs are discarded in favor of the HUD and assumptions path.

## 9. Unsplash photos

The admin photo picker searches Unsplash on the server by place name. A selected photo stores:

- Unsplash’s image address;
- photographer name;
- photographer page link;
- photo page link.

Postcards must load the image from Unsplash’s own address and show **“Photo by [name] on Unsplash”**, with both required links. The app also reports photo use to Unsplash when possible.

The picker requires `UNSPLASH_ACCESS_KEY` in server-side secrets. Until that key is supplied, search is unavailable and postcards retain their illustrated scene. Never put this key in browser code or the repository.

## 10. Visual direction

The design combines three references without copying their branding:

- **Noom:** one question at a time, visible progress and short encouragement to help people finish.
- **Headspace:** warmth, optimism, friendly illustration and simple navigation.
- **Decagon:** modern color, large calm typography, polished website sections and a professional overall frame.

The current visual language is a periwinkle-to-pink sky, an orange sun and simple horizon drawing, soft off-white surfaces, rounded content panels, near-black squared-off buttons and a dark footer. It should feel like a complete website, not a small app inside a box.

Colors, sky gradient, shadow and typefaces are semantic tokens in `src/styles.css`. Shared controls live in `src/components/money-plan/fields.tsx`. Do not hard-code a separate palette in individual screens; preserve dark-mode behavior.

## 11. Code map

| Path | Responsibility |
|---|---|
| `src/routes/` | TanStack Start file-based routes and page metadata. |
| `src/components/Landing.tsx` | Public front page. |
| `src/components/SignIn.tsx` | Shared email-link and guest account entry. |
| `src/components/Shell.tsx` | Shared website frame, navigation, sign-out and footer. |
| `src/components/dream/` | Interview, typed answers, place choice, cost lines and reveal. |
| `src/components/money-plan/` | Money inputs, results, chart and after-going scenarios. |
| `src/components/admin/` | Table editor, CSV uploader and photo picker. |
| `src/lib/plan-state.ts` | The single `PlanState` shape and defaults. |
| `src/lib/plan-store.tsx` | Shared in-memory plan provider. |
| `src/lib/dream.ts` | Converts reference rows and `PlanState` into display and arithmetic inputs. |
| `src/lib/arithmetic.ts` | All shared financial, household, US-cost and ranking calculations. |
| `src/lib/reference.ts` | `useReference()`, exposing root-loaded reference rows to every screen. |
| `src/lib/ai.*` | Server entry points, AI calls and response checks. |
| `src/lib/admin/table-specs.ts` | Canonical table and CSV mapping. |
| `src/lib/account.ts` | Verified current account and protected role result. |
| `src/styles.css` | Tailwind v4 theme and design tokens. |
| `docs/brief.md` | Product specification. |
| `docs/sketch.html` | Visual reference. |

The stack is React 19, TypeScript, TanStack Start/Router, Vite, Tailwind CSS v4, TanStack Query and Lovable Cloud. Server functions use `createServerFn`; server-only helpers use `.server.ts`. The published server runtime is Cloudflare Workers, so avoid Node-only assumptions and module-scope I/O or randomness.

Reference rows are loaded once by the root route and consumed through `useReference()`. Screens should not query tables independently or maintain competing copies.

## 12. Testing and working style

Run the relevant checks after changes:

```bash
bun run test
bun run lint
```

`src/lib/arithmetic.test.ts` contains the brief’s section 8 cases A–I and additional plan, household, US-cost and ranking coverage. Ranking tests use unchanged workbook figures in `src/test/fixtures/countries.json` so they remain reproducible.

Whenever `src/lib/arithmetic.ts` changes, all section 8 arithmetic cases must pass. Do not weaken an existing expectation to make a change pass. Add a focused test for any new rule that determines what the app allows, charges or computes.

Other current tests cover account/admin-role behavior, AI response checks and CSV row mapping/upload behavior.

Lint uses Oxlint. Fix findings in code rather than disabling rules, adding ignores or casting around them. In particular, handle promises, avoid unchecked `as` casts, use `toSorted()`/`toReversed()`, keep impure operations out of render, define components at module level and split files before they exceed 600 lines.

## 13. Current gaps and cautions

Check `roadmap.md` for the latest state. At the time of this handoff, the important unfinished or limited areas are:

- Durable plan save/reopen and account-linked plan state are not wired; current plan state is in memory.
- As-you-type city suggestions over `world_cities` are not built; the typed place box searches on demand.
- Monthly check-in figures and stamps exist in the UI, but reminder emails and durable check-in history are not complete.
- The postcard screen exists, but a public shareable-card link is not complete.
- Partner invitations are not complete.
- **Find sources** web search is not complete.
- Story matching is not complete, and no story rows have been supplied.
- The test-mode paywall in front of Plan the money is not built.
- Unsplash search needs the owner to provide the access key; chosen-photo behavior cannot be used until then.
- US grocery and health figures omit children by explicit owner decision, and the UI discloses this.

Do not represent these unfinished items as working. Conversely, the six server-side AI calls, reference-table reads, admin editing/upload, authentication, sign-out and the four main screen front ends already have implementations; inspect them before rebuilding anything.

## 14. Good default behavior for Claude

When asked to extend Daydreamer:

1. Restate the affected product rule briefly and identify the relevant existing module.
2. Preserve the interview order, labels, shared plan state and single arithmetic module.
3. Reuse table specifications, reference loading and shared design tokens.
4. Validate all external or AI-provided values at the server boundary.
5. Keep private credentials on the server and preserve row-level security.
6. Add or update focused tests for calculation and access rules.
7. Check phone and dark-mode layouts for visual changes.
8. Report any invented placeholder content rather than presenting it as real; preferably leave money fields empty for the person instead.
9. Clearly separate implemented behavior from proposals and remaining work.

The central design principle is: **help someone explore a possible life honestly, without pretending uncertainty is fact and without telling them what to do.**
