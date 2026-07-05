# Lab Megu Landing Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the production-ready Lab Megu one-page landing site (lab.megu.my) per the approved spec at `docs/superpowers/specs/2026-07-05-lab-megu-landing-design.md`.

**Architecture:** Static-first Next.js App Router page composed of 11 server-rendered sections with three client islands (R3F hero scene, Lab Console, submit form). GSAP handles all scroll motion via one provider + one `Reveal` wrapper. Form posts to a server action → SQLite row → Telegram notification (failure-isolated).

**Tech Stack:** Next.js 15 (App Router, TypeScript, standalone output), Tailwind CSS v4, GSAP + ScrollTrigger, React Three Fiber + Drei, React Hook Form + Zod, better-sqlite3, Telegram Bot API (raw fetch), Vitest.

## Global Constraints

Every task implicitly includes these. Violations are review-blockers.

**Copy (from spec §12):**
- English only. Banned phrases: "unlock the power of AI", "revolutionize", "cutting-edge", "seamless", "digital transformation", "future-ready", "next-generation", "empowering businesses", "elevate", "supercharge". No exclamation marks in body copy. All copy comes verbatim from spec §5 — do not improvise new copy.

**Anti-AI-slop UI rules (hard design constraints):**
- NO emoji anywhere in the UI. Icons are custom inline SVG line glyphs, 1.5px stroke, `currentColor`.
- NO purple→pink gradient text. Gradients exist only as ambient cyan→violet radial glow fields per spec §2.
- NO glassmorphism blur cards. Cards are `bg-card` fill + 1px `line` border. `backdrop-blur` is allowed ONLY on the sticky nav.
- NO default-shadcn look: every primitive restyled with the token palette; no `slate`/`zinc`/`gray` Tailwind palette classes anywhere — tokens only.
- NO centered-everything template layout. Hero is asymmetric (text left, visual right). Section headers left-aligned with mono index eyebrows (`01 / MANIFESTO` style).
- NO `transition: all`. Transition specific properties.
- NO icon-library imports (lucide etc.). All glyphs hand-written SVG in the component that uses them.
- Only fonts: Clash Display (display), Satoshi (body), JetBrains Mono (labels/console). Only colors: the 8 tokens from spec §2.
- Every animation respects `prefers-reduced-motion` (Reveal wrapper + `useReducedMotion` hook handle this centrally).

**Engineering:**
- TypeScript strict. `npm run build` and `npx tsc --noEmit` must pass at the end of every task.
- Node runtime for anything touching `better-sqlite3` (`export const runtime = "nodejs"` where relevant; server actions default to Node — do not set edge).
- Commit at the end of every task with the exact message given. All commits end with:
  `Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>` and `Claude-Session: https://claude.ai/code/session_01MAjdNZH6XqM2F5Q16mpwij`
- Working directory is the repo root `/home/ahmadafif5321/Lab megu` (note the space — always quote paths in shell).
- Copy for all sections is in spec §5; scenario data in spec §5.6. When a task says "copy from spec", open the spec file and transcribe exactly.

---

### Task 1: Project scaffold, fonts, design tokens

**Files:**
- Create: Next.js project at repo root (`package.json`, `app/`, etc.)
- Create: `app/globals.css`, `app/layout.tsx`, `app/page.tsx`
- Create: `public/fonts/` (Clash Display, Satoshi, JetBrains Mono woff2)
- Create: `lib/fonts.ts`
- Modify: `next.config.ts`, `.gitignore`

**Interfaces:**
- Produces: CSS tokens (`bg`, `bg-elevated`, `bg-card`, `line`, `text`, `muted`, `accent`, `accent-2` as Tailwind color utilities e.g. `bg-bg-card`, `text-muted`, `border-line`, `text-accent`), font utilities `font-display`, `font-body`, `font-mono`. Root layout exporting metadata. All later tasks use ONLY these.

- [ ] **Step 1: Scaffold Next.js in place**

```bash
cd "/home/ahmadafif5321/Lab megu"
npx create-next-app@15 . --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm --yes
```
(create-next-app tolerates the existing `docs/` and `.omc/`; if it refuses, scaffold in a temp dir and `rsync` contents in, excluding `.git`.)

- [ ] **Step 2: Download and place fonts**

```bash
cd "/home/ahmadafif5321/Lab megu"
mkdir -p public/fonts /tmp/fonts && cd /tmp/fonts
curl -L -o clash.zip "https://api.fontshare.com/v2/fonts/download/clash-display"
curl -L -o satoshi.zip "https://api.fontshare.com/v2/fonts/download/satoshi"
unzip -o clash.zip -d clash && unzip -o satoshi.zip -d satoshi
find clash satoshi -name "*.woff2" | grep -Ei "Medium|Semibold|Regular" 
# copy ClashDisplay-Medium.woff2, ClashDisplay-Semibold.woff2, Satoshi-Regular.woff2, Satoshi-Medium.woff2
cp $(find clash -name "ClashDisplay-Medium.woff2" -o -name "ClashDisplay-Semibold.woff2" | head -2) "/home/ahmadafif5321/Lab megu/public/fonts/"
cp $(find satoshi -name "Satoshi-Regular.woff2" -o -name "Satoshi-Medium.woff2" | head -2) "/home/ahmadafif5321/Lab megu/public/fonts/"
npm i @fontsource/jetbrains-mono --prefix "/home/ahmadafif5321/Lab megu"
```
If Fontshare download fails (network), STOP and report — do not substitute Google fonts silently.

- [ ] **Step 3: Write `lib/fonts.ts`**

```ts
import localFont from "next/font/local";

export const clash = localFont({
  src: [
    { path: "../public/fonts/ClashDisplay-Medium.woff2", weight: "500" },
    { path: "../public/fonts/ClashDisplay-Semibold.woff2", weight: "600" },
  ],
  variable: "--font-clash",
  display: "swap",
});

export const satoshi = localFont({
  src: [
    { path: "../public/fonts/Satoshi-Regular.woff2", weight: "400" },
    { path: "../public/fonts/Satoshi-Medium.woff2", weight: "500" },
  ],
  variable: "--font-satoshi",
  display: "swap",
});
```
JetBrains Mono: import `@fontsource/jetbrains-mono/400.css` and `/500.css` in `app/layout.tsx` and set `--font-jbmono: "JetBrains Mono", monospace;` in globals.

- [ ] **Step 4: Replace `app/globals.css` with token system**

