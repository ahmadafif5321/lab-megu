# Lab Megu Landing Page — Design Spec

**Date:** 2026-07-05
**Domain:** https://lab.megu.my
**Status:** Approved by user 2026-07-05. Implementation plan: `docs/superpowers/plans/2026-07-05-lab-megu-landing.md`.

---

## 1. Goal & Positioning

**Primary goal: portfolio flex / credibility.** The site exists to make peers, potential partners, and technical-adjacent clients say "this person ships real systems." SME lead capture is a welcome side effect, not the design driver. This resolves every trade-off in favor of visual ambition — full 3D hero, oversized typography, cinematic motion — while keeping the copy plain enough that a non-technical visitor still understands it in 5 seconds.

**Positioning line:** Practical systems for messy business problems.
**Core idea repeated throughout:** Bring us the messy workflow. We help turn it into a useful system.
**Anti-positioning:** Not AI hype. Not an agency template. Not a SaaS. "Built for real operations. Not AI noise."

**Success criteria:**
1. A developer or technical founder who lands here believes Lab Megu ships real work (receipts visible within 2 scrolls).
2. A non-technical visitor can state what Lab Megu does after the hero alone.
3. Lighthouse performance ≥ 85 mobile / ≥ 95 desktop on the deployed site.
4. Form submission delivers a Telegram message and a database row.
5. Zero banned AI-slop phrases anywhere in the copy (list in §12).

---

## 2. Creative Direction

**Formula:** Lusion Labs visual energy + Linear clarity + Obys typography + Locomotive service structure. References are principles, never assets to copy.

### Visual system

**Color tokens (Tailwind CSS custom properties):**

| Token | Value | Use |
|---|---|---|
| `--bg` | `#050508` | Page base, near-black |
| `--bg-elevated` | `#0B0B12` | Section panels, cards |
| `--bg-card` | `#101018` | Bento cards, console |
| `--line` | `rgba(255,255,255,0.08)` | Hairline borders, grid overlays |
| `--text` | `#F4F4F6` | Headings |
| `--text-muted` | `#9B9BA8` | Body copy |
| `--accent` | `#22D9EE` (electric cyan) | CTAs, glows, data streams, active states |
| `--accent-2` | `#7C5CFC` (violet) | Gradient depth, secondary glow, hover shifts |

Rules: cyan is the only color that "acts" (buttons, links, live indicators, console output). Violet only appears in gradients, ambient glows, and depth — never as a competing action color. No third accent. No rainbow gradients.

**Background treatments:** subtle 1px grid overlay at ~4% opacity on dark sections; one or two large radial glow fields (cyan→violet→transparent) fixed behind hero and CTA sections; film-grain/noise texture at very low opacity to kill banding.

**Typography (self-hosted via `next/font/local`, Fontshare licenses):**

| Role | Face | Notes |
|---|---|---|
| Display / headings | **Clash Display** (Semibold/Medium) | Oversized hero (clamp ~3rem→7.5rem), tight tracking, editorial energy |
| Body | **Satoshi** (Regular/Medium) | 16–18px body, 1.6 line height, `--text-muted` |
| Mono / labels | **JetBrains Mono** | Eyebrows, console UI, tags, section indices ("01 / MANIFESTO") |

Section titles get an Obys-style treatment: mono eyebrow index above, oversized Clash Display headline, generous top padding (~160px desktop / 96px mobile) so each section breathes like an editorial spread.

**Graphics policy:** everything code-generated (Three.js, SVG, CSS) except real product screenshots supplied by the user. Banned: stock photos, AI robots, brain imagery, cartoon SaaS illustrations.

### Motion system

**Stack: React Three Fiber (+ Drei) for the hero scene, GSAP + ScrollTrigger for everything else. Framer Motion is explicitly excluded** — two motion systems, not three.

| Motion | Implementation |
|---|---|
| Hero 3D scene | R3F, lazy-loaded via `next/dynamic` (`ssr: false`), see §4 |
| Scroll reveals | GSAP ScrollTrigger — single reusable `data-reveal` pattern (fade + 24px rise, stagger for card groups) |
| Process timeline | ScrollTrigger scrub: line grows, steps activate sequentially |
| Bento hover | CSS transforms + border-glow transition (no JS) |
| Magnetic CTA | Small GSAP quickTo pointer-follow on primary buttons, desktop only |
| Console typing | JS typewriter effect on scripted output |

