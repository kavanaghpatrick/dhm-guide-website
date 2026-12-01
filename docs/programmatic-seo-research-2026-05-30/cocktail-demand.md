# Cocktail × Hangover — Search Demand Validation

**Date:** 2026-05-30
**Goal:** Measure REAL search demand for "cocktail + hangover" queries to decide which specific cocktails (if any) deserve programmatic SEO pages on DHM Guide. Separate the handful of cocktails with genuine demand from the long tail that has none (which would become unindexed "DCNI" bait).

## Headline

**Of the ~35 candidate cocktails, ~13 have clear page-worthy "cocktail + hangover" demand, ~6 are borderline, and ~16 have little-to-no demand (of which ~6 are flat zero).** But the biggest, most commercially-aligned opportunity is **category-level** ("worst cocktails for a hangover" / "drinks that won't give you a hangover"), which autocompletes far more richly than any single cocktail.

**The ~13 with real demand:** Bloody Mary, Gin & Tonic, Margarita, Jägerbomb, Vodka Red Bull, Espresso Martini, Mimosa, Sangria, Aperol Spritz, Daiquiri, Mojito, Vodka Cranberry, Rum & Coke. (Rum & Coke and Vodka Cranberry qualify largely via their **parent spirit** — see the parent-spirit caveat below; this matters a lot for synthesis.)

Important nuance: raw demand splits into **two different intents** that need different page types:
- **"Does X cause / why does X give me a hangover"** (most cocktails) — informational, fits a DHM "drink + prevention" angle.
- **"Is X good FOR a hangover / X hangover cure"** (Bloody Mary especially, and the *cure* slice of Gin & Tonic) — remedy intent, a different archetype.

---

## Method

### Primary signal — Google Autocomplete API (free, no auth, reliable)

Google Autocomplete returns the actual query completions real users type. A cocktail that produces autocomplete suggestions for "`<cocktail> hangover`" (and its variants) has demonstrated real, indexed search demand; one that returns nothing across every phrasing has effectively zero demand. Stronger and less gameable than third-party keyword tools.

Endpoints (both work; firefox client returns the cleanest `[query, [suggestions]]` arrays):
```
https://suggestqueries.google.com/complete/search?client=firefox&q=<query>&hl=en
https://www.google.com/complete/search?client=chrome&q=<query>&hl=en
```

**Three probe passes** (Python + urllib, 20s timeout, ~0.5s polite sleep; raw JSON archived):

1. **Pass 1** (`cocktail_results.json`) — all 35 cocktails × 5 query forms (firefox): `<cocktail> hangover`, `do <cocktail> give you a hangover`, `why does <cocktail> give me a hangover`, `<cocktail> hangover cure`, `does <cocktail> cause hangover` + 10 generic/category probes.
2. **Pass 2** (`verify_results.json`) — re-probe of low/zero cocktails via **chrome** endpoint + plurals and aliases (`margaritas`, `cosmo`, `dark n stormy`, `cachaca`, `g and t`) to rule out phrasing artifacts.
3. **Pass 3** (`verify2_results.json`) — remaining seeds (margarita, espresso martini, Long Island, jägerbomb, vodka red bull, pornstar martini, rum & coke, vodka cranberry) probed via parent spirit (tequila, jägermeister, rum) + category/comparison intent probes.

### Two demand metrics (both reported)

- **`merged.json`** — raw distinct hangover-containing suggestions. **This OVER-counts**: it catches movie titles ("hangover 4" under gin), bands ("old school hangover band"), and word collisions ("manchester hangover" under manhattan, "london hangover" under long island).
- **`strict.json`** (the metric used for ranking below) — keeps only suggestions where **the cocktail name (or its core spirit/alias) genuinely co-occurs with "hangover"**, after removing a noise blocklist (movie/band/soup/crossword/recipe-gif/place-name collisions). This is the trustworthy demand figure.

### Secondary signal — Reddit/forum + trend

