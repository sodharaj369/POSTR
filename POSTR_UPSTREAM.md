# POSTR Upstream Tracking (`gitroomhq/postiz-app`)

This document tracks the relationship between Blazesndo **POSTR** and the official upstream Postiz repository (`https://github.com/gitroomhq/postiz-app`).

---

## Upstream Baseline

| Field | Value |
|---|---|
| **Official Upstream Remote** | `https://github.com/gitroomhq/postiz-app.git` (`fetch` only; `push` disabled via `no_push`) |
| **Private POSTR Origin Remote** | `https://github.com/sodharaj369/POSTR.git` |
| **Last Successfully Integrated Upstream Commit** | `44df988cb1840dc5eb50755536b3e6e326d27fc3` (`Merge pull request #2481 from gitroomhq/feat/runpod-slideshow`) |
| **Current Checked-Out Upstream Base** | `44df988cb1840dc5eb50755536b3e6e326d27fc3` |
| **Date of Last Integration** | `2026-11-26` |
| **Base Docker Image Version** | `ghcr.io/gitroomhq/postiz-app:v2.26.0` (`sha256:875e61ac5d0ac43c3dec78a78a7032dfb03d9a8c6d4936ebb18adb606cc207c5`, tag commit `132859f32d3647276d7e1d80917335cfeefb9129`) |
| **Upstream `version.txt` Note** | `version.txt` in upstream source says `v1.47.0` (last touched upstream on 2025-06-07 in `6eee397b`); actual release versions are injected via Git tag (`NEXT_PUBLIC_VERSION`) during container builds. |

---

## Upstream Updates Pending Review

- **`9457cfb16d3647276d7e1d80917335cfeefb9129`** (`upstream/main` head observed on `2026-11-27`) — pending review in a future `chore/upstream-sync-*` branch after the POSTR baseline is stabilized.

---

## Known Compatibility Notes & Merge Considerations

1. **Docker Overlay Base Compatibility (`v2.26.0` vs `44df988c`):**
   - Verified byte-for-byte parity between `44df988c` and `v2.26.0` for all overlaid non-asset files (`proxy.ts`, `register.tsx`, `auth/layout.tsx`, `p/[id]/page.tsx`, `colors.scss`, `global.scss`, and site page metadata files).
   - Upstream commits after `v2.26.0` removed `transloadit` from `(app)/layout.tsx`, `(extension)/layout.tsx`, and `(provider)/layout.tsx`; therefore `Dockerfile.postr` does **not** overwrite those three layout files and pins `FROM ghcr.io/gitroomhq/postiz-app:v2.26.0`.
   - When integrating newer upstream commits later, either update the pinned image tag in `Dockerfile.postr` to match the integrated release tag or build from `Dockerfile.dev`.
2. **Files Modified by POSTR (Watch for Upstream Conflicts):**
   - Theme & layout: `apps/frontend/src/app/colors.scss`, `apps/frontend/src/app/global.scss`, `apps/frontend/src/components/new-layout/logo.tsx`, `apps/frontend/src/components/ui/logo-text.component.tsx`, `apps/frontend/src/components/layout/logout.component.tsx`
   - Auth & legal: `apps/frontend/src/app/(app)/auth/layout.tsx`, `apps/frontend/src/components/auth/register.tsx`, `apps/frontend/src/components/auth/testimonial.tsx`, `apps/frontend/src/proxy.ts`, `libraries/react-shared-libraries/src/helpers/testomonials.tsx`
   - Page `<title>` metadata across `apps/frontend/src/app/(app)/`

---

## Upstream Integration Checklist (Future Syncs)

1. `git fetch upstream`
2. Inspect new commits: `git log --oneline 44df988c..upstream/main`
3. Create sync branch: `git checkout -b chore/upstream-sync-YYYYMMDD postr/customizations`
4. Merge upstream (`git merge upstream/main`) and resolve any conflicts without dropping POSTR branding/fixes.
5. Rebuild and run regression checks (startup, auth, multi-brand workspaces, team permissions, media uploads, calendar/scheduling, branding, legal pages).
6. Update `CHANGELOG.md` and `POSTR_UPSTREAM.md`, then merge to `main`.
