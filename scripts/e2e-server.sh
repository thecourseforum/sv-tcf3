#!/usr/bin/env bash
# scripts/e2e-server.sh — Start the ephemeral test DB + built app for e2e tests.
#
# Used as the Playwright webServer command. Ensures DB is ready before
# the Node server starts accepting connections.
#
# Usage (via playwright.config.ts webServer.command):
#   bash scripts/e2e-server.sh
#
# Teardown: Playwright kills this process tree when tests finish.
# The DB container is stopped by globalTeardown.

set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"

# Start the test DB (idempotent — reuses existing container)
bash "${PROJECT_ROOT}/scripts/test-db.sh"

# Export the DATABASE_URL for the app
export DATABASE_URL="${DATABASE_URL:-postgres://tcf:tcf@localhost:55444/tcf_test}"

# Start the built SvelteKit app (foreground, so Playwright can manage the process)
exec node "${PROJECT_ROOT}/build/index.js"