WebSearch returned **empty bodies for every query this session** (the prior agent's reported issue recurred), so secondary signal is qualitative/known-reputation only. **Autocomplete is the primary and far stronger signal**, and the analysis leans on it as intended.

---

## Primary Evidence — Ranked Demand (STRICT relevance, noise removed)

Two columns matter: **STRICT** = suggestions containing the **cocktail name** + hangover (noise removed); **+spirit** = STRICT plus genuine **parent-spirit** hangover suggestions (e.g. "does rum give bad hangovers", "tequila hangover reddit", "gin hangover anxiety") that a page on that cocktail would also target. For spirit-defined drinks (Rum & Coke, Margarita, Whiskey Sour, etc.) the +spirit column is the truer demand picture; for composed/branded drinks (Espresso Martini, Aperol Spritz) the two are ~equal.

| Tier | Cocktail | STRICT (name) | +spirit | Dominant intent |
|------|----------|-------------:|--------:|-----------------|
| **HIGH** | Bloody Mary | 28 | 28 | *cure* ("is it good for a hangover") |
| **HIGH** | Gin & Tonic | 13 | ~22 | mixed: cause + cure + "less hangover" |
| **HIGH** | Margarita | 13 | ~28 (via tequila) | cause + "why do margaritas give me" |
| **HIGH** | Jägerbomb (Jägermeister) | 13 | 13 | cause ("does jäger give you a hangover") |
| **HIGH** | Vodka Red Bull | 8 | 8 | cause ("worst hangover") |
| **MEDIUM** | Espresso Martini | 6 | 6 | cause + sleep/next-day + trend |
| **MEDIUM** | Mimosa | 6 | 6 (+champagne) | cause + "good for hangover" |
| **MEDIUM** | Sangria | 6 | 6 | cause ("does it give you a bad hangover") |
| **MEDIUM** | Aperol Spritz | 5 | 5 | cause ("does it give you a hangover") |
| **MEDIUM** | Daiquiri | 5 | 5 (+rum) | cause (strawberry daiquiri) |
| **MEDIUM** | Mojito | 5 | 5 | cause |
| **MEDIUM** | Vodka Cranberry | 5 | ~12 (via vodka) | cause + "no hangover" |
| **MEDIUM** | Rum & Coke / Cuba Libre | 2 | ~17 (via rum) | cause ("does rum give bad hangovers") |
| **BORDERLINE** | Amaretto Sour (Disaronno) | 4 | 4 | cause |
| **BORDERLINE** | Long Island Iced Tea | 4 | 4 | cause — modest volume, high reputation |
| **BORDERLINE** | Negroni | 4 | 4 | cause |
| **BORDERLINE** | Moscow Mule | 3 | 3 | cause |
| **BORDERLINE** | Old Fashioned | 3 | 3 | thin |
| **BORDERLINE** | Cosmopolitan | 2 | 2 | thin |
| **LOW** | Tequila Sunrise | 1 | (tequila covered by margarita) | single completion |
| **LOW** | Whiskey Sour | 1 | ~3 (via whisky) | mostly parent whisky |
| **LOW** | White Russian | 1 | 1 | single completion |
| **LOW** | Mai Tai | 1 | 1 | single completion |
| **LOW** | Piña Colada | 1 | 1 | single completion |
| **LOW** | French 75 | 1 | 1 | single completion |
| **LOW** | Appletini | 1 | 1 | single completion |
| **LOW** | Hurricane | 1 | 1 | single completion |
| **LOW** | Caipirinha | 1 | 1 | single completion |
| **LOW** | Manhattan | 1 | 1 | single completion |
| **~ZERO** | Paloma | 0 | 0 | no genuine completion |
| **~ZERO** | Dark 'n' Stormy | 0 | 0 | nothing across all passes |
| **~ZERO** | Pornstar Martini | 0 | 0 | nothing across all passes |
| **~ZERO** | Sex on the Beach | 0 | 0 | nothing across all passes |
| **~ZERO** | Singapore Sling | 0 | 0 | nothing across all passes |
| **~ZERO** | Tom Collins | 0 | 0 | nothing across all passes |

> **Why the raw `merged` count differs from STRICT:** e.g. Old Fashioned shows 18 raw but only 3 strict — the rest were "old fashioned hangover **soup** recipe", "old school hangover **band**", "old style hangover remedy **crossword**". Manhattan shows 6 raw / 1 strict ("manchester hangover", "is there a hangover 4"). The STRICT column is the floor; the +spirit column is the realistic ceiling for spirit-defined drinks.
>
> **The parent-spirit caveat is the single most important nuance for synthesis:** Rum & Coke looks dead at STRICT=2 but the *rum* hangover query cluster is large (does rum give bad hangovers / spiced/dark/white rum hangover / rum hangover reddit). The same is true for Margarita↔tequila (very large), Vodka Cranberry/Vodka Red Bull↔vodka, Gin & Tonic↔gin. A page should target the cocktail name AND its parent spirit.

---

## Actual Suggestion Strings (proof)

### HIGH demand

**Bloody Mary (28)** — overwhelmingly *cure* intent:
`bloody mary hangover` · `bloody mary hangover cure` · `is bloody mary good for hangover` · `bloody mary for hangover reddit` · `does bloody mary help hangover` · `bloody mary mix for hangover` · `virgin bloody mary for hangover` · `do bloody marys give you a hangover` … (28 total)

**Gin & Tonic (22)** — both cause and cure, plus "lighter hangover" angle:
`gin and tonic hangover` · `does gin and tonic give you a hangover` · `gin and tonic hangover cure` · `gin and tonic less hangover` · `gin and tonic no hangover` · `why does gin and tonic not give you a hangover` · `are gin hangovers bad` · `gin hangover anxiety` · `pink gin hangover` …

**Rum & Coke / Cuba Libre (2 name; ~17 with rum)** — qualifies via parent spirit:
`rum and coke hangover` · `rum and coke no hangover` · plus the large rum cluster a page would target: `does rum give bad hangovers` · `are rum hangovers worse` · `dark rum hangover` · `spiced rum hangover` · `malibu rum hangover` · `bacardi rum hangover` · `rum hangover cure` · `rum hangover reddit` …

**Margarita (13 name; ~28 with tequila)**:
`margarita hangover` · `margarita hangover cure` · `do margaritas give you a hangover` · `can one margarita give you a hangover` · `spicy margarita hangover` · `cutwater margarita hangover` (RTD brand) · plus a very large parent-tequila cluster: `tequila hangover reddit` · `tequila hangover cure` · `tequila hangover vs vodka` · `why do margaritas give me a hangover` …

**Jägerbomb / Jägermeister (13)**:
`jagerbomb hangover` · `jager hangover` · `does jagermeister give you a hangover` · `does jagermeister cause bad hangover` · `jagermeister hangover reddit` · `jägermeister hangover cure` …

**Vodka Red Bull (8)**:
`vodka red bull hangover` · `does vodka red bull give you a hangover` · `does vodka red bull cause the worst hangover` · `vodka redbull hangover cure` · `vodka redbull hangover reddit` …

**Vodka Cranberry (5 name; ~12 with vodka)**:
`vodka cranberry hangover` · `does vodka cranberry give you a hangover` · `is vodka cranberry good for hangovers` · `vodka cranberry no hangover` · `vodka cran hangover` · plus vodka cluster: `why does vodka give me a hangover` · `why does vodka not give you a hangover` · `does wine or vodka give you a worse hangover` …

### MEDIUM demand

**Espresso Martini (6):** `espresso martini hangover` · `do espresso martinis give you a hangover` · `espresso martini hangover cure` · `espresso martini hangover reddit` · `espresso martini hangover remedy` · `espresso martini no hangover`  *(plus strong trend momentum and a unique caffeine-disrupts-sleep angle — see notes)*
**Mimosa (6):** `mimosa hangover` · `mimosa hangover cure` · `do mimosas give you a hangover` · `do mimosas cause hangovers` · `mimosa good for hangover` · `are mimosas good for hangovers`
**Sangria (6):** `sangria hangover` · `does sangria give you a hangover` · `does sangria give you a bad hangover` · `does sangria cause hangovers` · `sangria hangover cure` · `sangria hangover reddit`
**Aperol Spritz (5):** `aperol spritz hangover` · `does aperol spritz give you a hangover` · `does aperol spritz cause hangover` · `aperol spritz no hangover` · `aperol spritz hangover reddit`
**Daiquiri (5):** `daiquiri hangover` · `strawberry daiquiri hangover` · `strawberry daiquiri hangover symptoms` · `hangover daiquiris` · `hawaiian hangover daiquiri`
**Mojito (5):** `mojito hangover` · `do mojitos give you a hangover` · `do mojitos cause hangovers` · `no hangover mojito` · `gsm blue mojito hangover`
**Vodka Cranberry (5; ~12 w/ vodka)** and **Rum & Coke (2; ~17 w/ rum)** — see HIGH section above; both qualify on parent-spirit volume.

### BORDERLINE (3–4 suggestions — standalone page is marginal; better as category-page rows)

Amaretto Sour/Disaronno (4: `amaretto sour hangover` / `does amaretto give you a hangover` / `does disaronno give you a hangover`), Long Island Iced Tea (4 — see note), Negroni (4: `negroni hangover` / `negroni no hangover` / `does negroni give hangover`), Moscow Mule (3: `moscow mule hangover` / `do moscow mules give you hangovers` / `moscow mule no hangover`), Old Fashioned (3), Cosmopolitan (2: `cosmopolitan hangover` / `cosmo hangover`).

> **Long Island Iced Tea** is the case where autocomplete most *understates* true intent: only 4 strict suggestions survive, yet the drink's entire reputation is "the one that destroys you." Modest autocomplete volume, high known intent, low competition. Judgment call — a defensible standalone page OR a flagship row in the "worst cocktails" category page.

### LOW (single completion — do NOT build standalone pages)

Tequila Sunrise (1; tequila itself is covered by the Margarita page), Whiskey Sour (1 name; whisky has a small parent cluster), White Russian (1), Mai Tai (1), Piña Colada (1), French 75 (1), Appletini (1), Hurricane (1), Caipirinha (1), Manhattan (1). Each returns essentially just "`<cocktail> hangover`" with no intent variants — not enough to rank a dedicated page.

### ~ZERO demand — DO NOT build pages (DCNI risk)

**Paloma, Dark 'n' Stormy, Pornstar Martini, Sex on the Beach, Singapore Sling, Tom Collins.** Returned nothing genuine for any hangover phrasing across firefox + chrome, plurals, and parent-spirit probes (e.g. cachaça for caipirinha was checked; tequila-for-paloma surfaces under margarita instead). Pages for these would almost certainly become DCNI bait — the exact failure mode this research exists to prevent.

---

## Category-Level Demand (the bigger opportunity)

Generic/comparison probes autocompleted very strongly — this is where the aggregate volume and the cleanest commercial intent concentrate:

| Probe | Sample completions |
|-------|--------------------|
| `worst alcohol for hangover` | worst alcohol for hangovers (reddit), worst spirits for hangovers, best and worst alcohol for hangover, worst alcohol for hangxiety |
| `best alcohol for no hangover` | best liquor for no hangover (reddit), best clear/dark liquor for no hangover, best canned alcohol for no hangover |
| `drinks that don't give you a hangover` | cocktails / mixed drinks / tequila drinks that don't give you a hangover, …that don't give you a *bad* hangover |
| `cocktails that won't give you a hangover` | vodka/tequila drinks that won't give you a hangover, drinks that won't give you a bad hangover |
| `which alcohol has least hangover` | which liquor has least hangover, which alcohol gives no hangover, …reddit |
| `which drink has the worst hangover` | which alcohol/drinks have the worst hangover, which alcohol has the least hangover |

Google itself completes **`do margaritas give you a` → "...hangover"** and **`do espresso martinis give you a` → "...hangover"** — the only two cocktails surfacing at this category-framing level, independently corroborating them as standout individual queries.

**Implication:** Two or three strong **comparison/listicle** pages — "Which cocktails give the worst hangovers" and "Best low/no-hangover cocktails (drinks that won't wreck you)" — likely capture more aggregate demand than the long tail of individual pages, and align perfectly with a DHM/hangover-supplement affiliate CTA. The BORDERLINE and LOW cocktails belong as **rows/sections inside these**, not as standalone URLs.

---

## Secondary Signal — Reddit / Forum + Trend (qualitative; WebSearch unavailable)

WebSearch returned empty bodies for all queries this session, so this is reputation-based, not freshly scraped. The `reddit` suffix appearing *inside autocomplete itself* is the usable proxy for organic discussion:
- **Strong "reddit" autocomplete presence** (= active forum discussion): margarita/tequila, gin & tonic, jägermeister, vodka red bull, espresso martini, aperol spritz, sangria, negroni, bloody mary, long island. These all show `<term> hangover reddit` as a real completion.
- **Trend momentum:** Espresso Martini is the defining trending cocktail of the era (caffeine-disrupts-sleep → worse-next-day is a genuinely unique, content-rich angle). Aperol Spritz also trending (milder ABV → softer "hangover" framing).
- **Reputation-driven (intent > volume):** Long Island Iced Tea, Jägerbomb, Vodka Red Bull — notorious "destroyer" drinks; demand is real even where volume is modest.

Where autocomplete and reputation diverge (Long Island: low autocomplete, high reputation), I weight autocomplete as primary but flag LIIT as a defensible inclusion.

---

## Recommendation (for synthesis step)

1. **Build dedicated pages for the HIGH tier (~5):** Bloody Mary (*cure* archetype), Gin & Tonic, Margarita (target tequila too), Jägerbomb (target Jägermeister), Vodka Red Bull. Multi-suggestion, multi-intent demand confirmed at the cocktail-name level.
2. **Add the MEDIUM tier (~8) for a fuller batch:** Espresso Martini, Mimosa, Sangria, Aperol Spritz, Daiquiri, Mojito, Vodka Cranberry (target vodka), Rum & Coke (target rum). Espresso Martini punches above its raw count on trend + unique caffeine-sleep angle; Rum & Coke and Vodka Cranberry rely on parent-spirit volume.
3. **Lead with / prioritize category pages:** "Worst cocktails for a hangover" + "Best low/no-hangover cocktails (drinks that won't wreck you)." These likely out-earn most individual pages and fit the affiliate CTA best. **BORDERLINE + LOW cocktails become table rows here**, not standalone URLs.
4. **Do NOT create per-cocktail pages for the ~ZERO tier** (Paloma, Dark 'n' Stormy, Pornstar Martini, Sex on the Beach, Singapore Sling, Tom Collins) — guaranteed DCNI risk. Same for the LOW single-completion drinks (Mai Tai, Piña Colada, French 75, Appletini, Hurricane, Caipirinha, Manhattan, White Russian, Tequila Sunrise, Whiskey Sour).
5. **Mind the intent split:** Bloody Mary (and the cure-slice of Gin & Tonic) are *remedy* ("is X good FOR a hangover") queries — template them differently from the "does X cause a hangover" pages, or you'll mismatch search intent and lose the ranking.
6. **Target the parent spirit on the page, not just the cocktail name** (rum, tequila, vodka, gin). That's where much of the volume for the spirit-defined drinks actually lives.

**Bound on the opportunity:** realistically **~13 cocktail pages max** (5 HIGH + 8 MEDIUM) + **2–3 category pages**, NOT a 35-page programmatic rollout. The long tail (~16 LOW/~ZERO cocktails) should be deliberately excluded to avoid DCNI.

---

## Artifacts (raw evidence, same folder)

- `cocktail_results.json` — Pass 1: all 35 × 5 forms + generic probes (firefox)
- `cocktail_raw.json` — Pass 1 raw unparsed API responses
- `verify_results.json` — Pass 2: low/zero re-probe (chrome + variants)
- `verify2_results.json` — Pass 3: remaining seeds (parent-spirit) + category/comparison probes
- `merged.json` — raw distinct hangover-suggestion set per cocktail (over-counts; includes noise)
- `strict.json` — noise-filtered, name-must-co-occur set per cocktail (**the ranking metric**)
