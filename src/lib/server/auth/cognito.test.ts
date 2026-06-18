import { describe, it, expect, vi, beforeEach } from "vitest";
import { createHmac } from "node:crypto";

/**
 * Tests for the pure/testable parts of cognito.ts:
 * 1. Error mapping (Cognito SDK error name -> AuthErrorCode + user-safe message)
 * 2. SECRET_HASH computation (HMAC-SHA256 of username+clientId keyed by clientSecret)
 *
 * Both are private functions, so we test them indirectly through signIn/signUp
 * by mocking the AWS SDK and the config module.
 */

// Mock $env/dynamic/private (required by config.ts transitive import)
vi.mock("$env/dynamic/private", () => ({
    env: {},
}));

// Mock the config module to return a known config
vi.mock("./config.js", () => ({
    getAuthConfig: () => ({
        userPoolId: "us-east-1_TestPool",
        clientId: "test-client-id",
        clientSecret: "test-secret-key",
        region: "us-east-1",
        endpoint: undefined,
        sessionCookieName: "tcf_session",
        cookieDomain: undefined,
        cookieSecure: true,
    }),
}));

// Mock the AWS SDK — use a class for the Client
const mockSend = vi.fn();

vi.mock("@aws-sdk/client-cognito-identity-provider", () => {
    return {
        CognitoIdentityProviderClient: class {
            send = mockSend;
        },
        InitiateAuthCommand: class {
            input: unknown;
            constructor(input: unknown) {
                this.input = input;
            }
        },
        SignUpCommand: class {
            input: unknown;
            constructor(input: unknown) {
                this.input = input;
            }
        },
        ConfirmSignUpCommand: class {
            constructor() {}
        },
        ResendConfirmationCodeCommand: class {
            constructor() {}
        },
        ForgotPasswordCommand: class {
            constructor() {}
        },
        ConfirmForgotPasswordCommand: class {
            constructor() {}
        },
        GlobalSignOutCommand: class {
            constructor() {}
        },
    };
});

// We need to reset the module between tests because cognito.ts caches the client singleton
let signIn: (typeof import("./cognito"))["signIn"];
let signUp: (typeof import("./cognito"))["signUp"];

beforeEach(async () => {
    mockSend.mockReset();
    // Reset the module registry so _client is re-created
    vi.resetModules();

    // Re-register the mocks after resetModules
    vi.doMock("$env/dynamic/private", () => ({
        env: {},
    }));
    vi.doMock("./config.js", () => ({
        getAuthConfig: () => ({
            userPoolId: "us-east-1_TestPool",
            clientId: "test-client-id",
            clientSecret: "test-secret-key",
            region: "us-east-1",
            endpoint: undefined,
            sessionCookieName: "tcf_session",
            cookieDomain: undefined,
            cookieSecure: true,
        }),
    }));
    vi.doMock("@aws-sdk/client-cognito-identity-provider", () => ({
        CognitoIdentityProviderClient: class {
            send = mockSend;
        },
        InitiateAuthCommand: class {
            input: unknown;
            constructor(input: unknown) {
                this.input = input;
            }
        },
        SignUpCommand: class {
            input: unknown;
            constructor(input: unknown) {
                this.input = input;
            }
        },
        ConfirmSignUpCommand: class {
            constructor() {}
        },
        ResendConfirmationCodeCommand: class {
            constructor() {}
        },
        ForgotPasswordCommand: class {
            constructor() {}
        },
        ConfirmForgotPasswordCommand: class {
            constructor() {}
        },
        GlobalSignOutCommand: class {
            constructor() {}
        },
    }));

    const mod = await import("./cognito.js");
    signIn = mod.signIn;
    signUp = mod.signUp;
});

describe("cognito error mapping (via signIn)", () => {
    it("maps NotAuthorizedException to INVALID_CREDENTIALS", async () => {
        const err = new Error("Not authorized");
        err.name = "NotAuthorizedException";
        mockSend.mockRejectedValue(err);

        const result = await signIn("user@test.com", "wrong-pass");
        expect(result.ok).toBe(false);
        if (!result.ok) {
            expect(result.code).toBe("INVALID_CREDENTIALS");
            expect(result.message).toBe("Incorrect username or password.");
        }
    });

    it("maps UserNotConfirmedException to USER_NOT_CONFIRMED", async () => {
        const err = new Error("User not confirmed");
        err.name = "UserNotConfirmedException";
        mockSend.mockRejectedValue(err);

        const result = await signIn("user@test.com", "pass");
        expect(result.ok).toBe(false);
        if (!result.ok) {
            expect(result.code).toBe("USER_NOT_CONFIRMED");
            expect(result.message).toContain("not confirmed");
        }
    });

    it("maps LimitExceededException to LIMIT_EXCEEDED", async () => {
        const err = new Error("Limit exceeded");
        err.name = "LimitExceededException";
        mockSend.mockRejectedValue(err);

        const result = await signIn("user@test.com", "pass");
        expect(result.ok).toBe(false);
        if (!result.ok) {
            expect(result.code).toBe("LIMIT_EXCEEDED");
            expect(result.message).toContain("Too many attempts");
        }
    });

    it("maps TooManyRequestsException to LIMIT_EXCEEDED", async () => {
        const err = new Error("Too many requests");
        err.name = "TooManyRequestsException";
        mockSend.mockRejectedValue(err);

        const result = await signIn("user@test.com", "pass");
        expect(result.ok).toBe(false);
        if (!result.ok) {
            expect(result.code).toBe("LIMIT_EXCEEDED");
        }
    });

    it("maps UserNotFoundException to USER_NOT_FOUND", async () => {
        const err = new Error("User not found");
        err.name = "UserNotFoundException";
        mockSend.mockRejectedValue(err);

        const result = await signIn("nonexist@test.com", "pass");
        expect(result.ok).toBe(false);
        if (!result.ok) {
            expect(result.code).toBe("USER_NOT_FOUND");
            expect(result.message).toContain("No account found");
        }
    });

    it("maps CodeMismatchException to CODE_MISMATCH", async () => {
        const err = new Error("Code mismatch");
        err.name = "CodeMismatchException";
        mockSend.mockRejectedValue(err);

        const result = await signIn("user@test.com", "pass");
        expect(result.ok).toBe(false);
        if (!result.ok) {
            expect(result.code).toBe("CODE_MISMATCH");
            expect(result.message).toContain("Invalid verification code");
        }
    });

    it("maps ExpiredCodeException to EXPIRED_CODE", async () => {
        const err = new Error("Code expired");
        err.name = "ExpiredCodeException";
        mockSend.mockRejectedValue(err);

        const result = await signIn("user@test.com", "pass");
        expect(result.ok).toBe(false);
        if (!result.ok) {
            expect(result.code).toBe("EXPIRED_CODE");
            expect(result.message).toContain("expired");
        }
    });

    it("maps unknown errors to UNKNOWN code", async () => {
        const err = new Error("Something else");
        err.name = "SomeRandomException";
        mockSend.mockRejectedValue(err);

        const result = await signIn("user@test.com", "pass");
        expect(result.ok).toBe(false);
        if (!result.ok) {
            expect(result.code).toBe("UNKNOWN");
            expect(result.message).toBe("An unexpected error occurred.");
        }
    });

    it("maps non-object errors to UNKNOWN", async () => {
        mockSend.mockRejectedValue("string error");

        const result = await signIn("user@test.com", "pass");
        expect(result.ok).toBe(false);
        if (!result.ok) {
            expect(result.code).toBe("UNKNOWN");
        }
    });
});

