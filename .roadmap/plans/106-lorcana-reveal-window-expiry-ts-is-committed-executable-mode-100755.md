---
id: 106
title: Lorcana: reveal-window-expiry.ts is committed executable (mode 100755)
type: bug
version: 0.3.0
status: done
created: 2026-12-19
foundIn: 101
---

# 🐛 Plan 106: Lorcana: reveal-window-expiry.ts is committed executable (mode 100755)
> Type: bug · Target: v0.3.0

## 🔍 Symptom & Reproduction
- **Observed:** v0.2.0 review: file mode 100755 on a .ts file since c56be0f56; would ship in upstream PRs.
- **Expected:** `reveal-window-expiry.ts` and `discard-zero-minimum-per-player.test.ts` are committed with mode 100644 on their clean branches and on ink/app; no other .ts file under submodules/lorcana/packages/lorcana gains or keeps an executable bit introduced by our branches.
- **Repro steps:** `git ls-tree -r <branch> | grep "^100755" | grep "\.ts$"` under submodules/lorcana/packages/lorcana lists the two files.

## 🩺 Root Cause
- **Culprit:** Commit c56be0f56 (reveal windows expire, BUG-94) and the BUG-99 test commit created the files with the executable bit.
- **Why:** Files were created on the WSL box with an executable mode.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-19 git ls-tree: both files 100644 on all tips + ink/app 683335320, blobs unchanged
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-19 git ls-tree before 100755 / after 100644 on d67cb87e4 fa412f2f6 6aa321612 a56966ed5 683335320
- **Fails if:** any file content changes, or a 100755 .ts file that exists on upstream 6de59de1c is changed.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: git ls-tree: reveal-window-expiry.ts 100755 on 1bb2b959a/6da85fb0d/bc3b95976/5b8b5bed3; discard-zero-minimum-per-player.test.ts 100755 on c4f4bb9c7/5b8b5bed3 (2026-12-19)
- [x] Step 2: Apply the fix
  > evidence: mode-only commits d67cb87e4, fa412f2f6, 6aa321612, a56966ed5, stack 683335320: 100644, blobs unchanged (6149d993, 49115462); no 100755 .ts under packages/lorcana on any tip or upstream (2026-12-19)
- [x] Step 3: Verify suite is green
  > evidence: stack 683335320: check-types 3 pkgs exit 0; engine 1571 pass/1 fail, cards 11027 pass/7 fail, 0 new vs baseline; fuzz 60/60 winner GATE PASS; two independent Sonnet verifier passes (2026-12-19)