```css
@import "tailwindcss";
@import "@fontsource/jetbrains-mono/400.css";
@import "@fontsource/jetbrains-mono/500.css";

@theme {
  --color-bg: #050508;
  --color-bg-elevated: #0b0b12;
  --color-bg-card: #101018;
  --color-line: rgba(255, 255, 255, 0.08);
  --color-text: #f4f4f6;
  --color-muted: #9b9ba8;
  --color-accent: #22d9ee;
  --color-accent-2: #7c5cfc;
  --font-display: var(--font-clash), sans-serif;
  --font-body: var(--font-satoshi), sans-serif;
  --font-mono: "JetBrains Mono", monospace;
}

html { scroll-behavior: smooth; }
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }

body {
  background: var(--color-bg);
  color: var(--color-text);
  font-family: var(--font-body);
  -webkit-font-smoothing: antialiased;
}

/* 1px grid overlay utility, ~4% opacity (spec §2) */
.grid-overlay {
  background-image:
    linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px);
  background-size: 64px 64px;
}

/* Ambient glow field (spec §2) */
.glow-field {
  background:
    radial-gradient(600px circle at 70% 30%, rgba(34,217,238,0.10), transparent 60%),
    radial-gradient(800px circle at 30% 80%, rgba(124,92,252,0.08), transparent 60%);
}

::selection { background: rgba(34,217,238,0.3); }
```

- [ ] **Step 5: Root layout with fonts + placeholder page**

`app/layout.tsx`:
```tsx
import type { Metadata } from "next";
import { clash, satoshi } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lab Megu — Practical AI, Automation & Systems for SMEs",
  description:
    "Lab Megu turns messy workflows, manual tasks, scattered data, and unclear AI ideas into useful systems, automations, dashboards, and internal tools.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${clash.variable} ${satoshi.variable}`}>
      <body>{children}</body>
    </html>
  );
}
```
`app/page.tsx` (temporary):
```tsx
export default function Home() {
  return (
    <main className="min-h-screen grid-overlay glow-field flex items-center px-8">
      <h1 className="font-display text-6xl font-semibold">Lab Megu</h1>
    </main>
  );
}
```

- [ ] **Step 6: `.gitignore` additions**

Append: `data/`, `.env`, `.env.local`.

- [ ] **Step 7: Verify**

Run: `npm run build` → compiles. Run `npm run dev` briefly, `curl -s localhost:3000 | grep "Lab Megu"` → match.

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "feat: scaffold Next.js with Lab Megu token system and self-hosted fonts"
```

---

### Task 2: Test infra + `lib/validation.ts` (TDD)

**Files:**
- Create: `vitest.config.ts`, `lib/validation.ts`, `tests/validation.test.ts`
- Modify: `package.json` (scripts: `"test": "vitest run"`)

**Interfaces:**
- Produces: `submissionSchema` (Zod), `type SubmissionInput = z.infer<typeof submissionSchema>`. Fields: `name` (string 2–100), `email` (valid email), `company` (optional string ≤200), `problem` (string 10–5000), `currentTools` (optional ≤2000), `desiredOutcome` (optional ≤2000), `website` (honeypot: must be empty), `startedAt` (number; used by server action for min-fill-time).

- [ ] **Step 1: Install and configure**

```bash
npm i -D vitest
```
`vitest.config.ts`:
```ts
import { defineConfig } from "vitest/config";
export default defineConfig({ test: { environment: "node" } });
```

- [ ] **Step 2: Write failing tests** — `tests/validation.test.ts`:

```ts
import { describe, it, expect } from "vitest";
import { submissionSchema } from "../lib/validation";

const valid = {
  name: "Aina", email: "aina@example.com", company: "",
  problem: "Weekly report takes 3 hours of copy-paste.",
  currentTools: "", desiredOutcome: "", website: "", startedAt: 1000,
};

describe("submissionSchema", () => {
  it("accepts a valid submission", () => {
    expect(submissionSchema.safeParse(valid).success).toBe(true);
  });
  it("rejects bad email", () => {
    expect(submissionSchema.safeParse({ ...valid, email: "nope" }).success).toBe(false);
  });
  it("rejects problem under 10 chars", () => {
    expect(submissionSchema.safeParse({ ...valid, problem: "short" }).success).toBe(false);
  });
  it("rejects filled honeypot", () => {
    expect(submissionSchema.safeParse({ ...valid, website: "spam.com" }).success).toBe(false);
  });
  it("allows missing optional fields", () => {
    const { company, currentTools, desiredOutcome, ...rest } = valid;
    expect(submissionSchema.safeParse(rest).success).toBe(true);
  });
});
```

- [ ] **Step 3: Run to verify failure** — `npm test` → FAIL (module not found).

- [ ] **Step 4: Implement `lib/validation.ts`**

```ts
import { z } from "zod";

export const submissionSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().max(200),
  company: z.string().max(200).optional().default(""),
  problem: z.string().min(10).max(5000),
  currentTools: z.string().max(2000).optional().default(""),
  desiredOutcome: z.string().max(2000).optional().default(""),
  website: z.literal("").optional().default(""), // honeypot — any content fails
  startedAt: z.coerce.number(),
});

export type SubmissionInput = z.infer<typeof submissionSchema>;
```
(`zod` ships with create-next-app? No — run `npm i zod react-hook-form @hookform/resolvers`.)

- [ ] **Step 5: Run** — `npm test` → 5 passed.

- [ ] **Step 6: Commit** — `git add -A && git commit -m "feat: submission schema with honeypot validation"`

---

### Task 3: `lib/console-scenarios.ts` (TDD)

**Files:**
- Create: `lib/console-scenarios.ts`, `tests/console-scenarios.test.ts`

**Interfaces:**
- Produces:
```ts
export type ConsoleScenario = {
  id: string;          // slug, used in URL hash prefill
  chip: string;        // chip label shown to user
  detectedProblem: string;
  possibleBuild: string;
  workflowShape: string; // arrow-joined, e.g. "Form → Database → Report → Notification"
  firstMvp: string;
  nextStep: string;
};
export const consoleScenarios: ConsoleScenario[];  // exactly 6
```

- [ ] **Step 1: Failing test** — `tests/console-scenarios.test.ts`:

```ts
import { describe, it, expect } from "vitest";
import { consoleScenarios } from "../lib/console-scenarios";

describe("consoleScenarios", () => {
  it("has exactly 6 scenarios with unique ids", () => {
    expect(consoleScenarios).toHaveLength(6);
    expect(new Set(consoleScenarios.map(s => s.id)).size).toBe(6);
  });
  it("every scenario has all five output fields non-empty", () => {
    for (const s of consoleScenarios) {
      for (const k of ["detectedProblem","possibleBuild","workflowShape","firstMvp","nextStep"] as const)
        expect(s[k].length, `${s.id}.${k}`).toBeGreaterThan(3);
    }
  });
  it("workflow shapes use arrow notation", () => {
    for (const s of consoleScenarios) expect(s.workflowShape).toContain("→");
  });
});
```

- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** with the six scenarios verbatim from spec §5.6 (ids: `manual-report`, `whatsapp-excel`, `review-insight`, `unclear-ai`, `staff-tool`, `system-rescue`). Example entry:

```ts
export const consoleScenarios: ConsoleScenario[] = [
  {
    id: "manual-report",
    chip: "Weekly manual report",
    detectedProblem: "Manual Reporting",
    possibleBuild: "Dashboard + scheduled summary",
    workflowShape: "Form → Database → Report → Notification",
    firstMvp: "1-page dashboard with weekly export",
    nextStep: "Send this problem to Lab Megu",
  },
  // ...remaining 5 exactly per spec §5.6
];
```