Rules: `prefers-reduced-motion` disables the 3D scene animation loop, all parallax, magnetic hover, and typewriter (content appears instantly); reveals become simple opacity fades. Nothing animates continuously except the hero scene idle drift and glow pulses. No particles-everywhere, no spinning, no scroll-jacking (native scroll; no Lenis in v1 — add only if final feel demands it and Lighthouse stays ≥ 85 mobile).

---

## 3. Tech Stack & Architecture

- **Next.js 15 App Router + TypeScript**, static-first: entire page is server-rendered static except the console island, hero scene island, and form.
- **Tailwind CSS v4** + minimal shadcn/ui primitives (button, input, textarea, label only).
- **React Three Fiber + Drei** (hero only, dynamic import).
- **GSAP + ScrollTrigger** (registered in a single client provider).
- **React Hook Form + Zod** for the form; **server action** for submission.
- **Telegram Bot API** (plain `fetch`, no SDK) for instant notification.
- **SQLite via `better-sqlite3`** at `data/submissions.db` for storage — zero external dependencies, survives reboots, trivially exportable. (Postgres deliberately rejected for v1: a landing page does not justify a container. Schema matches the original brief so a later Postgres migration is a copy-paste.)
- **Deployment:** `next build` standalone output, run on the mini PC on **port 3020**, exposed via existing cloudflared tunnel as `lab.megu.my` (same pattern as ejen.megu.my). No Vercel, no Supabase, no Resend.

**Explicitly out of scope (v1):** admin dashboard, auth, CMS, payments, multi-page routing (only `/` + `/privacy`), i18n/BM toggle, blog, free-text AI analysis, email sending.

### File structure

```
app/
  layout.tsx            # fonts, metadata, GSAP provider
  page.tsx              # section composition
  privacy/page.tsx
  actions/submit-problem.ts
components/
  sections/             # Nav, Hero, Manifesto, Builds, ProblemExamples,
                        # LabConsole, Process, Portfolio, WhyLabMegu,
                        # Founder, SubmitProblem, Footer
  three/HeroScene.tsx   # + HeroSceneFallback (static gradient/SVG)
  motion/Reveal.tsx     # GSAP data-reveal wrapper
  ui/                   # shadcn primitives
lib/
  validation.ts         # Zod schema
  telegram.ts           # notify function
  db.ts                 # better-sqlite3 init + insert
  console-scenarios.ts  # 6 scripted analyses
data/                   # gitignored; submissions.db lives here
public/portfolio/       # user-supplied screenshots
```

### Submission flow & data

`SubmitProblem` form → Zod validation (client + server) → server action:
1. Insert row into SQLite `submissions` (`id` TEXT uuid, `name`, `email`, `company` nullable, `problem`, `current_tools` nullable, `desired_outcome` nullable, `source` default `lab.megu.my`, `created_at` default now).
2. `sendTelegramNotification()` — formatted message to the owner's chat. Telegram failure must NOT fail the submission (row already saved; log the error).
3. Return success → UI swaps form for: **"Problem received. Lab Megu will review it and reply by email."** + "Prefer email? Contact hello@megu.my".

Honeypot field + minimum-fill-time check for spam (no captcha).

### Environment variables (`.env.example`)

```env
NEXT_PUBLIC_SITE_URL=https://lab.megu.my
NEXT_PUBLIC_CONTACT_EMAIL=hello@megu.my
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
DATABASE_PATH=./data/submissions.db
PORT=3020
```

---

## 4. Hero Scene (R3F) Spec

**Concept: "the system core."** A single refined abstract object — an icosahedron/organic core with a slowly rotating wireframe shell and inner glow (cyan core, violet rim light) — floating center-right. Around it, 3–4 small floating panels (thin rounded rectangles with emissive edges, abstract "workflow card" impression, no readable text) drift on independent orbits. A sparse stream of small glowing points flows toward the core along curved paths (data-in metaphor). Dark environment, soft fog, one cyan key light + one violet fill.

**Behavior:** slow idle drift; pointer moves camera ±3° (lerped, subtle); no interaction requirements. On scroll past hero, scene pauses its render loop (visibility observer) to free the main thread.

**Performance budget:** < 350KB gzipped for the three/R3F chunk; no external GLB/HDR files — all geometry procedural; `dpr` capped at 1.5; frameloop pauses when off-screen or reduced-motion.

