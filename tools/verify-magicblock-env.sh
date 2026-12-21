#!/usr/bin/env bash
# Read-only environment + live service check for MagicBlock Blitz v11.
# No keys are read, no transactions are sent.
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
NOW_ISO="$(date -u '+%Y-%m-%d %H:%M:%S UTC')"
echo "== MagicBlock Blitz v11 environment check — $NOW_ISO =="

# Deadline countdown
python3 - <<'PY'
from datetime import datetime, timezone
now = datetime.now(timezone.utc)
deadline = datetime(2026, 12, 22, 10, 0, tzinfo=timezone.utc)
delta = deadline - now
if delta.total_seconds() > 0:
    h, rem = divmod(int(delta.total_seconds()), 3600)
    m, s = divmod(rem, 60)
    print(f"Deadline: 2026-12-22 10:00 UTC | remaining: {h}h {m:02d}m {s:02d}s")
else:
    print("Deadline 2026-12-22 10:00 UTC has PASSED (or system clock is far off). Recheck the live event page.")
PY

# Local toolchain
echo
echo "-- Local toolchain --"
for c in solana anchor avm cargo rustc node npm pnpm yarn git gh python3; do
  if command -v "$c" >/dev/null 2>&1; then
    printf '%-8s %s\n' "$c" "$("$c" --version 2>/dev/null | head -1)"
  else
    printf '%-8s MISSING\n' "$c"
  fi
done
echo -n "anchor 1.0.2 available in avm: "
if command -v avm >/dev/null 2>&1 && avm list 2>/dev/null | grep -q '1\.0\.2.*installed'; then echo yes; else echo "NO (run: avm install 1.0.2 && avm use 1.0.2)"; fi
echo -n "skills present: "
for p in .agents/skills/magicblock/SKILL.md .agents/skills/solana-dev/SKILL.md .claude/skills/magicblock/SKILL.md .claude/skills/solana-dev/SKILL.md; do
  [ -f "$ROOT/$p" ] && printf '%s=yes ' "$p" || printf '%s=MISSING ' "$p"
done
echo

# Live endpoints
echo
echo "-- Live getVersion (ERs) --"
for ep in \
  https://devnet-as.magicblock.app \
  https://devnet-eu.magicblock.app \
  https://devnet-us.magicblock.app \
  https://devnet-tee.magicblock.app \
  https://as.magicblock.app \
  https://eu.magicblock.app \
  https://mainnet-tee.magicblock.app; do
  out="$(curl -sS --max-time 10 -H 'content-type: application/json' \
    -d '{"jsonrpc":"2.0","id":1,"method":"getVersion"}' "$ep" 2>&1 | head -c 220)"
  printf '%-38s %s\n' "$ep" "$out"
done

echo
echo "-- Status API (live_status only) --"
curl -sS --max-time 15 https://status.magicblock.app/api/services 2>/dev/null | python3 -c '
import json,sys
try:
    s=json.load(sys.stdin)
except Exception as e:
    print("status API parse failed:", e); raise SystemExit
for net,nd in s.get("environments",{}).items():
    for region,rd in nd.get("regions",{}).items():
        for fq,sd in rd.get("servers",{}).items():
            live=sd.get("live_status",{})
            bad={k:v for k,v in live.items() if v is False}
            state = "ALL LIVE" if not bad else "DOWN: " + str(bad)
            print("%-7s %-34s %s" % (net, fq, state))
'

echo
echo "-- Recommended devnet endpoints --"
cat <<'TXT'
Base RPC : https://rpc.magicblock.app/devnet   (fallback: https://api.devnet.solana.com)
Router   : https://devnet-router.magicblock.app/
ER (AS)  : https://devnet-as.magicblock.app    validator MAS1Dt9qreoRMQ14YQuhg8UTZMMzDdKhmkZMECCzk57
ER (EU)  : https://devnet-eu.magicblock.app    validator MEUGGrYPxKk17hCr7wpT6s8dtNokZj5U2L57vjYMS8e
ER (US)  : https://devnet-us.magicblock.app    validator MUS3hc9TCw4cGC12vHNoYcCGzJG1txjgQLZWVoeNHNd
PER/TEE  : https://devnet-tee.magicblock.app   validator MTEWGuqxUpYZGFJQcp8tLN7x5v9BSeoFHYWQQ3n3xzo
Docs     : https://docs.magicblock.gg/
TXT
echo
echo "Reminder: use router getDelegationStatus(account).fqdn for delegated-account reads/txs unless you explicitly pinned a validator."
