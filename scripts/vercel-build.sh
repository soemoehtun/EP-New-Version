#!/usr/bin/env bash
set -euo pipefail

# Install an official, checksum-verified Go toolchain if one is unavailable.
if ! command -v go >/dev/null 2>&1; then
  go_version=1.26.11
  go_archive="go${go_version}.linux-amd64.tar.gz"
  go_dir="$(mktemp -d)"
  curl -fsSL 'https://go.dev/dl/?mode=json&include=all' -o "$go_dir/releases.json"
  go_sha="$(node -e 'const fs=require("fs"); const f=JSON.parse(fs.readFileSync(process.argv[1])).flatMap(r=>r.files).find(f=>f.filename===process.argv[2]); if(!f)process.exit(1); process.stdout.write(f.sha256)' "$go_dir/releases.json" "$go_archive")"
  curl -fsSL "https://go.dev/dl/$go_archive" -o "$go_dir/$go_archive"
  echo "$go_sha  $go_dir/$go_archive" | sha256sum -c -
  tar -xzf "$go_dir/$go_archive" -C "$go_dir"
  export PATH="$go_dir/go/bin:$PATH"
fi
go version
go_root="$(go env GOROOT)"
if [[ -f "$go_root/lib/wasm/wasm_exec.js" ]]; then
  cp "$go_root/lib/wasm/wasm_exec.js" public/wasm_exec.js
else
  cp "$go_root/misc/wasm/wasm_exec.js" public/wasm_exec.js
fi
npm run build
