import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the SvelteKit $env/dynamic/private virtual module
const mockEnv: Record<string, string | undefined> = {};
vi.mock("$env/dynamic/private", () => ({
    env: mockEnv,
}));

// The module caches config via a singleton. We need to re-import for each test
// to reset the lazy-loaded _config. We'll use dynamic import + resetModules.

describe("getAuthConfig", () => {
    beforeEach(() => {
        // Clear all mock env keys
        for (const key of Object.keys(mockEnv)) {
            delete mockEnv[key];
        }
        // Reset the module registry so _config is re-evaluated
        vi.resetModules();
    });

    async function loadConfig() {
        // Re-mock after resetModules
        vi.doMock("$env/dynamic/private", () => ({
            env: mockEnv,
        }));
        const mod = await import("./config.js");
        return mod.getAuthConfig();
    }

    it("parses valid env into an AuthConfig", async () => {
        mockEnv.COGNITO_USER_POOL_ID = "us-east-1_Abc123";
        mockEnv.COGNITO_CLIENT_ID = "client-id-xyz";
        mockEnv.COGNITO_CLIENT_SECRET = "super-secret";
        mockEnv.COGNITO_REGION = "us-east-1";
        mockEnv.COGNITO_ENDPOINT = "http://localhost:9229";
        mockEnv.SESSION_COOKIE_NAME = "my_session";
        mockEnv.SESSION_COOKIE_DOMAIN = ".example.com";
        mockEnv.SESSION_COOKIE_SECURE = "true";

        const config = await loadConfig();

        expect(config.userPoolId).toBe("us-east-1_Abc123");
        expect(config.clientId).toBe("client-id-xyz");
        expect(config.clientSecret).toBe("super-secret");
        expect(config.region).toBe("us-east-1");
        expect(config.endpoint).toBe("http://localhost:9229");
        expect(config.sessionCookieName).toBe("my_session");
        expect(config.cookieDomain).toBe(".example.com");
        expect(config.cookieSecure).toBe(true);
    });

    it("applies defaults: region='us-east-1', sessionCookieName='tcf_session', cookieSecure=true", async () => {
        mockEnv.COGNITO_USER_POOL_ID = "us-east-1_Pool";
        mockEnv.COGNITO_CLIENT_ID = "test-client";

        const config = await loadConfig();

        expect(config.region).toBe("us-east-1");
        expect(config.sessionCookieName).toBe("tcf_session");
        expect(config.cookieSecure).toBe(true);
    });

    it("endpoint is undefined when COGNITO_ENDPOINT is unset", async () => {
        mockEnv.COGNITO_USER_POOL_ID = "us-east-1_Pool";
        mockEnv.COGNITO_CLIENT_ID = "test-client";

        const config = await loadConfig();

        expect(config.endpoint).toBeUndefined();
    });

    it("endpoint is undefined when COGNITO_ENDPOINT is empty string", async () => {
        mockEnv.COGNITO_USER_POOL_ID = "us-east-1_Pool";
        mockEnv.COGNITO_CLIENT_ID = "test-client";
        mockEnv.COGNITO_ENDPOINT = "";

        const config = await loadConfig();

        expect(config.endpoint).toBeUndefined();
    });

    it("clientSecret is undefined when COGNITO_CLIENT_SECRET is empty", async () => {
        mockEnv.COGNITO_USER_POOL_ID = "us-east-1_Pool";
        mockEnv.COGNITO_CLIENT_ID = "test-client";
        mockEnv.COGNITO_CLIENT_SECRET = "";

        const config = await loadConfig();

        expect(config.clientSecret).toBeUndefined();
    });

    it("cookieSecure is false when SESSION_COOKIE_SECURE='false'", async () => {
        mockEnv.COGNITO_USER_POOL_ID = "us-east-1_Pool";
        mockEnv.COGNITO_CLIENT_ID = "test-client";
        mockEnv.SESSION_COOKIE_SECURE = "false";

        const config = await loadConfig();

        expect(config.cookieSecure).toBe(false);
    });

    it("throws ZodError when COGNITO_USER_POOL_ID is missing", async () => {
        mockEnv.COGNITO_CLIENT_ID = "test-client";

        await expect(loadConfig()).rejects.toThrow();
    });

    it("throws ZodError when COGNITO_CLIENT_ID is missing", async () => {
        mockEnv.COGNITO_USER_POOL_ID = "us-east-1_Pool";

        await expect(loadConfig()).rejects.toThrow();
    });

    it("throws ZodError when COGNITO_ENDPOINT is not a valid URL", async () => {
        mockEnv.COGNITO_USER_POOL_ID = "us-east-1_Pool";
        mockEnv.COGNITO_CLIENT_ID = "test-client";
        mockEnv.COGNITO_ENDPOINT = "not-a-url";

        await expect(loadConfig()).rejects.toThrow();
    });
});
