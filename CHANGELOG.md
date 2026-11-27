# Changelog

All notable POSTR customisations, fixes, and upstream Postiz integrations for Blazesndo are documented in this file.

---

## [POSTR-006] - 2026-11-27
- **Description:** Hide/remove all **Agent** and Copilot assistant UI surfaces: hide the `Agent` sidebar item, hide the `Agents / Dev` Settings tab, redirect `/agents` and `/agents/[id]` to `/launches`, hide `CopilotPopup` in Create Post modal, and skip `Connect Agents` in Onboarding.
- **Category:** POSTR feature
- **Files modified:**
  - `apps/frontend/src/components/layout/top.menu.tsx`
  - `apps/frontend/src/components/layout/settings.component.tsx`
  - `apps/frontend/src/app/(app)/(site)/agents/layout.tsx`
  - `apps/frontend/src/app/(app)/(site)/agents/page.tsx`
  - `apps/frontend/src/app/(app)/(site)/agents/[id]/page.tsx`
  - `apps/frontend/src/components/new-launch/manage.modal.tsx`
  - `apps/frontend/src/components/onboarding/onboarding.modal.tsx`
  - `Dockerfile.postr`
- **Reason for change:** User requested removing/hiding Agent menus and assistant panels while preserving upstream files cleanly for future Postiz updates.
- **Testing performed:** Rebuilt `postr-app:local` (`docker compose up -d --build postiz`); verified in headless Chrome (`task-820`) that the sidebar contains only `Calendar`, `Analytics`, `Media`, and `Settings` (`hasAgentLink: false`, `hasAgentText: false`), `/agents` and `/agents/new` both redirect to `/launches`, and Settings omits `Agents / Dev` (`hasAgentsTab: false`), with screenshots `phase7-no-agent-calendar.png` and `phase7-no-agent-settings.png`.
- **Commit hash:** `84edab89` (`84edab8971bcdd2215f9f304a4b03a4fd105e1f3`)

## [POSTR-005] - 2026-11-27
- **Description:** Expand **Platform API Keys** and **Add Channel** `Setup Needed` / OAuth route guards from 6 platforms to all 23 server-credential groups (covering all 25 OAuth/bot integrations including Reddit, Google Business Profile, TikTok, TikTok Business, Pinterest, Dribbble, Discord, Slack, Kick, Twitch, Mastodon, Farcaster, Telegram, VK, Whop, and MeWe) plus search/status filtering in Settings.
- **Category:** POSTR bug fix
- **Files modified:**
  - `libraries/nestjs-libraries/src/services/platform.credentials.service.ts`
  - `apps/frontend/src/components/settings/platform.credentials.component.tsx`
- **Reason for change:** Reddit and other OAuth/bot integrations omitted from the initial 6-platform list did not display `Setup Needed` in **Add Channel**, allowing users to click Reddit and hit `reddit.com` with an empty `client_id=` error (`invalid client id`), and could not be configured via the Admin UI.
- **Testing performed:** Rebuilt `postr-app:local` (`docker compose up -d --build postiz`); verified `/api/integrations` marks all 25 server-key providers `configured: false` (and all 10 user-token/extension providers `configured: true`), confirmed `/api/integrations/social/reddit` blocks with error JSON when unconfigured, verified `PUT`/`DELETE` Reddit credentials and live `reddit.com/api/v1/authorize?client_id=test_reddit_client_123` generation, and confirmed headless Chrome UI screenshots (`phase6-reddit-guard.png` showing 25 `Setup Needed` badges and `phase6-settings-reddit.png` showing filtered Reddit config card).
- **Commit hash:** `c1395d64` (`c1395d64737a0d22635a98aaa826be82533ceafa`)

## [POSTR-004] - 2026-11-27
- **Description:** Add Admin-only **Platform API Keys** settings UI (`Settings -> Platform API Keys`), AES-256-GCM encrypted credential storage in `/config/platform-credentials.enc.json` with Redis pub/sub sync to `backend` and `orchestrator`, backend OAuth route guard middleware, and **Add Channel** `Setup Needed` indicator/guard.
- **Category:** POSTR feature
- **Files modified:**
  - `libraries/nestjs-libraries/src/services/platform.credentials.service.ts`
  - `libraries/nestjs-libraries/src/integrations/integration.manager.ts`
  - `apps/backend/src/api/api.module.ts`
  - `apps/backend/src/api/routes/settings.controller.ts`
  - `apps/orchestrator/src/app.module.ts`
  - `apps/frontend/src/components/settings/platform.credentials.component.tsx`
  - `apps/frontend/src/components/layout/settings.component.tsx`
  - `apps/frontend/src/components/launches/add.provider.component.tsx`
  - `Dockerfile.postr`
- **Reason for change:** Allow `SUPERADMIN` and `ADMIN` accounts to manage social OAuth credentials (LinkedIn, Facebook/Instagram, Instagram Standalone, Threads, X, YouTube) from the UI without editing `.env` or source code, block regular `USER` access, and prevent broken OAuth redirects (such as empty LinkedIn `client_id=`) when credentials are not configured.
- **Testing performed:** Rebuilt `postr-app:local` via `docker compose up -d --build postiz`; verified `403` for `USER` (`editor@blazesndo.local`), `200` for `SUPERADMIN` (`admin@blazesndo.local`), encrypted `iv`/`tag`/`data` storage in `/config/platform-credentials.enc.json`, `Setup Needed` badges (8 unconfigured channels) and redirect guard in `/launches`, live LinkedIn OAuth URL generation (`client_id=test_li_client_id`) after `PUT /settings/platform-credentials`, and clean `DELETE` reset back to `configured: false`.
- **Commit hash:** `b91a01f0` (`b91a01f0c49b5e60aeba697ee10b27cf0a612718`)

