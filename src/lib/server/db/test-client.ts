/**
 * Test database client — used by integration tests to bypass SvelteKit's $env/dynamic/private.
 * Reads DATABASE_URL from process.env directly.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";
import * as relations from "./relations";

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
    throw new Error(
        "DATABASE_URL is not set. Run scripts/test-db.sh first, then export DATABASE_URL.",
    );
}

const client = postgres(DATABASE_URL);

export const db = drizzle(client, {
    schema: { ...schema, ...relations },
    casing: "snake_case",
});

export { client };
