# InvestKit — Your First ₹500 SIP, Planned Like a Pro

**Live:** https://abhiramunni.github.io/investkit/

Small money, started early, beats big money started late. InvestKit plans a first SIP in plain words: pick a goal, see the monthly amount it needs, compare lump sum vs SIP, and learn what waiting five years really costs. No account, no signup — everything is saved on your device only.

## What it does

- **Goal planner** — pick a goal (emergency fund, laptop, Ooty trip, bike, house down payment, or custom), a target and a date. InvestKit works out the monthly SIP at an assumed return you can change (6–15%).
- **SIP calculator** — monthly amount, years and expected return → projected value, what you put in vs what growth adds (donut), plus a 10%-a-year step-up switch.
- **The cost of waiting** — canvas chart: the same ₹5,000 a month at 12% for 15 years vs starting 5 years late.
- **Lump sum vs SIP** — same total money, two journeys: final value, growth, and an honest verdict on when each wins.
- **Know your funds** — six fund types in plain words (index, flexi-cap, large-cap, ELSS, liquid/debt, mid-cap) with indicative return ranges, risk 1–5, horizon, and a one-tap "use this return" button.
- **Risk check** — five honest questions → Cautious saver / Balanced builder / Confident grower / Long-haul investor, with a suggested equity–debt–gold split.
- **Starter plan** — a simple three-fund ₹500+ starter portfolio with sliders that always sum to 100%.
- **My SIPs** — log the SIPs you actually run; totals and a 10-year projection at 12%, with months-in counting.
- **Guides** — SIP vs FD, direct vs regular plans, expense ratio, ELSS lock-in, pausing a SIP, and what to do when markets fall.
- **Your data** — copy a plan summary, remove sample SIPs, replay the tour, two-tap erase-all. localStorage only.

## The maths (hand-verified, 5 Dec 2026)

- SIP future value: `FV = P × ((1+i)^n − 1)/i × (1+i)`, monthly `i = annual/12`.
- ₹5,000/month for 10 years at 12% → **₹11,61,695** (you put in ₹6,00,000; growth adds ₹5,61,695).
- Same SIP with +10% step-up every year → **₹16,39,933**.
- Same ₹5,000/month in an FD at 7% → **₹8,70,472**.
- Goal: ₹1,50,000 in 2 years at 12% needs **₹5,506/month** (₹1,32,144 in, ₹17,856 growth). At 10% it needs ₹5,625; at 8%, ₹5,746; starting one year late, ₹11,710.
- Waiting: ₹5,000/month at 12% for 15 years → **₹25,22,880**; starting 5 years late (10 years) → **₹11,61,695**. Waiting costs **₹13,61,185**.
- Lump sum ₹6,00,000 at 12% for 10 years → **₹18,63,509** vs the same money as a SIP → ₹11,61,695 (gap ₹7,01,814).
- Starter: ₹2,000/month for 10 years at 12% → **₹4,64,678**.

## Context (5 Dec 2026)

- RBI repo rate **6.00%** (hiked 50 bps on 4 Dec 2026).
- 1-year FDs pay around **7%** (indicative); CPI inflation about **5.3%**.
- Most Indian mutual funds accept SIPs from **₹500/month**.

## Honest note

InvestKit is a learning calculator, not investment advice. All returns are assumptions (6–15% a year) for illustration — mutual funds are subject to market risks, and past performance does not guarantee future returns. Fund names in samples are generic types, not recommendations. Read all scheme-related documents carefully before investing.

## Tech

Single self-contained `index.html` (no backend, no build step). Warm editorial theme (ivory paper, espresso ink, bronze/amber/terracotta), Fraunces + Inter, cinematic intro with tap-to-skip, 3-step onboarding coach, Ken Burns photography, localStorage persistence.

## QA

`qa-test.js` — 76 headless jsdom assertions, all passing; `node --check` clean on the published script; zero uncaught JS errors. Publish file reassembly verified byte-identical.