describe("cognito error mapping (via signUp)", () => {
    it("maps UsernameExistsException to USER_EXISTS", async () => {
        const err = new Error("Username exists");
        err.name = "UsernameExistsException";
        mockSend.mockRejectedValue(err);

        const result = await signUp("user@test.com", "Pass123!");
        expect(result.ok).toBe(false);
        if (!result.ok) {
            expect(result.code).toBe("USER_EXISTS");
            expect(result.message).toContain("already exists");
        }
    });

    it("maps InvalidPasswordException to INVALID_PASSWORD", async () => {
        const err = new Error("Invalid password");
        err.name = "InvalidPasswordException";
        mockSend.mockRejectedValue(err);

        const result = await signUp("user@test.com", "weak");
        expect(result.ok).toBe(false);
        if (!result.ok) {
            expect(result.code).toBe("INVALID_PASSWORD");
            expect(result.message).toContain("does not meet requirements");
        }
    });
});

describe("SECRET_HASH computation", () => {
    it("includes SECRET_HASH in auth parameters when clientSecret is configured", async () => {
        mockSend.mockResolvedValue({
            AuthenticationResult: {
                IdToken: "id-token",
                AccessToken: "access-token",
                RefreshToken: "refresh-token",
                ExpiresIn: 3600,
            },
        });

        const result = await signIn("testuser@example.com", "password123");
        expect(result.ok).toBe(true);
        expect(mockSend).toHaveBeenCalledTimes(1);

        // The command passed to send should have SECRET_HASH in its input
        const command = mockSend.mock.calls[0][0];
        expect(command.input.AuthParameters.SECRET_HASH).toBeDefined();
    });

    it("SECRET_HASH is base64 HMAC-SHA256 of (username + clientId) keyed by clientSecret", async () => {
        const expectedHash = createHmac("sha256", "test-secret-key")
            .update("testuser@example.com" + "test-client-id")
            .digest("base64");

        mockSend.mockResolvedValue({
            AuthenticationResult: {
                IdToken: "id",
                AccessToken: "acc",
                RefreshToken: "ref",
                ExpiresIn: 3600,
            },
        });

        await signIn("testuser@example.com", "pass");

        const command = mockSend.mock.calls[0][0];
        expect(command.input.AuthParameters.SECRET_HASH).toBe(expectedHash);
    });
});

describe("successful signIn", () => {
    it("returns tokens on successful auth", async () => {
        mockSend.mockResolvedValue({
            AuthenticationResult: {
                IdToken: "my-id-token",
                AccessToken: "my-access-token",
                RefreshToken: "my-refresh-token",
                ExpiresIn: 7200,
            },
        });

        const result = await signIn("user@test.com", "goodpass");
        expect(result.ok).toBe(true);
        if (result.ok && "tokens" in result) {
            expect(result.tokens.idToken).toBe("my-id-token");
            expect(result.tokens.accessToken).toBe("my-access-token");
            expect(result.tokens.refreshToken).toBe("my-refresh-token");
            expect(result.tokens.expiresIn).toBe(7200);
        }
    });

    it("returns challenge when MFA/new-password required", async () => {
        mockSend.mockResolvedValue({
            ChallengeName: "NEW_PASSWORD_REQUIRED",
            Session: "sess-123",
            ChallengeParameters: { USERNAME: "user@test.com" },
        });

        const result = await signIn("user@test.com", "temppass");
        expect(result.ok).toBe(true);
        if (result.ok && "challenge" in result) {
            expect(result.challenge.challengeName).toBe(
                "NEW_PASSWORD_REQUIRED",
            );
            expect(result.challenge.session).toBe("sess-123");
            expect(result.challenge.challengeParameters).toEqual({
                USERNAME: "user@test.com",
            });
        }
    });
});