**Mobile & fallback:** below `lg` breakpoint and for reduced-motion users, render `HeroSceneFallback` — a static composed visual (layered SVG core + CSS glow fields + grid) that preserves the aesthetic at zero GPU cost. The 3D scene is a desktop enhancement, never a requirement.

---

## 5. Page Structure & Final Copy

Eleven sections — the brief's structure with the Founder block merged into Why Lab Megu. Copy below is final draft — bold, practical, human; no slop (see §12).

### 5.1 Navigation
Sticky, backdrop-blur, hairline bottom border on scroll. Left: `LAB MEGU` wordmark (Clash Display, no logo image; cyan square glyph accent). Right links: What We Build · Problems · Process · Work · Submit Problem. CTA button (cyan): **Submit Problem**. Mobile: full-screen overlay menu, GSAP stagger open/close.

### 5.2 Hero
- Eyebrow (mono): `LAB MEGU / AI + AUTOMATION + SYSTEMS`
- H1: **Practical systems for messy business problems.**
- Sub: **Lab Megu turns manual work, scattered data, unclear AI ideas, and broken workflows into automations, dashboards, AI workflows, and internal tools.**
- CTAs: primary **Submit Your System Problem** (→ §5.10), secondary **View the Work** (→ §5.8)
- Trust line (mono, small): **Built for real operations. Not AI noise.**
- Right/background: R3F scene (§4).

### 5.3 Manifesto
Index `01 / MANIFESTO`. Title: **Most businesses don't need another app. They need the right problem fixed.**
Lead: **A useful system doesn't start with a feature list. It starts with the work that is slow, repeated, confusing, or broken. Lab Megu maps the real workflow, simplifies it, and builds around it.**
Three bold cards (scroll-staggered):
1. **We don't worship AI.** AI goes in only where it improves the workflow.
2. **We don't build bloated systems.** The smallest useful version ships first.
3. **We don't start with code.** We start with the actual process.

### 5.4 What Lab Megu Builds
Index `02 / CAPABILITIES`. Title: **What Lab Megu builds.** Sub: **Small, useful systems designed around real bottlenecks.**
Premium bento grid (6 cards, mixed spans, abstract SVG glyph each, hover lift + cyan border-glow):
1. **AI Workflow** — Repeated decisions, writing, summaries, and analysis, turned into AI-assisted flows.
2. **Automation** — Forms, spreadsheets, email, Telegram, and APIs connected into cleaner pipelines.
3. **Internal Dashboard** — Leads, reports, operations, and reviews tracked in one place.
4. **Custom Mini System** — Simple tools for staff and internal use, without bloated software.
5. **Data & Review Intelligence** — Reviews, feedback, CSVs, and messy text converted into usable insight.
6. **System Rescue** — Half-built tools, slow reports, and confusing processes, cleaned up and finished.

### 5.5 Problem Examples
Index `03 / PROBLEMS`. Title: **Bring us this kind of problem.** Sub: **You don't need to explain it perfectly. Start with what feels slow, manual, repeated, or broken.**
10 quote-style cards (staggered masonry, mono open-quote glyph), verbatim from brief: "I spend hours preparing the same report every week." / "My team tracks everything in WhatsApp and Excel." / "I want an AI assistant but I don't know what it should do." / "I have customer reviews but no useful insight." / "I need a dashboard but don't want a huge system." / "I built something with AI but it feels messy and unfinished." / "I want to connect forms, data, and notifications." / "I need a simple internal tool for my staff." / "I want to turn raw data into action points." / "I want my business process to be easier to monitor."