- [ ] **Step 4: Run** → 3 passed. **Step 5: Commit** — `git commit -am "feat: lab console scripted scenarios"`

---

### Task 4: `lib/db.ts` SQLite storage (TDD)

**Files:**
- Create: `lib/db.ts`, `tests/db.test.ts`

**Interfaces:**
- Produces: `insertSubmission(input: SubmissionInput): { id: string }` — creates `data/submissions.db` (path from `process.env.DATABASE_PATH`, default `./data/submissions.db`), auto-creates table on first use.
- Consumes: `SubmissionInput` from Task 2.

- [ ] **Step 1: Install** — `npm i better-sqlite3 && npm i -D @types/better-sqlite3`

- [ ] **Step 2: Failing test** — `tests/db.test.ts`:

```ts
import { describe, it, expect, beforeEach } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

describe("insertSubmission", () => {
  beforeEach(() => {
    process.env.DATABASE_PATH = join(mkdtempSync(join(tmpdir(), "labmegu-")), "test.db");
  });
  it("inserts and returns a uuid, row is readable", async () => {
    const { insertSubmission, getDb } = await import("../lib/db?" + Math.random());
    const { id } = insertSubmission({
      name: "Aina", email: "a@b.com", company: "", problem: "Reports take hours every week.",
      currentTools: "Excel", desiredOutcome: "", website: "", startedAt: 0,
    });
    expect(id).toMatch(/^[0-9a-f-]{36}$/);
    const row = getDb().prepare("SELECT * FROM submissions WHERE id = ?").get(id) as Record<string, unknown>;
    expect(row.name).toBe("Aina");
    expect(row.source).toBe("lab.megu.my");
    expect(row.created_at).toBeTruthy();
  });
});
```

- [ ] **Step 3: Run** → FAIL. **Step 4: Implement `lib/db.ts`**

```ts
import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import type { SubmissionInput } from "./validation";

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (db) return db;
  const path = resolve(process.env.DATABASE_PATH ?? "./data/submissions.db");
  mkdirSync(dirname(path), { recursive: true });
  db = new Database(path);
  db.pragma("journal_mode = WAL");
  db.exec(`CREATE TABLE IF NOT EXISTS submissions (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    company TEXT,
    problem TEXT NOT NULL,
    current_tools TEXT,
    desired_outcome TEXT,
    source TEXT NOT NULL DEFAULT 'lab.megu.my',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`);
  return db;
}

export function insertSubmission(input: SubmissionInput): { id: string } {
  const id = randomUUID();
  getDb().prepare(
    `INSERT INTO submissions (id, name, email, company, problem, current_tools, desired_outcome)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(id, input.name, input.email, input.company || null, input.problem,
        input.currentTools || null, input.desiredOutcome || null);
  return { id };
}
```
(Test uses dynamic import + cache-bust because `db` is module-level; that's fine for one test. Do not add a reset function to production code for tests' sake.)

- [ ] **Step 5: Run** → 1 passed. **Step 6: Commit** — `git commit -am "feat: sqlite submission storage"`

---

### Task 5: `lib/telegram.ts` (TDD, fetch mocked)

**Files:**
- Create: `lib/telegram.ts`, `tests/telegram.test.ts`

**Interfaces:**
- Produces: `formatSubmissionMessage(input: SubmissionInput): string` (pure) and `sendTelegramNotification(input: SubmissionInput): Promise<boolean>` — returns `false` on ANY failure (missing env, network error, non-200); never throws.

- [ ] **Step 1: Failing tests** — `tests/telegram.test.ts`:

```ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { formatSubmissionMessage, sendTelegramNotification } from "../lib/telegram";

const input = {
  name: "Aina", email: "a@b.com", company: "Klinik Sihat",
  problem: "Weekly report takes hours.", currentTools: "Excel",
  desiredOutcome: "One dashboard", website: "", startedAt: 0,
};

describe("telegram", () => {
  beforeEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

  it("formats message with all provided fields", () => {
    const msg = formatSubmissionMessage(input);
    expect(msg).toContain("Aina");
    expect(msg).toContain("Klinik Sihat");
    expect(msg).toContain("Weekly report takes hours.");
  });
  it("returns false when env vars missing", async () => {
    expect(await sendTelegramNotification(input)).toBe(false);
  });
  it("returns true on 200, calls correct endpoint", async () => {
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "tok");
    vi.stubEnv("TELEGRAM_CHAT_ID", "123");
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);
    expect(await sendTelegramNotification(input)).toBe(true);
    expect(fetchMock.mock.calls[0][0]).toContain("api.telegram.org/bottok/sendMessage");
  });
  it("returns false on network error (never throws)", async () => {
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "tok");
    vi.stubEnv("TELEGRAM_CHAT_ID", "123");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("down")));
    expect(await sendTelegramNotification(input)).toBe(false);
  });
});
```

- [ ] **Step 2: Run** → FAIL. **Step 3: Implement**

```ts
import type { SubmissionInput } from "./validation";

export function formatSubmissionMessage(i: SubmissionInput): string {
  const lines = [
    "New problem submission — lab.megu.my",
    `Name: ${i.name}`,
    `Email: ${i.email}`,
    i.company ? `Company: ${i.company}` : null,
    `Problem: ${i.problem}`,
    i.currentTools ? `Current tools: ${i.currentTools}` : null,
    i.desiredOutcome ? `Desired outcome: ${i.desiredOutcome}` : null,
  ];
  return lines.filter(Boolean).join("\n");
}

export async function sendTelegramNotification(i: SubmissionInput): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return false;
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: formatSubmissionMessage(i) }),
    });
    return res.ok;
  } catch (err) {
    console.error("[telegram] notification failed:", err);
    return false;
  }
}
```

- [ ] **Step 4: Run** → 4 passed. **Step 5: Commit** — `git commit -am "feat: telegram notification with failure isolation"`

---

### Task 6: Motion foundation + section primitives

**Files:**
- Create: `components/motion/GsapProvider.tsx`, `components/motion/Reveal.tsx`, `components/motion/useReducedMotion.ts`, `components/SectionHeader.tsx`
- Modify: `app/layout.tsx` (wrap children in `GsapProvider`)

**Interfaces:**
- Produces:
  - `<Reveal delay={0.1} className="...">{children}</Reveal>` — client component; fades+rises 24px on scroll-enter via ScrollTrigger; instant-show under reduced motion.
  - `<SectionHeader index="01" label="MANIFESTO" title="..." sub="..." />` — server component; mono eyebrow `{index} / {label}`, Clash Display headline (clamp 2.25rem→4.5rem), optional muted sub.
  - `useReducedMotion(): boolean` hook.

- [ ] **Step 1: Install** — `npm i gsap @gsap/react`

- [ ] **Step 2: `GsapProvider.tsx`**

```tsx
"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function GsapProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => { gsap.registerPlugin(ScrollTrigger); }, []);
  return <>{children}</>;
}
```

- [ ] **Step 3: `useReducedMotion.ts`**

```ts
"use client";
import { useSyncExternalStore } from "react";
const query = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(query);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
export const useReducedMotion = () =>
  useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
