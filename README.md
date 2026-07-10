# Lab Megu

Lab Megu builds practical systems for messy business problems: automations,
dashboards, AI-assisted workflows, and internal tools for SMEs. This repo is
the source for the Lab Megu landing page, deployed at
[lab.megu.my](https://lab.megu.my).

The page is a single-scroll, cinematic showcase: pill navigation, a
scroll-scrubbed video hero with oversized typography, a glass About panel
with a capability marquee, then Services, Lab Console, Selected Systems
(work), Process, Capabilities, Contact (submit-problem form) and Footer,
plus a `/privacy` page. Its job is credibility: show real proof of shipped
work and give visitors a way to send in their own messy problem.

The hero video is scrubbed by scroll (never played): a
`requestAnimationFrame` loop lerps `video.currentTime` toward a target
derived from hero-relative scroll progress, gated by an
IntersectionObserver and `visibilitychange` so no work runs once the hero
leaves the viewport. Under `prefers-reduced-motion` the video holds a
static frame and all parallax / character animation is disabled. If the
video fails to load, the black background and typography carry the hero.
The video URL lives in `lib/site.ts` (`HERO_VIDEO_SRC`); contact links are
env-driven (`NEXT_PUBLIC_CONTACT_EMAIL`, optional `NEXT_PUBLIC_WHATSAPP_URL`).

## Stack

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS v4
- GSAP + ScrollTrigger + ScrollToPlugin (lazy-loaded via `lib/gsap.ts`) for
  the hero scrub, glass-panel entrance, scroll reveals, smooth nav
  scrolling and the process timeline
- React Hook Form + Zod for the submit-problem form, handled by a server
  action
- better-sqlite3 for storage, Telegram Bot API for notifications
- Vitest for tests, Playwright (Chromium) for screenshots

## Local setup

```bash
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:3000.

Other scripts:

```bash
npm run build   # production build (standalone output)
npm start       # run the production build locally
npm run lint    # eslint
npm test        # vitest run
```

## Environment variables

Copy `.env.example` to `.env` and fill in the values below.

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | yes | Canonical site URL used for metadata and OG tags. `https://lab.megu.my` in production. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | yes | Email shown as the fallback contact address on the submit form and privacy page. |
| `TELEGRAM_BOT_TOKEN` | yes, for notifications | Bot token from @BotFather, used to send a Telegram message on every new submission. |
| `TELEGRAM_CHAT_ID` | yes, for notifications | Chat ID the notification is sent to. |
| `DATABASE_PATH` | yes | File path for the SQLite database that stores submissions. Defaults to `./data/submissions.db`. |
| `PORT` | yes, in production | Port the standalone server listens on. `3020` in production. |

Note: `NEXT_PUBLIC_*` values are baked in at `next build` time. Changing
them requires a rebuild and redeploy, not just a server restart.
`TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `DATABASE_PATH`, and `PORT` are
read at runtime — a restart picks up changes to those.

If `TELEGRAM_BOT_TOKEN` or `TELEGRAM_CHAT_ID` is missing, submissions are
still saved to the database — only the Telegram notification is skipped
(and the failure is logged, not surfaced to the visitor).

## Telegram bot setup

1. Message [@BotFather](https://t.me/BotFather) on Telegram, run `/newbot`,
   and follow the prompts. BotFather returns a bot token — put it in
   `TELEGRAM_BOT_TOKEN`.
2. Send any message to your new bot (or add it to a group/channel you want
   notifications in).
3. Get the chat ID by calling `getUpdates`:

   ```bash
   curl "https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/getUpdates"
   ```

   Find `message.chat.id` in the response and put it in `TELEGRAM_CHAT_ID`.

## Where submissions live

Every form submission is inserted into a SQLite database at the path set by
`DATABASE_PATH` (default `data/submissions.db`, gitignored). The database
runs in WAL mode, so you may also see `submissions.db-wal` and
`submissions.db-shm` alongside it — that is expected.

You can read the database with any SQLite client, for example:

```bash
sqlite3 data/submissions.db "select * from submissions order by created_at desc;"
```

or open it in DB Browser for SQLite, TablePlus, etc.

## Deploy runbook

The app deploys as a Next.js standalone build, run directly with Node on
the mini PC, port 3020, exposed through the existing cloudflared tunnel.

Once the systemd service below is set up, subsequent deploys are one
command (build → copy standalone assets → restart the user service):

```bash
npm run deploy
```

The manual steps it wraps:

1. Build:

   ```bash
   npm run build
   ```

2. The standalone server does not automatically include static assets or
   the public folder, so copy them next to the standalone output:

   ```bash
   cp -r public .next/standalone/public
   cp -r .next/static .next/standalone/.next/static
   ```

3. Run it:

   ```bash
   PORT=3020 node .next/standalone/server.js
   ```

4. For a persistent deployment, run it under systemd. Example unit file at
   `/etc/systemd/system/lab-megu.service`:

   ```ini
   [Unit]
   Description=Lab Megu landing page
   After=network.target

   [Service]
   Type=simple
   WorkingDirectory=/path/to/lab-megu
   Environment=PORT=3020
   Environment=NODE_ENV=production
   EnvironmentFile=/path/to/lab-megu/.env
   ExecStart=/usr/bin/node .next/standalone/server.js
   Restart=on-failure

   [Install]
   WantedBy=multi-user.target
   ```

   Then:

   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable --now lab-megu.service
   ```

5. Route the domain through cloudflared. Add an ingress rule for
   `lab.megu.my` pointing at the local port, alongside the existing rules
   in the tunnel config:

   ```yaml
   ingress:
     - hostname: lab.megu.my
       service: http://localhost:3020
     # ...existing rules
   ```

   Then create the DNS route:

   ```bash
   cloudflared tunnel route dns <tunnel-name-or-id> lab.megu.my
   ```

6. Restart the tunnel service so the new ingress rule takes effect.

## Updating portfolio screenshots

Portfolio screenshots live in `public/portfolio/` with these exact
filenames:

- `score-megu.png` — Score by Megu flagship case study
- `ejen-megu.png` — Ejen Megu supporting card

To recapture them, use Playwright directly (see `.superpowers/sdd/shots.mjs`
for the pattern) or:

```bash
npx playwright screenshot --viewport-size=1280,800 https://score.megu.my public/portfolio/score-megu.png
```

Replace the file in place; no code changes are needed as long as the
filename stays the same.

## Performance notes

- The React Three Fiber hero scene is a desktop-only enhancement. Below the
  `lg` breakpoint and for `prefers-reduced-motion` users, a static SVG/CSS
  fallback renders instead — the 3D scene is never required for the page
  to work or look complete.
- The R3F/three chunk is lazy-loaded via `next/dynamic` (`ssr: false`), so
  it does not block first paint or the hero's text content.
- The hero scene pauses its render loop when scrolled off-screen to free
  the main thread.