## [POSTR-003] - 2026-11-27
- **Description:** Add POSTR Docker branding overlay (`Dockerfile.postr`) pinned to `ghcr.io/gitroomhq/postiz-app:v2.26.0` and shared Compose override (`docker-compose.override.yaml`).
- **Category:** POSTR feature
- **Files modified:**
  - `Dockerfile.postr`
  - `docker-compose.override.yaml`
- **Reason for change:** Allow rapid, reproducible local builds of branded POSTR on top of the official Postiz `v2.26.0` image without modifying upstream `docker-compose.yaml` or `Dockerfile.dev`, while keeping `JWT_SECRET` isolated in gitignored `.env`.
- **Testing performed:** Built `postr-app:local` via `docker compose up -d --build postiz`; verified `postiz`, `postiz-postgres`, `postiz-redis`, and `temporal` startup, PM2 online status (`backend`, `frontend`, `orchestrator`), and `HTTP 200` on `http://localhost:4007/auth/login` across container restarts.
- **Commit hash:** `1918b9b0` (`1918b9b047363a3c8bbed5c32470ee821671401a`)

## [POSTR-002] - 2026-11-27
- **Description:** Replace upstream auth testimonials with original Blazesndo/POSTR content and add local `/legal/terms` and `/legal/privacy` pages.
- **Category:** POSTR feature
- **Files modified:**
  - `libraries/react-shared-libraries/src/helpers/testomonials.tsx`
  - `apps/frontend/src/components/auth/testimonial.tsx`
  - `apps/frontend/src/components/auth/register.tsx`
  - `apps/frontend/src/proxy.ts`
  - `apps/frontend/src/app/(app)/legal/terms/page.tsx`
  - `apps/frontend/src/app/(app)/legal/privacy/page.tsx`
- **Reason for change:** Remove Postiz-specific review copy and external `postiz.com/terms` and `postiz.com/privacy` redirects from Sign Up / Sign In screens while matching the POSTR navy/orange theme.
- **Testing performed:** Verified in headless Chrome that `/auth` links point to `/legal/terms` and `/legal/privacy`, both pages render `HTTP 200` with POSTR branding (signed out and signed in), and updated testimonials render cleanly.
- **Commit hash:** `c2785edc` (`c2785edc07ff80967b215cd2bf2c707b1d3bf826`)

## [POSTR-001] - 2026-11-27
- **Description:** Apply basic POSTR visual branding (logo, cropped icon, favicon, orange/navy palette, browser page titles, and logout label) while preserving Postiz layout and functionality.
- **Category:** POSTR feature
- **Files modified:**
  - `Logos/Postr Pixel Play Logo.png`
  - `apps/frontend/public/postr-logo.png`
  - `apps/frontend/public/postr-icon.png`
  - `apps/frontend/public/favicon.png`
  - `apps/frontend/public/favicon.ico`
  - `apps/frontend/src/app/colors.scss`
  - `apps/frontend/src/app/global.scss`
  - `apps/frontend/src/components/new-layout/logo.tsx`
  - `apps/frontend/src/components/ui/logo-text.component.tsx`
  - `apps/frontend/src/components/layout/logout.component.tsx`
  - `apps/frontend/src/app/(app)/auth/layout.tsx`
  - `apps/frontend/src/app/(app)/auth/page.tsx`
  - `apps/frontend/src/app/(app)/auth/login/page.tsx`
  - `apps/frontend/src/app/(app)/auth/forgot/page.tsx`
  - `apps/frontend/src/app/(app)/auth/forgot/[token]/page.tsx`
  - `apps/frontend/src/app/(app)/auth/activate/page.tsx`
  - `apps/frontend/src/app/(app)/auth/activate/[code]/page.tsx`
  - `apps/frontend/src/app/(app)/(site)/launches/page.tsx`
  - `apps/frontend/src/app/(app)/(site)/analytics/page.tsx`
  - `apps/frontend/src/app/(app)/(site)/media/page.tsx`
  - `apps/frontend/src/app/(app)/(site)/settings/page.tsx`
  - `apps/frontend/src/app/(app)/(site)/agents/page.tsx`
  - `apps/frontend/src/app/(app)/(site)/agents/layout.tsx`
  - `apps/frontend/src/app/(app)/(site)/agents/[id]/page.tsx`
  - `apps/frontend/src/app/(app)/(preview)/p/[id]/page.tsx`
- **Reason for change:** Brand the internal Blazesndo social media platform as POSTR using official orange (`#FF6B00`) and navy (`#071222` / `#0D1D35`) colours and supplied logo assets.
- **Testing performed:** Verified in headless Chrome across `/auth`, `/auth/login`, `/launches` (`Brand Alpha` and `Brand Beta` switching), `/settings?tab=teams`, `/media`, and `/analytics` with all titles, logos, and assets loading cleanly.
- **Commit hash:** `7285b971` (`7285b97160d14abee7c5f79456f4470dd0ad7256`)
