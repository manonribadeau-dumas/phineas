# Phineas: front-end demo

Personal cognitive check-up for leaders. Front-end only, everything is mocked (no backend, no API). State is kept in localStorage (`phineas-demo`).

```bash
npm install
npm run dev        # http://localhost:3100
```

## Journey (one route per step)

`/` landing → `/auth` mock sign-in → `/welcome` → `/questionnaire` → `/analysis` → `/consult` (if a red flag) or `/battery` → `/booking` → `/session` (AI agent) → `/done` → `/space` (personal space) → `/results`

Tracking app (after the results, "Start my 30-day free trial"): `/onboarding` (calendar + wearables) → `/home` · `/journal` · `/train` (+ `/train/<game>`) · `/profile`

## Edit the content: `lib/config/`

| File | What |
|---|---|
| `questionnaire.ts` | Questions and blocks (single, multi, scale 1-5, text) |
| `redflags.ts` | Medical signals that redirect to a professional, and `detectRedFlags()` |
| `battery.ts` | Abilities, tests, durations, add-ons, prices, `recommendTests()` (mock engine to replace) |
| `persona.ts` | Phineas agent script, and the profile insights on the battery page |
| `results.ts` | Results page: answer to the question (by keywords), profile, strengths, per-test norms, daily recommendations, membership offer |
| `tracking.ts` | Tracking app: integrations, daily actions (3 a day), journal prompts and dictation demo, games, off-screen challenges, levels |
| `mockdata.ts` | Landing copy, demo answers, analysis steps, booking slots |

## Demo panel

**Demo** button, bottom right: force the medical outcome (Auto / Clear / Referral), autofill the questionnaire, **Results ready (skip 48 h)**, jump to any screen, reset.

## Logo

`public/logo.svg` (and 3 variants) are **placeholder spirals** generated in `lib/spiral.ts`. Replace the path in `lib/spiral.ts` with the official one: every variant (`components/Logo.tsx`) follows automatically.