```

- [ ] **Step 4: `Reveal.tsx`**

```tsx
"use client";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useReducedMotion } from "./useReducedMotion";

type Props = { children: React.ReactNode; delay?: number; className?: string };

export function Reveal({ children, delay = 0, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useGSAP(() => {
    if (reduced || !ref.current) return;
    gsap.fromTo(ref.current,
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", delay,
        scrollTrigger: { trigger: ref.current, start: "top 85%", once: true } });
  }, { scope: ref, dependencies: [reduced] });
  return <div ref={ref} className={className}>{children}</div>;
}
```

- [ ] **Step 5: `SectionHeader.tsx`**

```tsx
export function SectionHeader({ index, label, title, sub }:
  { index: string; label: string; title: string; sub?: string }) {
  return (
    <div className="mb-14 max-w-3xl">
      <p className="font-mono text-xs tracking-[0.2em] text-accent mb-5">{index} / {label}</p>
      <h2 className="font-display font-semibold leading-[1.05] text-[clamp(2.25rem,5vw,4.5rem)]">{title}</h2>
      {sub && <p className="mt-5 text-lg text-muted max-w-xl">{sub}</p>}
    </div>
  );
}
```

- [ ] **Step 6: Wire provider in layout, verify** — `npm run build` passes; temporary page still renders. **Step 7: Commit** — `git commit -am "feat: gsap motion foundation and section primitives"`

---

### Task 7: Navigation + Footer

**Files:**
- Create: `components/sections/Nav.tsx` (client), `components/sections/Footer.tsx` (server)
- Modify: `app/page.tsx` (compose Nav + placeholder main + Footer)

**Interfaces:**
- Consumes: tokens, fonts. Section anchor ids used across the site (Produces, fixed here): `#builds`, `#problems`, `#console`, `#process`, `#work`, `#why`, `#submit`.

- [ ] **Step 1: `Nav.tsx`** — sticky top, transparent until scrolled 24px then `bg-bg/80 backdrop-blur border-b border-line` (the ONLY allowed blur). Left: wordmark `LAB MEGU` (font-display, tracking-tight) with a 10px cyan square glyph. Desktop right: links What We Build `#builds` · Problems `#problems` · Process `#process` · Work `#work` (mono, text-sm, `text-muted hover:text-text`, transition-colors) + CTA button `Submit Problem` → `#submit` (`bg-accent text-bg font-medium rounded-full px-5 py-2 hover:brightness-110 transition-[filter]`). Mobile (`md:hidden`): hamburger (two 1.5px lines SVG) → full-screen `bg-bg` overlay, links stacked font-display text-4xl, GSAP stagger fade-in (skip animation if reduced motion), close on link click. Track scroll with a passive listener + `useState`.

- [ ] **Step 2: `Footer.tsx`** — `border-t border-line`, 3-column grid (stacks on mobile): (1) wordmark + "Practical AI, automation, and systems for SMEs." (2) mono link list: lab.megu.my, hello@megu.my (mailto from `NEXT_PUBLIC_CONTACT_EMAIL`), Score by Megu → score.megu.my, ahmadafif.com, GitHub → github.com/ahmadafif5321, Privacy → `/privacy`. (3) empty on mobile. Below: closing line `Useful systems. Less noise.` — font-mono, large (`text-2xl md:text-4xl`), `text-muted`, generous top margin.

- [ ] **Step 3: Verify** — dev server: sticky nav works, anchors jump, mobile menu opens/closes at 375px width. `npm run build` passes.

- [ ] **Step 4: Commit** — `git commit -am "feat: navigation and footer"`

---

### Task 8: Hero section (static, with fallback visual)

**Files:**
- Create: `components/sections/Hero.tsx` (server), `components/three/HeroSceneFallback.tsx` (server)
- Modify: `app/page.tsx`

**Interfaces:**
- Produces: `<Hero />` renders `<HeroSceneFallback />` in a right-side slot `#hero-visual`; Task 14 swaps in the R3F scene for desktop. Copy verbatim from spec §5.2.

- [ ] **Step 1: `HeroSceneFallback.tsx`** — pure SVG/CSS composition, no JS: a 480px container with (a) concentric SVG circles + icosahedron-style wireframe polygon (stroke `--color-accent` at 40% opacity), (b) inner radial cyan glow via CSS, (c) 3 small floating "card" rects (`bg-bg-card border border-line rounded-lg`) absolutely positioned with slow CSS `@keyframes float` (6s ease-in-out alternate, disabled under `motion-reduce:animate-none`), (d) violet rim glow bottom-left. Must look intentional as the permanent mobile visual, not like a loading state.

- [ ] **Step 2: `Hero.tsx`** — `min-h-screen` asymmetric grid (`lg:grid-cols-[1.1fr_0.9fr]`), glow-field + grid-overlay background, left column: mono eyebrow `LAB MEGU / AI + AUTOMATION + SYSTEMS` (text-accent), H1 `Practical systems for messy business problems.` (font-display font-semibold, `text-[clamp(3rem,7vw,7.5rem)]`, leading-[0.95], tracking-tight), sub paragraph (spec §5.2, `text-muted text-lg max-w-xl`), CTA row: primary `Submit Your System Problem` → `#submit` (cyan pill, same style as nav CTA but larger), secondary `View the Work` → `#work` (border border-line rounded-full, hover:border-accent transition-colors), trust line `Built for real operations. Not AI noise.` (font-mono text-xs text-muted tracking-widest, mt-8). Right column: `<div id="hero-visual"><HeroSceneFallback /></div>`.

- [ ] **Step 3: Verify** — 5-second test: headline, sub, both CTAs, trust line visible above the fold at 1440px and 390px. Build passes. **Step 4: Commit** — `git commit -am "feat: hero section with static system-core visual"`

---

### Task 9: Manifesto + Builds (bento) sections

**Files:**
- Create: `components/sections/Manifesto.tsx`, `components/sections/Builds.tsx`
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `SectionHeader`, `Reveal`. All copy verbatim from spec §5.3 and §5.4. `Builds` has `id="builds"`.

- [ ] **Step 1: `Manifesto.tsx`** — `SectionHeader index="01" label="MANIFESTO"` + lead paragraph (`text-xl text-muted max-w-2xl`). Three cards in a row (stack mobile), each in a `Reveal` with staggered `delay={i * 0.12}`: `bg-bg-card border border-line rounded-2xl p-8`, bold statement in font-display text-2xl (`We don't worship AI.` etc.), support line in text-muted. No icons here — typography carries it.

