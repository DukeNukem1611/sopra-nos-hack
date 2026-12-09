# Unhooked

**Get scammed here, so you never get scammed out there.**

An entry for the Sopra Steria International Student Challenge 2026-27
(sub-stream: *Understanding and detecting digital risks*). Young people practise against an
adaptive scammer, learn to name the manipulation tactics used on them, and check the messages
they really receive.

## What is in it

| Area | Route | What it does |
|---|---|---|
| **Spar** | `/spar/:id` | Free-text chat against a scammer that adapts to your replies. Coach mode labels each tactic live; a debrief scores you and quotes your key moments. 6 scenarios: fake internship, task job, "friend" asking for a code, digital arrest, instant-loan app, "wrong transfer" UPI refund. |
| **Decode** | `/decode` | Paste a real message. Personal details are redacted on the device, you make your own call first, then every warning sign is highlighted and explained. For a scam, a ready-to-paste complaint for cybercrime.gov.in plus links to Chakshu and 1930. |
| Progress | `/progress` | Badges, the 12 manipulation tactics you have faced, best scores, self-check change. Stored only on the device. |
| Games | `/arcade/:id` | Four scripted two-minute scam games (engine reused from FinSim, content rewritten for young people). |
| Self-check | `/check` | Before/after test (two parallel sets of 3 scams + 3 safe) to measure learning. |
| Library | `/library` | Short articles: job and internship scams, task scams, digital arrest, deepfakes, OTPs, KYC, reporting fraud. |

Six languages on every screen: English, Hindi, Bengali, Marathi, Tamil and Telugu (each extra
language loads only when chosen). Read-aloud, large text. Installable as an app and works offline
after the first visit. No accounts; nothing is stored on a server.

The Bengali, Marathi, Tamil and Telugu translations are machine-assisted and should be reviewed by
native speakers before wide release. Dictionaries live in `app/src/i18n/dict/`, keyed by the English
text.

## AI provider

The AI layer is provider-neutral and **runs in demo mode by default**: scripted scammer moves, a
rule-based decoder and a heuristic coach, so everything works with no API key. Responses carry
`demo: true` and the UI shows a "Demo mode" badge.

| `AI_PROVIDER` | Backend | Needs |
|---|---|---|
| `demo` (default) | [`server/demo.ts`](app/server/demo.ts) | nothing |
| `anthropic` | [`server/providers/anthropic.ts`](app/server/providers/anthropic.ts) | `ANTHROPIC_API_KEY` |

The prompts live in [`server/handlers.ts`](app/server/handlers.ts) and are not tied to a provider.
To add another provider, write an adapter with the same `askJson` signature and register it in
[`server/llm.ts`](app/server/llm.ts).

## Run it

```bash
cd app
npm install
npm run dev        # http://localhost:5173, with /api served by the dev server
```

Optional: copy `app/.env.example` to `app/.env.local` to change `AI_PROVIDER`.

## Tests

```bash
cd app
npm test           # demo-mode logic, decoder corpus, redaction and scoring (175 checks)
npm run typecheck
```

The decoder test corpus has 20 scam and 12 genuine messages. On a separate set of 10 fresh scams and
10 genuine messages written after the rules were tuned, the rule-based demo decoder flagged 7 of 10
scams and raised no false alarms. Demo mode is a fallback; the AI provider is what makes the
decoder and the scammer genuinely adaptive.

During development, `__missingStrings` in the browser console lists, per language, any text shown
without a translation.

## Layout

```
app/
  api/            Vercel functions (one per route), thin wrappers over server/handlers.ts
  server/         handlers + prompts, demo mode, provider adapters
  src/
    spar/         scenarios (shared with the server), chat, debrief
    pages/        Landing, SparPage, DecodePage, ArcadePage, SelfCheck, Library
    ai/           browser client + request/response contract
    lib/redact.ts on-device removal of phone numbers, emails, UPI IDs, PAN, Aadhaar
    arcade/ check/ i18n/ components/   reused from FinSim
```

## Deploy

Vercel, with the project root set to `app/`. The `api/` folder becomes serverless functions;
set `AI_PROVIDER` (and the provider's key) in the project's environment variables.
