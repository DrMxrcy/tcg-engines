---
id: 323
title: Shared: after one failed refresh the game connection can drop for good
type: bug
version: 0.8.6
status: planned
created: 2026-12-24
---

# 🐛 Plan 323: Shared: after one failed refresh the game connection can drop for good
> Type: bug · Target: v0.8.6

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 16 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. gateway-client/src/manager.ts:455-475 keeps the connection after a failed renewal but leaves refreshAttempted and wasRefreshing set. :1048 takes a ticket of null as a new ticket. The review also reports a reconnect on every tab switch with a fast clock, no new timer for a new expiry, and a listener that is not removed.
- **Expected:** A renewal that failed once can be tried again, and signing out does not reuse a ticket.
- **Repro steps:** Fail one renewal, then send an authentication error; set the ticket to null.

## 🩺 Root Cause
- **Culprit:** gateway-client/src/manager.ts.
- **Why:** To be confirmed by the reproduction test.

## ✅ Acceptance
- **Passes when:** each of the five cases has a test or is recorded as refuted
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** a rejected login retries without end

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify the suites of the package and of every importer are green on fivem
