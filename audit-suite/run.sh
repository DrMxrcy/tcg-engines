#!/usr/bin/env bash
# Lorcana audit regression suite (roadmap CHORE-38). See README.md.
#   run.sh repro <pin-checkout>                         repro tests vs known-failures.json
#   run.sh fuzz  <pin-checkout> [START] [COUNT] [SHARDS]  seeded bot games vs the fuzz baseline
#   FUZZ_SEATS=3|4 run.sh fuzz ...                         3- or 4-seat bot games; gate: every game has a winner, no hard issue
#   FUZZ_PRESET=pod FUZZ_SEATS=3|4 run.sh fuzz ...         same, as pod games: seeded random starting player (plan 151)
#   FUZZ_PRESET=coconut FUZZ_SEATS=3|4 run.sh fuzz ...     same, as Coconut games: 25 lore and a Coconut per seat (plan 159)
# The pin checkout needs its pnpm install done (node_modules) and bun at $TOOLS inside the container.
set -euo pipefail
SUITE="$(cd "$(dirname "$0")" && pwd)"
MODE="${1:?usage: run.sh repro|fuzz <pin-checkout> [START COUNT SHARDS]}"
TARGET="$(cd "${2:?pin checkout path}" && pwd)"
CPUS="${CPUS:-2}"
IMAGE="${IMAGE:-node:24-bookworm}"
TOOLS="${TOOLS:-/w/.tools/bin}"
SHA="$(git -C "$TARGET" rev-parse --short=9 HEAD)"
RUN="${RUN_ID:-$SHA-$(date +%Y%m%d-%H%M%S)}"
OUT_HOST="$TARGET/.runs/audit-suite/$RUN"
OUT="/w/.runs/audit-suite/$RUN"
L=submodules/lorcana/packages/lorcana
CARDS_DIR="$TARGET/$L/lorcana-cards/src/cards/zz-audit-suite"
SIM_FILE="$TARGET/$L/lorcana-simulator/src/testing/ai-strategy/zz-audit-suite-fuzz.test.ts"
mkdir -p "$OUT_HOST"
cleanup() { rm -rf "$CARDS_DIR" "$SIM_FILE"; }
trap cleanup EXIT

in_docker() { # <cpus> <workdir under the package dir> <command>
  docker run --rm --cpus "$1" -u "$(id -u):$(id -g)" -e HOME=/tmp/h -e LORCANA_STATIC_REGISTRY_VERIFY \
    -v "$TARGET:/w" -v "$SUITE:/suite:ro" -w "/w/$L/$2" "$IMAGE" \
    bash -c "export PATH=$TOOLS:\$PATH; mkdir -p /tmp/h; $3"
}

echo "audit-suite: mode=$MODE pin=$SHA out=$OUT_HOST"
case "$MODE" in
  repro)
    rm -rf "$CARDS_DIR"; cp -R "$SUITE/repro" "$CARDS_DIR"
    in_docker "$CPUS" lorcana-cards "bun test src/cards/zz-audit-suite --reporter=junit --reporter-outfile=$OUT/repro.xml > $OUT/repro.log 2>&1 || true"
    in_docker 1 lorcana-cards "bun /suite/report.ts repro $OUT/repro.xml /suite/known-failures.json" | tee "$OUT_HOST/report.txt"
    exit "${PIPESTATUS[0]}"
    ;;
  fuzz)
    START="${3:-2000}"; COUNT="${4:-1200}"; SHARDS="${5:-4}"; SEATS="${FUZZ_SEATS:-2}"
    case "$SEATS" in 2) SEATS_ENV="" ;; 3|4) SEATS_ENV="FUZZ_SEATS=$SEATS " ;; *) echo "FUZZ_SEATS must be 2, 3 or 4" >&2; exit 2 ;; esac
    case "${FUZZ_PRESET:-}" in "") ;; pod|coconut) [[ "$SEATS" != 2 ]] || { echo "FUZZ_PRESET=$FUZZ_PRESET needs FUZZ_SEATS 3 or 4" >&2; exit 2; }; SEATS_ENV="${SEATS_ENV}FUZZ_PRESET=$FUZZ_PRESET " ;; *) echo "FUZZ_PRESET must be pod or coconut" >&2; exit 2 ;; esac
    cp "$SUITE/harness/fuzz.test.ts" "$SIM_FILE"
    PER=$(( (COUNT + SHARDS - 1) / SHARDS ))
    pids=()
    for ((i = 0; i < SHARDS; i++)); do
      S=$(( START + i * PER )); N=$(( PER < START + COUNT - S ? PER : START + COUNT - S ))
      (( N > 0 )) || continue
      in_docker 1 lorcana-simulator "${SEATS_ENV}FUZZ_START=$S FUZZ_COUNT=$N FUZZ_OUT=$OUT bun test --timeout 0 src/testing/ai-strategy/zz-audit-suite-fuzz.test.ts > $OUT/shard-$S.log 2>&1" &
      pids+=($!)
    done
    for p in "${pids[@]}"; do wait "$p" || true; done
    if [[ "$SEATS" == 2 ]]; then
      in_docker 1 lorcana-simulator "bun /suite/report.ts fuzz $OUT /suite/baseline/fuzz-78dab91a0.jsonl" | tee "$OUT_HOST/report.txt"
    else
      in_docker 1 lorcana-simulator "bun /suite/report.ts seats $OUT" | tee "$OUT_HOST/report.txt"
    fi
    exit "${PIPESTATUS[0]}"
    ;;
  *) echo "unknown mode $MODE" >&2; exit 2 ;;
esac
