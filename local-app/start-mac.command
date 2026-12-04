#!/bin/bash
cd "$(dirname "$0")"
command -v node >/dev/null || { echo "Chua cai Node >= 22 (brew install node)"; read -n1; exit 1; }
echo "=== AI CORP ENGINE ==="
node engine/engine.mjs
