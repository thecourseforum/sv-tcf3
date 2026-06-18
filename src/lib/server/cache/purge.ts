/**
 * Pluggable cache purge backend.
 *
 * Purging is BEST-EFFORT: failures are logged but never propagated to the
 * caller so that write operations (review create/delete/vote) always succeed
 * even if the cache layer is down.
 *
 * Backend selection via env var CACHE_PURGE_BACKEND:
 *   "none"       → NoopPurger (default; logs in dev)
 *   "varnish"    → VarnishXkeyPurger (HTTP PURGE with xkey header)
 *   "fastly"     → CdnCacheTagPurger using Fastly surrogate-key purge API
 *   "cloudflare" → CdnCacheTagPurger using Cloudflare cache-tag purge API
 */

import { env } from "$env/dynamic/private";

// ─── Interface ─────────────────────────────────────────────────────────────

export interface CachePurger {
    purge(tags: string[]): Promise<void>;
}

// ─── Implementations ───────────────────────────────────────────────────────

/**
 * No-op purger. Logs purge calls in development for debugging visibility.
 */
export class NoopPurger implements CachePurger {
    async purge(tags: string[]): Promise<void> {
        if (env.NODE_ENV !== "production") {
            console.debug(`[cache] NoopPurger.purge(${tags.join(", ")})`);
        }
    }
}

/**
 * Varnish xkey purger — issues a PURGE request with the `xkey` header
 * containing space-separated tags. Varnish's xkey vmod performs a
 * soft-purge (marks objects as stale) for all matching cache entries.
 *
 * Requires env: VARNISH_PURGE_URL (e.g. http://localhost:6081)
 */
export class VarnishXkeyPurger implements CachePurger {
    private url: string;

    constructor(url?: string) {
        this.url = url ?? env.VARNISH_PURGE_URL ?? "http://localhost:6081";
    }

    async purge(tags: string[]): Promise<void> {
        // xkey-purge header triggers soft-purge in Varnish xkey vmod
        const response = await fetch(this.url, {
            method: "PURGE",
            headers: {
                "xkey-purge": tags.join(" "),
            },
        });

        if (!response.ok) {
            throw new Error(
                `Varnish purge failed: ${response.status} ${response.statusText}`,
            );
        }
    }
}

/**
 * CDN cache-tag purger supporting Fastly and Cloudflare.
 *
 * Fastly: POST /service/<id>/purge with Surrogate-Key header (space-separated).
 * Cloudflare: POST /zones/<id>/purge_cache with JSON body { tags: [...] }.
 *
 * Requires env:
 *   Fastly:     FASTLY_SERVICE_ID, FASTLY_API_TOKEN
 *   Cloudflare: CLOUDFLARE_ZONE_ID, CLOUDFLARE_API_TOKEN
 */
export class CdnCacheTagPurger implements CachePurger {
    private provider: "fastly" | "cloudflare";

    constructor(provider: "fastly" | "cloudflare") {
        this.provider = provider;
    }

    async purge(tags: string[]): Promise<void> {
        if (this.provider === "fastly") {
            await this.purgeFastly(tags);
        } else {
            await this.purgeCloudflare(tags);
        }
    }

    private async purgeFastly(tags: string[]): Promise<void> {
        const serviceId = env.FASTLY_SERVICE_ID;
        const token = env.FASTLY_API_TOKEN;

        if (!serviceId || !token) {
            throw new Error(
                "Fastly purge requires FASTLY_SERVICE_ID and FASTLY_API_TOKEN",
            );
        }

        const response = await fetch(
            `https://api.fastly.com/service/${serviceId}/purge`,
            {
                method: "POST",
                headers: {
                    "Fastly-Key": token,
                    "Surrogate-Key": tags.join(" "),
                    Accept: "application/json",
                },
            },
        );

        if (!response.ok) {
            throw new Error(
                `Fastly purge failed: ${response.status} ${response.statusText}`,
            );
        }
    }

    private async purgeCloudflare(tags: string[]): Promise<void> {
        const zoneId = env.CLOUDFLARE_ZONE_ID;
        const token = env.CLOUDFLARE_API_TOKEN;

        if (!zoneId || !token) {
            throw new Error(
                "Cloudflare purge requires CLOUDFLARE_ZONE_ID and CLOUDFLARE_API_TOKEN",
            );
        }

        const response = await fetch(
            `https://api.cloudflare.com/client/v4/zones/${zoneId}/purge_cache`,
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ tags }),
            },
        );

        if (!response.ok) {
            throw new Error(
                `Cloudflare purge failed: ${response.status} ${response.statusText}`,
            );
        }
    }
}

// ─── Factory ───────────────────────────────────────────────────────────────

/**
 * Select the cache purge backend based on CACHE_PURGE_BACKEND env var.
 * Defaults to NoopPurger when unset or set to "none".
 */
export function getPurger(): CachePurger {
    const backend = (env.CACHE_PURGE_BACKEND ?? "none").toLowerCase();

    switch (backend) {
        case "varnish":
            return new VarnishXkeyPurger();
        case "fastly":
            return new CdnCacheTagPurger("fastly");
        case "cloudflare":
            return new CdnCacheTagPurger("cloudflare");
        case "none":
        default:
            return new NoopPurger();
    }
}

// ─── Convenience ───────────────────────────────────────────────────────────

/**
 * Purge the given cache tags using the configured backend.
 *
 * BEST-EFFORT: errors are logged and swallowed so that write operations
 * (review create/delete/vote) never fail due to cache infrastructure issues.
 *
 * Tags are deduplicated and empty strings are filtered before purging.
 *
 * @example
 * ```ts
 * // After a successful review creation:
 * await purgeTags(tagsForReviewWrite({ courseId, instructorId, subdeptMnemonic, deptId, userId }));
 * ```
 */
export async function purgeTags(tags: string[]): Promise<void> {
    // Deduplicate and filter empty/whitespace tags
    const cleaned = [...new Set(tags.filter((t) => t.trim().length > 0))];

    if (cleaned.length === 0) return;

    try {
        const purger = getPurger();
        await purger.purge(cleaned);
    } catch (error) {
        // Best-effort: log the failure but never throw into the caller.
        // A write must succeed even if the cache cannot be purged.
        console.error("[cache] purge failed (best-effort, swallowed):", error);
    }
}
