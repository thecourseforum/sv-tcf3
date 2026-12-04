#!/usr/bin/env bash
# =============================================================================
# db-bootstrap.sh — Bootstrap the TCF database from a Django dump
#
# Usage:
#   ./scripts/db-bootstrap.sh [/path/to/latest.dump]
#
# Requires: Docker Compose with the db service running
# =============================================================================

set -euo pipefail

DUMP_PATH="${1:-./latest.dump}"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
DRIZZLE_DIR="$PROJECT_DIR/drizzle"

if [ ! -f "$DUMP_PATH" ]; then
    echo "ERROR: Dump file not found at $DUMP_PATH"
    echo "Usage: $0 [/path/to/latest.dump]"
    exit 1
fi

echo "=== TCF Database Bootstrap ==="
echo "DUMP_PATH:    $DUMP_PATH"
echo ""

# Step 1: Apply 0000_old_schema.sql (creates the old Django schema structure)
echo "[1/4] Applying 0000_old_schema.sql (old Django schema)..."
docker compose exec -T db psql -U tcf -d tcf --quiet < "$DRIZZLE_DIR/0000_old_schema.sql"
echo "      Done."

# Step 2: Load data from the dump (data-only, no ownership, triggers disabled)
echo "[2/4] Loading data from dump (pg_restore --data-only)..."
docker compose exec -T db pg_restore --data-only --no-owner --disable-triggers -U tcf -d tcf < "$DUMP_PATH"
echo "      Done."

# Step 3: Apply transformation migrations (drop infra, rename tables, idiomatic cleanup)
echo "[3/5] Applying 0001_drop_django_infra.sql..."
docker compose exec -T db psql -U tcf -d tcf --quiet < "$DRIZZLE_DIR/0001_drop_django_infra.sql"
echo "      Done."

echo "[4/5] Applying 0002_rename_tables.sql..."
docker compose exec -T db psql -U tcf -d tcf --quiet < "$DRIZZLE_DIR/0002_rename_tables.sql"
echo "      Done."

echo "[5/5] Applying 0003_idiomatic_cleanup.sql..."
docker compose exec -T db psql -U tcf -d tcf --quiet < "$DRIZZLE_DIR/0003_idiomatic_cleanup.sql"
echo "      Done."

# Step 6: Record migrations in drizzle's journal table so drizzle-kit knows they're applied
echo ""
echo "=== Recording migrations in __drizzle_migrations ==="
docker compose exec -T db psql -U tcf -d tcf --quiet <<'SQL'
CREATE TABLE IF NOT EXISTS "__drizzle_migrations" (
    id serial PRIMARY KEY,
    hash text NOT NULL,
    created_at bigint
);
-- Insert records for each applied migration (hash = filename, created_at = epoch ms)
INSERT INTO "__drizzle_migrations" (hash, created_at) VALUES
    ('0000_old_schema', extract(epoch from now()) * 1000),
    ('0001_drop_django_infra', extract(epoch from now()) * 1000),
    ('0002_rename_tables', extract(epoch from now()) * 1000),
    ('0003_idiomatic_cleanup', extract(epoch from now()) * 1000);
SQL
echo "      Done."

echo ""
echo "=== Bootstrap complete ==="
echo "Verify with: docker compose exec db psql -U tcf -d tcf -c \"SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename;\""
