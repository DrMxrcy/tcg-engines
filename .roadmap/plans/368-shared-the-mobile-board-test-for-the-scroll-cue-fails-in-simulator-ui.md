---
id: 368
title: Shared: the mobile board test for the scroll cue fails in simulator-ui
type: bug
version: 0.8.7
status: done
created: 2026-12-24
---

# 🐛 Plan 368: Shared: the mobile board test for the scroll cue fails in simulator-ui
> Type: bug · Target: v0.8.7

## 🔍 Symptom & Reproduction
- **Observed:** Found while running the importers of the shared packages for v0.8.6, the same before and after: one of 394 simulator-ui tests fails (MobilePortraitBoard, scroll cue). The cause is not known.
- **Expected:** The scroll cue test passes and checks the scroll.
- **Repro steps:** vp test run src/components/MobilePortraitBoard.test.tsx in simulator-ui: 1 of 12 fails.

## 🩺 Root Cause
- **Culprit:** MobilePortraitBoard.test.tsx: jsdom has no window.matchMedia, which the click reads for prefers-reduced-motion (MobilePortraitBoard.tsx:306).
- **Why:** The component was given reduced motion without a stub in its test. Every browser has matchMedia, so the test is wrong, not the component. Now stubbed, for both settings.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 simulator-ui: 395 pass, 0 fail, for both motion settings
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 the test failed before with 'window.matchMedia is not a function' (393 pass, 1 fail); the component did not change
- **Fails if:** the component scrolls smoothly with reduced motion

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: the test failed before with 'window.matchMedia is not a function' (393 pass, 1 fail); the component did not change (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: simulator-ui: 395 pass, 0 fail, for both motion settings (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem: simulator-runtime 55 pass, simulator-ui 395, protocol 118, 0 fail, 0 type errors; review of 367 by an independent verifier, 366 and 368 self-review only (2026-12-24)