- [ ] **Step 2: `Builds.tsx`** — `id="builds"`, bg-bg-elevated band. `SectionHeader index="02" label="CAPABILITIES"`. Bento grid: `grid md:grid-cols-3 auto-rows-[minmax(180px,auto)] gap-4`; cards 1 and 5 span 2 columns (`md:col-span-2`) for asymmetry. Each card: `group bg-bg-card border border-line rounded-2xl p-7 transition-[border-color,transform] duration-300 hover:border-accent/40 hover:-translate-y-1`, custom 24px inline SVG glyph (stroke 1.5, currentColor, `text-accent`) unique per card — draw simple abstract line glyphs: branching node (AI Workflow), linked circles (Automation), 3-bar panel (Dashboard), square+wrench lines (Mini System), scatter dots→line (Data Intelligence), broken-then-joined line (System Rescue). Title font-display text-xl, description text-muted text-sm. All 6 cards' copy from spec §5.4.

- [ ] **Step 3: Verify** — hover lift + border glow works, no `transition: all`, grid asymmetric, mobile stacks 1-col. Build passes. **Step 4: Commit** — `git commit -am "feat: manifesto and builds bento sections"`

---

### Task 10: Problem Examples + Why Lab Megu + Founder

**Files:**
- Create: `components/sections/ProblemExamples.tsx`, `components/sections/WhyLabMegu.tsx`
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `SectionHeader`, `Reveal`. Copy verbatim spec §5.5 and §5.9. Ids: `#problems`, `#why`.

- [ ] **Step 1: `ProblemExamples.tsx`** — `id="problems"`. `SectionHeader index="03" label="PROBLEMS"`. The 10 quotes in a 2-col (md) masonry-ish layout using CSS `columns-1 md:columns-2 gap-4` with `break-inside-avoid` cards: mono open-quote glyph `"` in text-accent text-3xl, quote in text-lg. Wrap groups in `Reveal`.

- [ ] **Step 2: `WhyLabMegu.tsx`** — `id="why"`. `SectionHeader index="07" label="WHY"` → wait, indices are sequential on the page: use `06 / WHY` here and `05 / WORK` for portfolio? **Fix the sequence globally now:** 01 MANIFESTO, 02 CAPABILITIES, 03 PROBLEMS, 04 LAB CONSOLE, 05 PROCESS, 06 WORK, 07 WHY, 08 SUBMIT. Four value blocks in a 2×2 grid (`md:grid-cols-2 gap-x-16 gap-y-12`), each: title font-display text-2xl + one-liner text-muted (copy spec §5.9). Below, founder block: `border-t border-line pt-12 mt-20`, mono eyebrow `WHO RUNS THE LAB`, paragraph: **Ahmad Afif.** (text-text font-medium) `Systems builder. Ships automations, dashboards, and AI tools for real operations — then runs them in production.` (text-muted), links `ahmadafif.com` and `GitHub` (mono, text-accent, underline-offset-4 hover:underline, external `rel="noopener"`).

- [ ] **Step 3: Verify + commit** — build passes; `git commit -am "feat: problem examples, why lab megu, founder block"`

---

### Task 11: Process timeline (GSAP scrub)

**Files:**
- Create: `components/sections/Process.tsx` (client)
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `SectionHeader`, `useReducedMotion`. Copy verbatim spec §5.7. Id `#process`, header `05 / PROCESS`.

