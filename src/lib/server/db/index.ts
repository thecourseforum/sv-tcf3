import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";
import * as relations from "./relations";
import { Resource } from "sst";

function connectionString() {
    const env = process.env;
    if (env.DATABASE_URL) return env.DATABASE_URL;

    // SST links the RDS connection fields into the Lambda environment through
    // Resource. Keeping this fallback here preserves local Docker and test use.
    const resource = (
        Resource as unknown as Record<
            string,
            {
                host?: string;
                username?: string;
                password?: string;
                database?: string;
                port?: number;
            }
        >
    ).Database;
    if (
        !resource?.host ||
        !resource?.username ||
        !resource?.password ||
        !resource?.database
    ) {
        throw new Error(
            "DATABASE_URL is not set and SST Database is not linked",
        );
    }
    return `postgres://${encodeURIComponent(resource.username)}:${encodeURIComponent(resource.password)}@${resource.host}:${resource.port ?? 5432}/${resource.database}`;
}

function createDatabase() {
    const client = postgres(connectionString(), { max: 5, idle_timeout: 20 });
    return drizzle(client, {
        schema: { ...schema, ...relations },
        casing: "snake_case",
    });
}

type Database = ReturnType<typeof createDatabase>;
let database: Database | undefined;

function getDatabase(): Database {
    return (database ??= createDatabase());
}

// SvelteKit may import server modules while building, when neither runtime
// DATABASE_URL nor linked SST resources are available. Resolve the connection
// only when application code first uses the database.
export const db = new Proxy({} as Database, {
    get(_target, property) {
        const instance = getDatabase();
        const value = Reflect.get(instance, property, instance) as unknown;
        return typeof value === "function" ? value.bind(instance) : value;
    },
});
