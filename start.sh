#!/usr/bin/env bash
# CF Workers + Hono Bootstrap
# Usage: bash start.sh
# Requires: Node 18+, npm, git, curl

set -euo pipefail

REPO_RAW="https://raw.githubusercontent.com/SatyaJakkampudiDev/cf-hono-template-setup/main/template"

# ─── Colours ──────────────────────────────────────────────────────────────────

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
BOLD='\033[1m'
DIM='\033[2m'
RESET='\033[0m'

# ─── Spinner ──────────────────────────────────────────────────────────────────

SPINNER_FRAMES=('⠋' '⠙' '⠹' '⠸' '⠼' '⠴' '⠦' '⠧' '⠇' '⠏')
SPINNER_PID=""

start_spinner() {
  local label="$1"
  (
    local i=0
    while true; do
      printf "\r${CYAN}${SPINNER_FRAMES[$((i % 10))]}${RESET} %s   " "$label"
      i=$((i + 1))
      sleep 0.08
    done
  ) &
  SPINNER_PID=$!
  disown "$SPINNER_PID" 2>/dev/null || true
}

stop_spinner() {
  if [[ -n "$SPINNER_PID" ]]; then
    kill "$SPINNER_PID" 2>/dev/null || true
    wait "$SPINNER_PID" 2>/dev/null || true
    SPINNER_PID=""
  fi
}

succeed() {
  stop_spinner
  printf "\r${GREEN}✔${RESET} %s\n" "$1"
}

fail_spin() {
  stop_spinner
  printf "\r${RED}✖${RESET} %s\n" "$1"
}

spin() {
  local label="$1"
  shift
  start_spinner "$label"
  if "$@" >/dev/null 2>&1; then
    succeed "$label"
  else
    fail_spin "$label"
    die "Command failed: $*"
  fi
}

# ─── Utils ────────────────────────────────────────────────────────────────────

die() {
  stop_spinner
  echo
  echo -e "  ${RED}✖${RESET} ${BOLD}$1${RESET}"
  echo
  exit 1
}

print_header() {
  echo
  echo -e "${BOLD}${CYAN}  ╔══════════════════════════════════════════╗${RESET}"
  echo -e "${BOLD}${CYAN}  ║   CF Workers + Hono Bootstrap  v2.0.0   ║${RESET}"
  echo -e "${BOLD}${CYAN}  ╚══════════════════════════════════════════╝${RESET}"
  echo
  echo -e "  ${DIM}Cloudflare Workers · Hono · Drizzle · Better Auth · Neon${RESET}"
  echo
}

print_step() {
  local n="$1" total="$2" label="$3"
  echo
  echo -e "  ${DIM}[${n}/${total}]${RESET} ${BOLD}${label}${RESET}"
}

print_success() {
  echo
  echo -e "${GREEN}  ╔══════════════════════════════════════════╗${RESET}"
  echo -e "${GREEN}  ║         Bootstrap complete! 🚀            ║${RESET}"
  echo -e "${GREEN}  ╚══════════════════════════════════════════╝${RESET}"
  echo
  echo -e "  ${BOLD}Next steps:${RESET}"
  echo -e "  ${DIM}1.${RESET} Copy ${CYAN}.env.example${RESET} → ${CYAN}.dev.vars${RESET} and fill in values"
  echo -e "  ${DIM}2.${RESET} Run ${CYAN}npx @better-auth/cli generate --config ./better-auth.config.ts${RESET}"
  echo -e "  ${DIM}3.${RESET} Run ${CYAN}npm run db:push${RESET} to apply schema to Neon"
  echo -e "  ${DIM}4.${RESET} Run ${CYAN}npm run dev${RESET} to start local dev server"
  echo
}

# ─── Prerequisites ────────────────────────────────────────────────────────────

check_prerequisites() {
  # Node.js
  if ! command -v node &>/dev/null; then
    die "Node.js is not installed. Install it from https://nodejs.org"
  fi
  local node_version
  node_version=$(node --version | sed 's/v//' | cut -d. -f1)
  if [[ "$node_version" -lt 18 ]]; then
    die "Node.js 18+ is required (found v${node_version})"
  fi

  # npm
  if ! command -v npm &>/dev/null; then
    die "npm is not installed."
  fi

  # git
  if ! command -v git &>/dev/null; then
    die "git is not installed."
  fi

  # curl or wget
  if ! command -v curl &>/dev/null && ! command -v wget &>/dev/null; then
    die "curl or wget is required to download template files."
  fi
}

