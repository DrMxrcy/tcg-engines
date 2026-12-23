# Adversarial review, 2026-12-22

Target: `ink/app` at `5b6497aa5`, Lorcana packages and shared code only. Seven independent Fable reviewers, one per area. Verdict: request changes. No critical findings, five high.

The 12 test files here (18 tests) all failed on the test box on 2026-12-22, as predicted. Each plan says where its test goes.

- v0.8.2: plans 221 to 228 (five HIGH, three MEDIUM)
- v0.8.3: plans 229 to 248 (remaining MEDIUM and LOW), and 249 for the parts not reviewed

The code behind the five HIGH findings comes from upstream and is also in the app's current pin (`161274836`).

Before each release: engine, card and adapter suites, types and lint on fivem; 200 two-player bot games against the reference with every difference explained; 500 games with 3 or 4 players. Known failures at the base: 1 engine, 7 card. Plans that touch shared rules or hidden information also get one independent review.
