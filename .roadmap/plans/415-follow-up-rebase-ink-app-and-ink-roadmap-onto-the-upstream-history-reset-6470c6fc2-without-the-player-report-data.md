---
id: 415
title: Follow-up: Rebase ink/app and ink/roadmap onto the upstream history reset (6470c6fc2) without the player report data — remaining steps
type: chore
version: 1.0.0
status: planned
created: 2026-12-31
follow_up_of: 412
---

# Plan 415: Follow-up: Rebase ink/app and ink/roadmap onto the upstream history reset (6470c6fc2) without the player report data — remaining steps
> Type: chore · Target: v1.0.0 · Follow-up of #412

## 🎯 Target Scope & Boundaries
- **Core objective:** #412 was split by `retarget --split`: its ticked steps complete it in v0.8.12, the open ones moved here. Finish the step(s) carried over from #412 Rebase ink/app and ink/roadmap onto the upstream history reset (6470c6fc2) without the player report data ([plan](412-rebase-ink-app-and-ink-roadmap-onto-the-upstream-history-reset-6470c6fc2-without-the-player-report-data.md)); that plan's spec defines them.
- **Out of scope:** anything #412 already shipped.

## ✅ Acceptance
- **Passes when:** every step below is verified as #412's plan specifies.
- **Fails if:** a step is ticked before its verification actually ran.

## 🚶 Step-by-Step Checklist
- [~] Step 1: After the app has moved its pin, and with the owner's OK, replace the fork's `main` (old history, `6de59de1`) with upstream's, and delete `app-pin/d908535f0` and `archive/main-2026-02-12`, the last branches with old history -> target: origin (waiting on: owner; since: 2026-12-31: the app moves its pin after v0.8.12 or v0.9.0)

## ⚖️ Rulings

- **Ruling (2027-01-01, agent):** The app should move straight to v0.9.0 (ce9371a62) instead of v0.8.12. The owner left the choice to the agent on 2027-01-01; the app session was told. The old branches stay until the app reports that nothing builds d908535f0.
- **Ruling (2027-01-01, agent):** Replaces the ruling above: the app session reports that v0.8.12 (c51dac4fb) goes live first, because the owner approved that deploy and the images are being built. It will put v0.9.0 (ce9371a62) to the owner as a second move. app-pin/d908535f0 stays until the app session reports that v0.8.12 is live and no rollback image needs the old pin.
- **Ruling (2027-01-01, agent):** Replaces the ruling above: the app session reports that the owner told it directly to pin v0.9.0 (ce9371a62) in app plan #1772, in one move from d908535f0. app-pin/d908535f0 stays until the app session reports that the new pin is live and no rollback needs the old one.