- [ ] **Step 1: Implement** — Left vertical track: `w-px bg-line` full height with an inner `bg-accent` bar whose `scaleY` is driven by ScrollTrigger scrub (`transformOrigin: top`). Five steps, each a grid row: cyan node dot (8px, `bg-accent` when active — toggle a `data-active` class via the same timeline's progress callbacks or per-step ScrollTriggers with `toggleClass`), step number mono (`01`–`05`), title font-display text-3xl, line text-muted. Reduced motion: line fully drawn, all nodes active, no scrub. Code pattern:

```tsx
useGSAP(() => {
  if (reduced) return;
  gsap.fromTo("#process-bar", { scaleY: 0 }, {
    scaleY: 1, ease: "none",
    scrollTrigger: { trigger: ref.current, start: "top 60%", end: "bottom 60%", scrub: 0.5 },
  });
  gsap.utils.toArray<HTMLElement>("[data-step]").forEach((el) => {
    ScrollTrigger.create({ trigger: el, start: "top 65%", toggleClass: { targets: el, className: "step-active" } });
  });
}, { scope: ref, dependencies: [reduced] });
```
with CSS: `[data-step] .node { background: var(--color-line); } .step-active .node { background: var(--color-accent); box-shadow: 0 0 12px rgba(34,217,238,.6); }`

- [ ] **Step 2: Verify** — scroll grows the line, steps light sequentially; with DevTools emulated reduced-motion everything is static-complete. **Step 3: Commit** — `git commit -am "feat: animated process timeline"`

---

### Task 12: Lab Console (signature interactive)

**Files:**
- Create: `components/sections/LabConsole.tsx` (client)
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `consoleScenarios` from Task 3, `useReducedMotion`. Id `#console`, header `04 / LAB CONSOLE` (compose in page order: after Problems, before Process).
- Produces: selecting a scenario and clicking its CTA navigates to `#submit?problem=<id>` — implemented as `window.location.hash = "submit"` after writing `sessionStorage.setItem("labmegu-prefill", scenario.chip + " — " + scenario.detectedProblem)`. Task 13's form reads and clears this key on mount.

- [ ] **Step 1: Implement UI** — Terminal panel: `bg-bg-card border border-line rounded-2xl overflow-hidden max-w-4xl`, title bar with three 8px dots (`bg-line`) + mono `lab-console — simulation` label. Chip row above panel: 6 buttons (`font-mono text-xs border border-line rounded-full px-4 py-2 hover:border-accent transition-colors`, active: `border-accent text-accent`), horizontal-scroll on mobile (`overflow-x-auto flex gap-2`). Panel body (min-h 320px): idle state shows mono prompt `> pick a problem above to run the analysis_` with blinking cursor (CSS keyframe, `motion-reduce:animate-none`).

- [ ] **Step 2: Implement run sequence** — on chip click: (1) typewriter-echo `> analyzing: "<chip text>"` (30ms/char via `setInterval`; instant if reduced motion), (2) 500ms shimmer line, (3) five output cards revealed sequentially (120ms stagger, CSS transition; all-at-once if reduced): each card = mono label (`DETECTED PROBLEM` etc., text-accent text-[10px] tracking-widest) + value (font-body). Manage with `useState<"idle"|"typing"|"processing"|"done">` + `useEffect` cleanup on scenario switch (clear intervals — switching mid-type must not interleave text). (4) After done: CTA button `Send this problem to Lab Megu` (cyan pill) → sessionStorage prefill + hash navigate. Honest microcopy under panel (mono text-xs text-muted): `Simulated analysis — the real one happens when you submit.`

- [ ] **Step 3: Verify** — all 6 chips produce correct output (cross-check against spec §5.6 table); rapid chip-switching doesn't garble text; reduced motion = instant output; CTA scrolls to submit. **Step 4: Commit** — `git commit -am "feat: lab console interactive simulation"`

---

### Task 13: Submit form + server action (integration)

**Files:**
- Create: `app/actions/submit-problem.ts`, `components/sections/SubmitProblem.tsx` (client)
- Create: `tests/submit-action.test.ts`
- Create: `.env.example`, `.env.local` (gitignored, dev values)
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `submissionSchema` (T2), `insertSubmission` (T4), `sendTelegramNotification` (T5), sessionStorage key `labmegu-prefill` (T12).
- Produces: `submitProblem(prev: ActionState, formData: FormData): Promise<ActionState>` where `type ActionState = { status: "idle" | "success" | "error"; message?: string }`.

- [ ] **Step 1: Failing test for the action** — `tests/submit-action.test.ts`: mock `../lib/telegram` (`vi.mock`) and set `DATABASE_PATH` to temp dir; build a `FormData` with valid fields + `startedAt` 10s in the past → expect `status: "success"` and a DB row; honeypot filled → `status: "error"`; `startedAt` 1s ago (too fast = bot) → `status: "error"`; telegram mock returning `false` still yields `"success"`.

- [ ] **Step 2: Run** → FAIL. **Step 3: Implement `app/actions/submit-problem.ts`**

```ts
"use server";
import { submissionSchema } from "@/lib/validation";
import { insertSubmission } from "@/lib/db";
import { sendTelegramNotification } from "@/lib/telegram";

export type ActionState = { status: "idle" | "success" | "error"; message?: string };
const MIN_FILL_MS = 3000;

export async function submitProblem(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const raw = Object.fromEntries(formData.entries());
  const parsed = submissionSchema.safeParse(raw);
  if (!parsed.success) return { status: "error", message: "Please check the highlighted fields." };
  if (Date.now() - parsed.data.startedAt < MIN_FILL_MS)
    return { status: "error", message: "Please check the highlighted fields." };
  insertSubmission(parsed.data);
  await sendTelegramNotification(parsed.data); // result ignored by design — row is already saved
  return { status: "success" };
}
```

- [ ] **Step 4: Run** → tests pass. **Step 5: Build `SubmitProblem.tsx`** — `id="submit"`, header `08 / SUBMIT` with title/sub from spec §5.10, glow-field background. React Hook Form + zodResolver for client-side errors (inline `text-accent text-xs` messages under fields); hidden inputs: `website` (honeypot, `tabIndex={-1} autoComplete="off"` visually hidden), `startedAt` set once on mount via `useState(() => Date.now())`. Fields per spec §5.10; inputs styled `bg-bg-card border border-line rounded-xl px-4 py-3 focus:border-accent focus:outline-none transition-colors w-full`, labels mono text-xs text-muted. On mount, read+clear `sessionStorage["labmegu-prefill"]` into the problem textarea. Submit via `useActionState(submitProblem, { status: "idle" })`; pending state disables button ("Submitting…"). Success replaces the form (`aria-live="polite"`) with: `Problem received. Lab Megu will review it and reply by email.` + `Prefer email? Contact hello@megu.my` (mailto from `NEXT_PUBLIC_CONTACT_EMAIL`). Magnetic hover on submit button: GSAP `quickTo` translate toward pointer within 24px range, desktop + fine pointer only, skipped under reduced motion.

- [ ] **Step 6: `.env.example`** — exactly as spec §3. Local `.env.local` with `DATABASE_PATH=./data/submissions.db` (no Telegram creds yet — that's fine, telegram returns false).

- [ ] **Step 7: End-to-end verify** — `npm run dev`; submit a real test entry in the browser; confirm success message AND `sqlite3 data/submissions.db "SELECT name, problem FROM submissions"` (or a node one-liner with better-sqlite3) shows the row. Validation errors appear on empty submit. **Step 8: Commit** — `git commit -am "feat: submit problem form with server action, sqlite, telegram"`

---

### Task 14: Hero R3F scene

**Files:**
- Create: `components/three/HeroScene.tsx`, `components/three/HeroVisual.tsx` (client switcher)
- Modify: `components/sections/Hero.tsx` (use `HeroVisual` in the visual slot)

**Interfaces:**
- Consumes: `HeroSceneFallback` (T8), `useReducedMotion` (T6).
- Produces: `HeroVisual` — renders fallback on `< lg` viewports (matchMedia `(min-width: 1024px)`) or reduced motion; otherwise `next/dynamic`-imports `HeroScene` (`ssr: false`, `loading: () => <HeroSceneFallback />`).

- [ ] **Step 1: Install** — `npm i three @react-three/fiber @react-three/drei && npm i -D @types/three`

- [ ] **Step 2: `HeroScene.tsx`** — complete scene, all procedural:

```tsx
"use client";
import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";

function Core() {
  const shell = useRef<THREE.Mesh>(null);
  const inner = useRef<THREE.Mesh>(null);
  useFrame((state, dt) => {
    if (shell.current) { shell.current.rotation.y += dt * 0.15; shell.current.rotation.x += dt * 0.05; }
    if (inner.current) inner.current.rotation.y -= dt * 0.1;
    const t = state.clock.elapsedTime;
    if (inner.current) (inner.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.1 + Math.sin(t * 1.2) * 0.25;
  });
  return (
    <group>
      <mesh ref={shell}>
        <icosahedronGeometry args={[1.6, 1]} />
        <meshBasicMaterial color="#22d9ee" wireframe transparent opacity={0.28} />
      </mesh>
      <mesh ref={inner}>
        <icosahedronGeometry args={[0.9, 2]} />
        <meshStandardMaterial color="#0b0b12" emissive="#22d9ee" emissiveIntensity={1.2} roughness={0.3} metalness={0.6} />
      </mesh>
    </group>
  );
}

function Panels() {
  const panels = [
    { pos: [2.4, 0.9, -0.4], rot: 0.3, size: [1.1, 0.65] },
    { pos: [-2.2, -0.6, 0.3], rot: -0.25, size: [0.9, 0.55] },
    { pos: [1.8, -1.3, 0.6], rot: 0.15, size: [0.8, 0.5] },
  ] as const;
  return (
    <>
      {panels.map((p, i) => (
        <Float key={i} speed={1.2 + i * 0.3} rotationIntensity={0.15} floatIntensity={0.6}>
          <mesh position={p.pos as unknown as THREE.Vector3} rotation={[0, p.rot, 0]}>
            <planeGeometry args={[p.size[0], p.size[1]]} />
            <meshStandardMaterial color="#101018" emissive="#7c5cfc" emissiveIntensity={0.15}
              side={THREE.DoubleSide} transparent opacity={0.9} />
          </mesh>
        </Float>
      ))}
    </>
  );
}

function Stream() {
  const ref = useRef<THREE.Points>(null);
  const { positions, offsets } = useMemo(() => {
    const N = 120;
    return {
      positions: new Float32Array(N * 3),
      offsets: Float32Array.from({ length: N }, (_, i) => (i / N) * Math.PI * 2),
    };
  }, []);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime * 0.25;
    const pos = ref.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < offsets.length; i++) {
      const p = ((offsets[i] + t) % (Math.PI * 2)) / (Math.PI * 2); // 0→1 along path
      const angle = offsets[i];
      const r = 4.5 * (1 - p) + 1.7 * p;
      pos[i * 3] = Math.cos(angle) * r;
      pos[i * 3 + 1] = Math.sin(angle * 1.7) * 1.4 * (1 - p);
      pos[i * 3 + 2] = Math.sin(angle) * r * 0.4;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.035} color="#22d9ee" transparent opacity={0.7} sizeAttenuation />
    </points>
  );
}

function Rig() {
  useFrame((state) => {
    const { pointer, camera } = state;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, pointer.x * 0.4, 0.05);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, pointer.y * 0.25, 0.05);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function HeroScene() {
  return (
    <div className="h-[520px] w-full" aria-hidden>
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 6], fov: 45 }} gl={{ antialias: true, alpha: true }}>
        <fog attach="fog" args={["#050508", 6, 12]} />
        <ambientLight intensity={0.3} />
        <pointLight position={[4, 3, 4]} intensity={12} color="#22d9ee" />
        <pointLight position={[-4, -2, 2]} intensity={8} color="#7c5cfc" />
        <Core />
        <Panels />
        <Stream />
        <Rig />
      </Canvas>
    </div>
  );
}
```

- [ ] **Step 3: `HeroVisual.tsx`** — client component: `const desktop = useSyncExternalStore(...matchMedia("(min-width:1024px)")...)`; `const reduced = useReducedMotion()`; if `!desktop || reduced` → `<HeroSceneFallback />` else dynamic `HeroScene`. Additionally pause rendering off-screen: wrap Canvas mount in an `IntersectionObserver`-gated state — unmount the Canvas when hero is fully out of view (simplest reliable "pause").

- [ ] **Step 4: Verify perf budget** — `npm run build`; check the route's first-load JS: the three chunk must be a separate async chunk (dynamic import), page-level first-load without it. `ls -la .next/static/chunks | sort -k5 -n | tail -5` — three chunk ≤ ~350KB gz target (spec §4); note actual size in commit message. Scene: idle drift visible, pointer parallax subtle, no jank while scrolling (check DevTools performance ~60fps on the hero).

- [ ] **Step 5: Commit** — `git commit -am "feat: procedural R3F hero scene with fallback switching"`

---

### Task 15: Portfolio section

**Files:**
- Create: `components/sections/Portfolio.tsx`, `public/portfolio/.gitkeep`
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `SectionHeader`, `Reveal`. Copy verbatim spec §5.8. Id `#work`, header `06 / WORK`.
- Produces: screenshot slots — `next/image` pointing at `/portfolio/score-megu.png` etc.; until files exist, render a styled placeholder (see step 2). Drop-in later requires zero code changes beyond adding files with these exact names: `score-megu.png`, `ejen-megu.png`, `kirafaraid.png`.

- [ ] **Step 1: Flagship card (Score by Megu)** — full-width card `bg-bg-card border border-line rounded-3xl overflow-hidden lg:grid lg:grid-cols-2`: left content pane: `LIVE` badge (mono text-[10px], cyan dot with `animate-pulse motion-reduce:animate-none`, border border-accent/40 rounded-full px-3 py-1), title `Score by Megu` font-display text-4xl, description + supporting line from spec §5.8, tag row (mono text-[10px] border border-line rounded-full px-3 py-1: Review Intelligence · AI Audit · SME Tool · Dashboard), button `View Score by Megu` → https://score.megu.my (cyan pill, `target="_blank" rel="noopener"`). Right pane: browser-frame mockup — a div with top bar (3 dots + mono `score.megu.my`) and the image slot.

- [ ] **Step 2: Screenshot slot component (inline in Portfolio.tsx)** —

```tsx
function Shot({ src, alt }: { src: string; alt: string }) {
  // Placeholder until real screenshots land in public/portfolio/
  const [missing, setMissing] = useState(false); // NOTE: makes Portfolio a client component — acceptable
  if (missing) return (
    <div className="aspect-[16/10] grid place-items-center bg-bg-elevated grid-overlay">
      <span className="font-mono text-xs text-muted">screenshot pending</span>
    </div>
  );
  return <Image src={src} alt={alt} width={1280} height={800} onError={() => setMissing(true)}
    className="aspect-[16/10] object-cover object-top" />;
}
```

- [ ] **Step 3: Supporting grid** — 5 cards (`md:grid-cols-2 lg:grid-cols-3 gap-4`), each: label badge (`LIVE` cyan / `OPEN SOURCE` violet border / `LAB SYSTEM` plain line border — mono 10px), title font-display text-xl, one-line description (spec §5.8), link arrow (inline SVG ↗, 1.5px stroke) where a URL exists: Ejen Megu → https://ejen.megu.my, Whisper Malay → https://github.com/ahmadafif5321/Whisper-Malay, manusiawi → https://github.com/ahmadafif5321/manusiawi. KiraFaraid: `PRODUCT` label, NO link (spec §14 — confirm URL before launch). Review Data Collector + Keyword Intelligence Pipeline: `LAB SYSTEM`, no links.

- [ ] **Step 4: Verify + commit** — all external links open correctly, placeholders render cleanly. `git commit -am "feat: portfolio section with flagship case study and supporting grid"`

---

### Task 16: Privacy page, SEO, OG image, README

**Files:**
- Create: `app/privacy/page.tsx`, `public/og.png`, `README.md`, `app/icon.svg`
- Modify: `app/layout.tsx` (full metadata), `app/page.tsx` (final section order + section `aria-label`s)

- [ ] **Step 1: Final page composition check** — `app/page.tsx` order: Nav, Hero, Manifesto, Builds, ProblemExamples, LabConsole, Process, Portfolio, WhyLabMegu, SubmitProblem, Footer. Exactly one `h1` (hero). Every section `<section id aria-label>`.

- [ ] **Step 2: Metadata** — extend `app/layout.tsx`:

```ts
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://lab.megu.my"),
  title: "Lab Megu — Practical AI, Automation & Systems for SMEs",
  description: "Lab Megu turns messy workflows, manual tasks, scattered data, and unclear AI ideas into useful systems, automations, dashboards, and internal tools.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Lab Megu — Practical AI, Automation & Systems for SMEs",
    description: "Practical systems for messy business problems.",
    url: "/", siteName: "Lab Megu", images: ["/og.png"], type: "website",
  },
  twitter: { card: "summary_large_image", title: "Lab Megu", description: "Practical systems for messy business problems.", images: ["/og.png"] },
};
```

- [ ] **Step 3: OG image** — generate `public/og.png` (1200×630) with a small Node script using `@vercel/og` is overkill; instead write `scripts/og.html` (dark bg #050508, grid overlay, wordmark LAB MEGU in Clash Display, tagline, cyan glow) and screenshot it at 1200×630 with Playwright/Chromium headless (`npx playwright screenshot --viewport-size=1200,630 scripts/og.html public/og.png` — install playwright as devDep if absent). Also `app/icon.svg`: 32px cyan square glyph on near-black.

- [ ] **Step 4: `app/privacy/page.tsx`** — typographic page (max-w-2xl, mono eyebrow `PRIVACY`): what's collected (name, email, company, problem description), why (to review and reply to submissions), use (never sold or shared), deletion (email hello@megu.my), contact. Own metadata title `Privacy — Lab Megu`. Back-link to `/`.

- [ ] **Step 5: README.md** — sections: overview, stack, local setup (`npm i && npm run dev`), env vars table (from `.env.example` with explanations), Telegram bot setup (@BotFather → token; get chat id via `getUpdates`), where submissions live (`data/submissions.db`, WAL, read with any sqlite client), deploy runbook (build standalone → `PORT=3020 node .next/standalone/server.js` → systemd unit example → `cloudflared` route command for lab.megu.my), how to add portfolio screenshots (exact filenames), performance notes (3D desktop-only, chunk budget).

- [ ] **Step 6: Verify + commit** — `npm run build`; view-source shows OG tags; `/privacy` renders. `git commit -am "feat: seo metadata, og image, privacy page, readme"`

---

### Task 17: UI Designer anti-slop audit (dispatch, separate lane)

**Files:** whatever the audit flags (fix inline).

This is the professional-designer gate the user demanded. Dispatch the **UI Designer** agent (read + screenshot) with this brief: run the dev server, screenshot every section at 1440px and 390px, and grade against: (1) spec §2 visual system fidelity — tokens, type scale, spacing rhythm, glow restraint; (2) the Global Constraints anti-slop list — flag ANY emoji, gray-palette class, `transition-all`, icon-library import, glassmorphism, centered-template composition, or default-shadcn styling; (3) hierarchy — mono eyebrow / display headline / muted body pattern consistent across all 8 indexed sections; (4) the "would a designer sign this?" call per section with a concrete fix if not.

- [ ] **Step 1:** Dispatch audit, collect findings ranked by severity.
- [ ] **Step 2:** Apply every CONFIRMED finding (typography/spacing/color fixes are in-scope; new features are not).
- [ ] **Step 3:** Grep-verify the mechanical rules: `grep -rn "transition-all\|lucide\|text-gray\|bg-slate\|zinc-" app components` → zero hits; `grep -rnP "[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}]" app components lib` → zero hits.
- [ ] **Step 4:** Copy audit: `grep -rin "unlock the power\|revolutioniz\|cutting-edge\|seamless\|digital transformation\|future-ready\|next-generation\|empowering\|elevate\|supercharge" app components lib` → zero hits.
- [ ] **Step 5:** Commit — `git commit -am "polish: ui designer audit fixes"`

---

### Task 18: Performance + accessibility pass

- [ ] **Step 1: Production build + Lighthouse** — `npm run build && PORT=3020 npm start`; run `npx lighthouse http://localhost:3020 --preset=desktop --quiet --chrome-flags="--headless"` and mobile default preset. Targets (spec §1): ≥95 desktop / ≥85 mobile performance. If mobile misses: confirm three-chunk isn't in mobile critical path (it shouldn't load at all < 1024px — verify via DevTools network at 390px), check font `display: swap`, image sizes.
- [ ] **Step 2: Reduced-motion sweep** — DevTools emulate `prefers-reduced-motion`: hero fallback shown, no typewriter, timeline pre-drawn, reveals instant. 
- [ ] **Step 3: Keyboard + a11y** — tab through nav → CTAs → chips → form: visible focus (`focus-visible` ring `outline-accent`), form labels associated, success message announced (`aria-live`), contrast: `#9B9BA8` on `#050508` ≈ 7:1 (passes AA), `#22D9EE` on `#050508` for text ≥ 14px only.
- [ ] **Step 4: Mobile walkthrough** — 390px: no horizontal scroll (`document.documentElement.scrollWidth === window.innerWidth`), tap targets ≥44px, console chips scrollable, form usable.
- [ ] **Step 5: Commit** — `git commit -am "perf: lighthouse and accessibility pass"` (include scores in commit body).

---

### Task 19: Deploy to mini PC + ultraqa gate

- [ ] **Step 1: Standalone output** — `next.config.ts`: `output: "standalone"`. Build; verify `node .next/standalone/server.js` serves on PORT=3020 (copy `public/` and `.next/static` into standalone dir per Next docs — script this in `package.json` as `"deploy:build"`).
- [ ] **Step 2: systemd unit** — write `deploy/lab-megu.service` (WorkingDirectory=repo, `Environment=PORT=3020`, `EnvironmentFile=.env.local`, `ExecStart=node .next/standalone/server.js`, `Restart=always`). Install + enable requires sudo — provide commands in README; ask user to run if sudo prompts.
- [ ] **Step 3: Cloudflared route** — USER ACTION: add `lab.megu.my` ingress to existing tunnel config pointing at `http://localhost:3020` + DNS route. Exact commands in README. Verify `curl -sI https://lab.megu.my` → 200 once done.
- [ ] **Step 4: Telegram creds** — USER ACTION: create bot via @BotFather, put `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID` in `.env.local`, restart service; submit a live test through the real site; confirm Telegram message + DB row.
- [ ] **Step 5: Final gate — run `/oh-my-claudecode:ultraqa`** with goal: "lab.megu.my meets spec §1 success criteria and §13 quality bar: form delivers Telegram message + DB row on production; zero banned phrases; Lighthouse ≥85 mobile / ≥95 desktop on production build; reduced-motion and 390px mobile walkthroughs pass." Iterate test→verify→fix until green.
- [ ] **Step 6: Final commit + tag** — `git commit -am "chore: deploy configuration" && git tag v1.0.0`

---

## Self-Review Notes

- **Spec coverage:** §1–§14 all mapped (§5 sections → T7–T15; §3 backend → T2/T4/T5/T13; §4 → T14; §6 → T16; §7 → T16; §8 → T8/T14/T18; §9 order preserved; §10 agents → subagent execution + T17; §11 QA → T18/T19; §12 → Global Constraints + T17 step 4; §13 → T19 ultraqa; §14 open items → T15/T19 USER ACTIONs).
- **Section index fix:** spec's per-section indices (`07 / WHY` etc.) were renumbered to the page-order sequence 01–08 (noted in T10); this is an intentional correction of a spec inconsistency.
- **Type consistency:** `SubmissionInput` (T2) consumed by T4/T5/T13; `ConsoleScenario` (T3) by T12; `ActionState` (T13) self-contained; sessionStorage key `labmegu-prefill` defined T12, consumed T13.
