/**
 * Vitest globalSetup for the integration test project.
 * Verifies that DATABASE_URL is set and the database is reachable with seeded data.
 * Does NOT start the container — that's done by scripts/test-db.sh beforehand.
 */
import postgres from "postgres";

export async function setup() {
    const url = process.env.DATABASE_URL;
    if (!url) {
        throw new Error(
            "DATABASE_URL is not set. Run `./scripts/test-db.sh` first and export DATABASE_URL.",
        );
    }

    // Verify connectivity and that the seed was applied
    const client = postgres(url);
    try {
        const [row] = await client`SELECT COUNT(*)::int AS cnt FROM review`;
        if (!row || row.cnt === 0) {
            throw new Error(
                "Database appears empty (0 reviews). Run `./scripts/test-db.sh` to migrate + seed.",
            );
        }
        console.log(
            `[integration.setup] Connected to test DB (${row.cnt} reviews found).`,
        );
    } finally {
        await client.end();
    }
}