### 5.6 Lab Console — signature interactive section
Index `04 / LAB CONSOLE`. Title: **How the lab thinks.** Sub: **Pick a problem. Watch it become a system.**
**Curated-chip design (no free-text):** terminal-styled panel (mono font, cyan prompt line, scanline texture). Six chips above the console; clicking one "runs" a scripted analysis — typewriter prompt echo, brief processing shimmer, then five output cards revealed in sequence: **Detected Problem · Possible Build · Workflow Shape · First MVP · Next Step**. Honest microcopy under panel: `Simulated analysis — the real one happens when you submit.` CTA after output: **Send this problem to Lab Megu** (pre-fills the form's problem field with the chip text via URL hash/state).

Scenarios (`lib/console-scenarios.ts`):
1. **"Weekly manual report"** → Manual Reporting / Dashboard + scheduled summary / Form → Database → Report → Notification / 1-page dashboard with weekly export / Send this problem to Lab Megu
2. **"Everything lives in WhatsApp + Excel"** → Scattered Operations / Simple internal tracking system / Input → Central database → Dashboard → Alert / Lead & task tracker / Send this problem to Lab Megu
3. **"Reviews but no insight"** → Review Intelligence / Review analysis dashboard / Reviews → Sentiment → Issues → Action plan / Competitor review audit / Submit your business link
4. **"AI idea, unclear shape"** → Undefined AI Use Case / Scoped AI workflow pilot / Task audit → One high-value task → AI-assisted flow / One workflow automated end-to-end / Describe the task to Lab Megu
5. **"Staff need a simple tool"** → Missing Internal Tool / Mini internal app / Staff input → Database → Views per role / One-screen tool for the most repeated task / Send this problem to Lab Megu
6. **"Half-built system, feels messy"** → System Rescue / Cleanup + smallest stable version / Audit → Cut → Stabilize → Ship / Working core with the noise removed / Show Lab Megu what you have

### 5.7 Process
Index `05 / PROCESS`. Title: **How messy ideas become working systems.**
Vertical animated timeline (ScrollTrigger scrub, line grows, steps light up cyan):
1. **Listen** — You explain the messy part. No technical language needed.
2. **Map** — The problem becomes a simple workflow map.
3. **Simplify** — Unnecessary features get cut. The useful first version gets defined.
4. **Build** — The automation, dashboard, AI workflow, or tool gets made.
5. **Improve** — Real usage decides what gets refined.

### 5.8 Portfolio / Proof
Index `06 / WORK`. Title: **Proof, not promises.**

**Flagship case study — Score by Megu** (large card, real screenshot in browser-frame mockup, `LIVE` badge with pulsing cyan dot):
> **Score by Megu** — An AI-assisted review intelligence tool that helps businesses understand customer reviews, competitor signals, trust indicators, and practical improvement opportunities.
> Tags: Review Intelligence · AI Audit · SME Tool · Dashboard. Button: **View Score by Megu** → https://score.megu.my
> Supporting line: **Score by Megu is exactly the kind of focused system this lab exists to build — one tool, one real problem.**

**Supporting grid (smaller cards, real screenshots where supplied, labeled honestly):**
1. **Ejen Megu** — Affiliate & referral platform: tracked links, commission handling, payment integration. `LIVE` → https://ejen.megu.my
2. **KiraFaraid** — Malaysian Islamic inheritance calculator with a verified Shafi'i calculation engine. `LIVE` (link if deployed; else `PRODUCT` label, no link)
3. **Whisper Malay** — Open-source Android voice transcription app running Whisper locally, built for Bahasa Melayu. `OPEN SOURCE` → GitHub repo
4. **Review Data Collector** — A 24/7 collection system that continuously gathers and merges business review data. `LAB SYSTEM` (anonymized, no link)
5. **Keyword Intelligence Pipeline** — Social keyword monitoring pipeline turning scattered posts into structured signals. `LAB SYSTEM` (anonymized)
6. **manusiawi** — Open-source tool that strips AI writing patterns from Malaysian BM text. `OPEN SOURCE` → GitHub repo

No "Lab Concept" cards — every card is real, labels are truthful (`LIVE` / `OPEN SOURCE` / `LAB SYSTEM`).

### 5.9 Why Lab Megu + Founder
Index `07 / WHY`. Title: **Built for practical people, not buzzword hunters.**
Four value blocks: **Problem-first** — The workflow matters more than the tool. / **Small useful systems** — A working MVP beats a giant unfinished platform. / **AI where it helps** — Speed, decisions, writing, analysis, automation. Nowhere else. / **Simple interfaces** — The best system is one your team actually uses.

**Founder block (below values, same section):** mono eyebrow `WHO RUNS THE LAB` —
> **Ahmad Afif.** Systems builder. Ships automations, dashboards, and AI tools for real operations — then runs them in production.
> Links: ahmadafif.com · GitHub (github.com/ahmadafif5321)
No photo. One paragraph, two links, done.

### 5.10 Submit Problem CTA
Index `08 / SUBMIT`. Title: **Tell us what's messy. We'll help shape the system.** Sub: **You don't need to explain it perfectly. Describe what is slow, manual, confusing, repeated, or broken.**
Form fields: Name* · Email* · Company or project name · What problem do you want to fix?* (textarea, pre-fillable from console) · What are you using now? (optional) · What should the system achieve? (optional). Button: **Submit Problem** (magnetic hover). Success state per §3. Email fallback line uses `NEXT_PUBLIC_CONTACT_EMAIL`.

### 5.11 Footer
LAB MEGU wordmark · "Practical AI, automation, and systems for SMEs." · lab.megu.my · hello@megu.my · Score by Megu link · ahmadafif.com · GitHub · Privacy. Closing line (large, mono): **Useful systems. Less noise.**

---

## 6. Privacy Page
`/privacy` — plain typographic page: what the form collects (name, email, company, problem description), why (to review and reply to submissions), how it's used (never sold, never shared), deletion requests via hello@megu.my. Short and honest.

## 7. SEO & Metadata
Title: **Lab Megu — Practical AI, Automation & Systems for SMEs**. Description: **Lab Megu turns messy workflows, manual tasks, scattered data, and unclear AI ideas into useful systems, automations, dashboards, and internal tools.** Canonical `https://lab.megu.my`. OG + Twitter card metadata with generated OG image (dark, wordmark + tagline, cyan glow — built as a static asset). Semantic HTML: single `h1`, sections with `id` + `aria-label`, labeled form controls, focus-visible styles.

## 8. Mobile Rules
Hero fallback visual replaces 3D below `lg`. CTA visible in first viewport. Sections stack single-column; bento becomes 1–2 col; console chips scroll horizontally; timeline stays vertical. No horizontal page scroll, min 16px body text, tap targets ≥ 44px.

## 9. Implementation Order
1. Scaffold Next.js + Tailwind + fonts + tokens → 2. All sections static with final copy → 3. Responsive pass → 4. Hero R3F scene + fallback → 5. GSAP reveals + timeline → 6. Lab Console interaction → 7. Form + server action + SQLite + Telegram → 8. Privacy + SEO + OG image → 9. Performance pass (Lighthouse) → 10. Screenshot drop-in → 11. Final copy/slop audit → 12. Deploy to mini PC :3020 + cloudflared route.

## 10. Agent Assignments
- **Explore** — done (GitHub sweep informed §5.9).
- **UI Designer** — visual identity refinement pass on tokens/type/bento specs before build.
- **Frontend Developer** — R3F hero scene + GSAP motion system.
- **oh-my-claudecode:designer** — section implementation to spec.
- **oh-my-claudecode:executor** — scaffold, form backend, Telegram, SQLite, privacy, SEO, README.
- **oh-my-claudecode:code-reviewer** — review pass (separate lane, no self-approval).
- **oh-my-claudecode:verifier** — evidence-based completion check.
- **Main thread** — all copywriting + final anti-slop audit.

## 11. QA & Verification Plan
1. **Build gates:** `tsc --noEmit`, `next build`, ESLint clean.
2. **Functional:** form happy path (Telegram message received + DB row), validation errors, honeypot rejection, console all-6 scenarios, reduced-motion mode, mobile viewport walkthrough.
3. **Performance:** Lighthouse ≥ 85 mobile / ≥ 95 desktop; R3F chunk ≤ 350KB gz; scene pauses off-screen.
4. **`/oh-my-claudecode:ultraqa` cycle** (user-requested final gate): goal = "site meets §1 success criteria and §13 quality bar; form delivers Telegram + DB row; no slop phrases; Lighthouse targets met on production build." Ultraqa iterates test → verify → fix until the goal passes.
5. Final: run production build on :3020, verify through cloudflared at lab.megu.my.

## 12. Copy Rules (enforced in final audit)
English only. Bold, practical, human, slightly rebellious. **Banned:** "unlock the power of AI", "revolutionize", "cutting-edge", "seamless", "digital transformation", "future-ready", "next-generation", "empowering businesses", "elevate", "supercharge", em-dash abuse, exclamation marks in body copy. **Use:** "Tell us what is slow." / "We map the workflow." / "The smallest useful system first." / "AI where it actually helps." / "No bloated software." / "Useful systems. Less noise."

## 13. Final Quality Bar
Ship only if: premium lab feel; 5-second clarity; not template-like; strong hero; purposeful motion; real proof section with truthful labels; working form; beautiful mobile; no lorem ipsum; no fake claims; no slop; deploy-ready on lab.megu.my.

## 14. Open Items (non-blocking)
- User supplies screenshots → `public/portfolio/` (placeholders hold slots until then).
- User creates Telegram bot (@BotFather) → token + chat ID into `.env`.
- KiraFaraid public URL: confirm before launch; card ships label-only if not public.
- User runs cloudflared route command at deploy time (command provided in README).


## Additional Guardrails

### 1. Do Not Overbuild

Lab Megu is a one-page showcase site first.

Do not turn it into:

* a SaaS product,
* an admin dashboard,
* a multi-page agency website,
* a CMS,
* a heavy AI demo,
* or a complex backend system.

The page should feel powerful because of the design, copy, motion, and proof — not because it has unnecessary features.

### 2. Proof Must Appear Early

Because the primary goal is credibility, show proof early.

Add a small proof rail inside or directly below the hero:

* Score by Megu — Live
* Ejen Megu — Live
* Whisper Malay — Open Source
* Review Pipeline — Lab System

This proof rail should be visually subtle but visible within the first screen or first scroll. It should make technical visitors immediately understand that Lab Megu ships real work.

### 3. Truthful Portfolio Labels

Every portfolio card must be labeled honestly.

Allowed labels:

* LIVE
* OPEN SOURCE
* LAB SYSTEM
* INTERNAL TOOL
* PRODUCT
* PROTOTYPE

Do not claim a project is live if there is no public URL.
Do not claim a project is verified unless verification is real and documented.
Do not invent screenshots.
Use clean placeholders only when screenshots are not supplied.

Change sensitive or overstrong portfolio wording:

* KiraFaraid:
  Use “Malaysian faraid calculator based on stated Shafi'i calculation rules.”
  Do not use “verified” unless formal verification exists.

* manusiawi:
  Use “Open-source tool that rewrites robotic Malaysian BM into more natural, human-sounding text.”
  Avoid positioning it as an AI-detection bypass tool.

* Review Data Collector:
  Use “A collection and reporting system for permitted review data sources, rate-limited workflows, and anonymized internal insight.”
  Do not imply unsafe scraping or unauthorized data collection.

### 4. Performance Is Part of the Design

The site must feel smooth before it feels flashy.

If any animation hurts mobile performance, simplify it.
If the 3D scene causes jank, replace it with the fallback.
If the page feels slow, reduce motion before reducing clarity.

Hard rules:

* Hero content must load before the 3D scene.
* The 3D scene is decorative, not required.
* Mobile must use fallback by default.
* No scroll-jacking in v1.
* No heavy external 3D assets in v1.
* No animation should block form usage.

### 5. Font and Asset Safety

Use self-hosted fonts only if the font files are legally available in the project.

If Clash Display or Satoshi files are not available, use legal alternatives:

* Display: Space Grotesk, Cabinet Grotesk, or Geist
* Body: Inter, Geist Sans, or system sans
* Mono: JetBrains Mono or Geist Mono

Do not include random downloaded font files unless licensing is clear.

### 6. Backend Must Stay Boring

The backend should be boring, reliable, and small.

For v1:

* Form submission
* SQLite row
* Telegram notification
* Email fallback text
* Honeypot
* Minimum-fill-time spam check

Do not add:

* auth,
* admin dashboard,
* CMS,
* AI analysis,
* payment,
* user accounts,
* file uploads,
* or analytics dashboard.

Add a simple backup note:
SQLite is correct for the mini PC deployment. If the site later moves to serverless hosting, migrate the same schema to Postgres.

### 7. Hero Must Pass the 5-Second Test

A visitor must understand this within 5 seconds:

* Lab Megu builds practical systems.
* It helps with messy business workflows.
* It uses AI and automation where useful.
* It has shipped real work.

If the hero looks impressive but does not explain this, rewrite the hero before touching any animation.

### 8. Final Anti-Template Test

Before shipping, compare the page against generic AI agency templates.

If the page could belong to any random “AI automation agency,” it fails.

Lab Megu must feel:

* more practical,
* more technical,
* more personal,
* more proof-driven,
* and more lab-like.

When in doubt, choose clarity over animation, proof over promises, and smoothness over visual noise.

once it complete, push new repo to ahmadafif5321 name this repo as lab megu. push all there. 