check_connectivity() {
  if command -v curl &>/dev/null; then
    if ! curl -sf --connect-timeout 5 "https://raw.githubusercontent.com" -o /dev/null; then
      die "No internet connection — cannot fetch template files from GitHub."
    fi
  elif command -v wget &>/dev/null; then
    if ! wget -q --timeout=5 --spider "https://raw.githubusercontent.com"; then
      die "No internet connection — cannot fetch template files from GitHub."
    fi
  fi
}

# ─── Fetch file ───────────────────────────────────────────────────────────────

fetch_file() {
  local remote="$1"
  local url="${REPO_RAW}/${remote}"
  if command -v curl &>/dev/null; then
    curl -sf --max-time 15 "$url" || { echo "FETCH_ERROR"; return 1; }
  else
    wget -q -O - --timeout=15 "$url" || { echo "FETCH_ERROR"; return 1; }
  fi
}

write_file() {
  local dest="$1"
  local content="$2"
  local dir
  dir=$(dirname "$dest")
  mkdir -p "$dir"
  printf '%s' "$content" > "$dest"
}

# ─── JSON merge (requires node) ───────────────────────────────────────────────

merge_json() {
  local dest="$1"
  local incoming="$2"
  if [[ ! -f "$dest" ]]; then
    echo "$incoming"
    return
  fi
  node --input-type=module <<EOF
import { readFileSync } from 'node:fs'
const existing = JSON.parse(readFileSync('${dest}', 'utf8'))
const incoming = JSON.parse(\`${incoming//\`/\\\`}\`)
function merge(a, b) {
  const r = { ...a }
  for (const [k, v] of Object.entries(b)) {
    if (v && typeof v === 'object' && !Array.isArray(v) && typeof r[k] === 'object') r[k] = merge(r[k], v)
    else if (Array.isArray(v) && Array.isArray(r[k])) r[k] = [...new Set([...r[k], ...v])]
    else r[k] = v
  }
  return r
}
process.stdout.write(JSON.stringify(merge(existing, incoming), null, 2) + '\\n')
EOF
}

append_rules() {
  local dest="$1"
  local incoming="$2"
  local marker="# cf-hono-template rules"
  if [[ ! -f "$dest" ]]; then
    echo "$incoming"
    return
  fi
  local existing
  existing=$(cat "$dest")
  if echo "$existing" | grep -q "$marker"; then
    # Replace existing block from marker onwards
    echo "$existing" | sed "/${marker}/,\$d"
    echo
    echo "$incoming"
  else
    echo "$existing"
    echo
    echo "$incoming"
  fi
}

write_ide_file() {
  local file="$1"
  local content="$2"
  if [[ "$file" == *.json ]]; then
    local merged
    merged=$(merge_json "$file" "$content")
    write_file "$file" "$merged"
  elif [[ "$file" == *rules ]]; then
    local merged
    merged=$(append_rules "$file" "$content")
    write_file "$file" "$merged"
  else
    write_file "$file" "$content"
  fi
}

# ─── IDE selection ────────────────────────────────────────────────────────────

declare -a IDE_LABELS=(
  "VS Code / Cursor / Windsurf  (.vscode/)"
  "Cursor rules                 (.cursorrules)"
  "Windsurf rules               (.windsurfrules)"
  "Zed                          (.zed/)"
  "JetBrains / WebStorm         (.idea/)"
)

declare -a IDE_FILES_0=(".vscode/settings.json" ".vscode/extensions.json")
declare -a IDE_FILES_1=(".cursorrules")
declare -a IDE_FILES_2=(".windsurfrules")
declare -a IDE_FILES_3=(".zed/settings.json")
declare -a IDE_FILES_4=(".idea/codeStyles.xml")

select_ides() {
  echo
  echo -e "  ${CYAN}?${RESET} Which IDE settings do you want?"
  echo -e "  ${DIM}Enter numbers separated by spaces, 'all', or press Enter to skip${RESET}"
  local i=0
  for label in "${IDE_LABELS[@]}"; do
    echo -e "    ${DIM}$((i+1)))${RESET} $label"
    i=$((i + 1))
  done
  printf "  ${CYAN}›${RESET} Your choice: "
  read -r ide_input

  SELECTED_IDE_FILES=()

  if [[ -z "$ide_input" ]] || [[ "$ide_input" == "skip" ]]; then
    return
  fi

  if [[ "$ide_input" == "all" ]]; then
    ide_input="1 2 3 4 5"
  fi

  for num in $ide_input; do
    local idx=$((num - 1))
    case $idx in
      0) SELECTED_IDE_FILES+=("${IDE_FILES_0[@]}") ;;
      1) SELECTED_IDE_FILES+=("${IDE_FILES_1[@]}") ;;
      2) SELECTED_IDE_FILES+=("${IDE_FILES_2[@]}") ;;
      3) SELECTED_IDE_FILES+=("${IDE_FILES_3[@]}") ;;
      4) SELECTED_IDE_FILES+=("${IDE_FILES_4[@]}") ;;
      *) echo -e "  ${YELLOW}!${RESET} Ignoring invalid option: ${num}" ;;
    esac
  done
}

# ─── Core template files ─────────────────────────────────────────────────────

CORE_FILES=(
  "src/bindings.ts"
  "src/app.ts"
  "src/index.ts"
  "src/types/app.types.ts"
  "src/types/db.types.ts"
  "src/constants/http-status-codes.ts"
  "src/constants/http-status-phrases.ts"
  "src/constants/app-messages.ts"
  "src/exceptions/base.exception.ts"
  "src/exceptions/not-found.exception.ts"
  "src/exceptions/unauthorized.exception.ts"
  "src/exceptions/forbidden.exception.ts"
  "src/exceptions/unprocessable.exception.ts"
  "src/exceptions/conflict.exception.ts"
  "src/lib/db.ts"
  "src/lib/auth.ts"
  "src/lib/http-client/IHttpAdapter.ts"
  "src/lib/http-client/FetchAdapter.ts"
  "src/lib/http-client/HttpClient.ts"
  "src/middleware/error.middleware.ts"
  "src/middleware/not-found.middleware.ts"
  "src/middleware/env.middleware.ts"
  "src/config/cors.config.ts"
  "src/db/schema/index.ts"
  "src/db/repository.ts"
  "src/utils/response.util.ts"
  "src/utils/pagination.util.ts"
  "src/utils/logger.util.ts"
  "src/utils/zod-errors.util.ts"
  "src/validations/example/example.validation.ts"
  "src/repositories/example/example.repository.ts"
  "src/services/example/example.service.ts"
  "src/handlers/example/example.handlers.ts"
  "src/routes/example/example.routes.ts"
  "wrangler.toml"
  "drizzle.config.ts"
  "better-auth.config.ts"
  "tsconfig.json"
  "biome.jsonc"
  ".env.example"
  ".gitignore"
)

update_package_scripts() {
  local pkg="package.json"
  node --input-type=module <<'EOF'
import { readFileSync, writeFileSync } from 'node:fs'
const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
pkg.scripts = {
  ...pkg.scripts,
  dev: 'wrangler dev',
  deploy: 'wrangler deploy',
  'deploy:staging': 'wrangler deploy --env staging',
  typecheck: 'tsc --noEmit',
  lint: 'biome lint .',
  'lint:fix': 'biome lint --write .',
  format: 'biome format --write .',
  'cf:types': 'wrangler types',
  'db:generate': 'drizzle-kit generate',
  'db:migrate': 'drizzle-kit migrate',
  'db:studio': 'drizzle-kit studio',
  'db:push': 'drizzle-kit push',
}
writeFileSync('package.json', JSON.stringify(pkg, null, 2) + '\n')
EOF
}

# ─── Main ─────────────────────────────────────────────────────────────────────

main() {
  print_header

  # Prerequisites
  start_spinner "Checking prerequisites…"
  check_prerequisites
  check_connectivity
  succeed "Prerequisites OK"

  # Project name
  echo
  printf "  ${CYAN}?${RESET} Project name ${DIM}(my-hono-app)${RESET}: "
  read -r PROJECT_NAME
  PROJECT_NAME="${PROJECT_NAME:-my-hono-app}"

  if ! echo "$PROJECT_NAME" | grep -qE '^[a-z0-9-]+$'; then
    die "Project name must be lowercase letters, numbers, and hyphens only."
  fi

  if [[ -d "$PROJECT_NAME" ]]; then
    printf "  ${CYAN}?${RESET} Directory '${YELLOW}${PROJECT_NAME}${RESET}' already exists. Continue inside it? ${DIM}(y/N)${RESET} "
    read -r confirm_overwrite
    if [[ ! "$confirm_overwrite" =~ ^[Yy] ]]; then
      die "Aborted."
    fi
  fi

  # IDE selection
  SELECTED_IDE_FILES=()
  select_ides

  # Step 1 — Scaffold
  print_step 1 5 "Creating Hono project"

  if [[ ! -d "$PROJECT_NAME" ]]; then
    start_spinner "Running npm create hono…"
    npm create hono@latest "$PROJECT_NAME" -- --template cloudflare-workers --pm npm --install >/dev/null 2>&1 || true
    if [[ ! -d "$PROJECT_NAME" ]]; then
      fail_spin "npm create hono failed"
      die "Could not create project directory. Check npm and try again."
    fi
    succeed "Hono project created"
  else
    echo -e "  ${DIM}Using existing directory${RESET}"
  fi

  cd "$PROJECT_NAME"

  # Step 2 — Dependencies
  print_step 2 5 "Installing dependencies"

  spin "Installing production dependencies…" \
    npm install hono @hono/zod-validator zod drizzle-orm @neondatabase/serverless better-auth nanoid

  spin "Installing dev dependencies…" \
    npm install --save-dev wrangler @cloudflare/workers-types drizzle-kit typescript ultracite @biomejs/biome

  spin "Updating package.json scripts…" \
    bash -c "$(declare -f update_package_scripts); update_package_scripts"

  # Step 3 — Template files
  print_step 3 5 "Downloading template files"

  FAILED_FILES=()

  start_spinner "Fetching ${#CORE_FILES[@]} core files…"
  for file in "${CORE_FILES[@]}"; do
    content=$(fetch_file "$file") || { FAILED_FILES+=("$file"); continue; }
    if [[ "$file" == "wrangler.toml" ]]; then
      content="${content//cf-hono-app/$PROJECT_NAME}"
    fi
    write_file "$file" "$content"
  done

  if [[ ${#FAILED_FILES[@]} -gt 0 ]]; then
    fail_spin "Some files failed to download"
    echo -e "  ${YELLOW}Failed files:${RESET}"
    for f in "${FAILED_FILES[@]}"; do
      echo -e "    ${DIM}• $f${RESET}"
    done
    echo
    printf "  ${CYAN}?${RESET} Continue anyway? ${DIM}(y/N)${RESET} "
    read -r continue_anyway
    if [[ ! "$continue_anyway" =~ ^[Yy] ]]; then
      die "Aborted due to download errors."
    fi
  else
    succeed "Fetched ${#CORE_FILES[@]} core files"
  fi

  # Step 4 — IDE files
  print_step 4 5 "Writing IDE settings"

  if [[ ${#SELECTED_IDE_FILES[@]} -gt 0 ]]; then
    IDE_FAILED=()
    start_spinner "Writing ${#SELECTED_IDE_FILES[@]} IDE file(s)…"
    for file in "${SELECTED_IDE_FILES[@]}"; do
      content=$(fetch_file "$file") || { IDE_FAILED+=("$file"); continue; }
      write_ide_file "$file" "$content"
    done
    if [[ ${#IDE_FAILED[@]} -gt 0 ]]; then
      fail_spin "Some IDE files failed"
      for f in "${IDE_FAILED[@]}"; do
        echo -e "    ${DIM}• $f${RESET}"
      done
    else
      succeed "IDE settings written"
    fi
  else
    echo -e "  ${DIM}No IDE settings selected — skipping${RESET}"
  fi

  # Step 5 — Lint + typecheck + git
  print_step 5 5 "Finalising"

  start_spinner "Running biome lint --write…"
  npx biome lint --write . --unsafe >/dev/null 2>&1 || true
  succeed "Biome lint done"

  start_spinner "Running tsc --noEmit…"
  npx tsc --noEmit >/dev/null 2>&1 || true
  succeed "TypeScript typecheck done"

  start_spinner "Initialising git…"
  if ! git rev-parse --git-dir >/dev/null 2>&1; then
    git init >/dev/null 2>&1
    git add -A >/dev/null 2>&1
    git commit -m "chore: initial scaffold via cf-hono-template" >/dev/null 2>&1
  fi
  succeed "Git repository ready"

  print_success
}

# Cleanup on interrupt
trap 'stop_spinner; echo; echo -e "  ${YELLOW}!${RESET} Interrupted."; exit 130' INT TERM

main "$@"
