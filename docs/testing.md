# Testing

## Overview

The test suite uses **Vitest 4** with two test projects:

| Project      | Environment        | File pattern                                    | Purpose                |
| ------------ | ------------------ | ----------------------------------------------- | ---------------------- |
| `unit`       | Node.js            | `src/lib/utils/**/*.{test,spec}.ts`             | Pure logic / utilities |
|              |                    | `src/lib/server/**/*.{test,spec}.ts`            | Server-side logic      |
|              |                    | `src/params/**/*.{test,spec}.ts`                | Route param matchers   |
| `components` | Browser (Chromium) | `src/lib/components/**/*.svelte.{test,spec}.ts` | Svelte component tests |

## Running tests

```bash
pnpm test              # run all projects
pnpm test:unit         # run only unit tests (fast, no browser)
pnpm test:components   # run only component tests (Nix chromium)
pnpm test:watch        # interactive watch mode
```

## Nix-Chromium setup

Component tests run in a **real Chromium browser provided by Nix** — no browser download
happens at runtime. This is configured via two environment variables set in `flake.nix`:

```
PLAYWRIGHT_BROWSERS_PATH=/nix/store/...-playwright-browsers
PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1
```

### Version pin

The npm `playwright` and `@playwright/test` packages **must exactly match** the nixpkgs
`playwright-driver` version. Currently both are pinned to **1.60.0**.

To check the Nix version:

```bash
nix eval nixpkgs#playwright-driver.version
```

To bump: update `playwright` and `@playwright/test` in `package.json` to match the new
nixpkgs version, then `pnpm install`. If the revision numbers don't match, the browser
won't launch.

## File naming convention

- `*.svelte.test.ts` (or `.spec.ts`) — component tests, picked up by the `components`
  project (runs in browser via Playwright).
- `*.test.ts` (or `.spec.ts`) anywhere else — unit tests, picked up by the `unit`
  project (runs in Node).

## Component test pattern

Uses `vitest-browser-svelte` for rendering + `vitest/browser` locators for assertions.

```ts
import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import MyComponent from "./MyComponent.svelte";

describe("MyComponent", () => {
    it("renders correctly", async () => {
        const screen = await render(MyComponent, {
            someProp: "value",
        });

        // Locator-based assertion (preferred)
        await expect
            .element(page.getByText("expected text"))
            .toBeInTheDocument();

        // DOM-based assertion (for class checks, etc.)
        const el = screen.container.querySelector(".my-class");
        expect(el).not.toBeNull();
    });
});
```

### Components with `children` (Snippet)

Svelte 5 components that accept a `children` snippet cannot receive children directly
via `render()`. Create a thin test wrapper:

```svelte
<!-- MyComponentTestWrapper.svelte -->
<script lang="ts">
    import MyComponent from "./MyComponent.svelte";
    let { text = "", variant = "default" }: { text: string; variant?: string } =
        $props();
</script>

<MyComponent {variant}>
    {text}
</MyComponent>
```

Then test the wrapper:

```ts
import MyComponentTestWrapper from "./MyComponentTestWrapper.svelte";

const screen = await render(MyComponentTestWrapper, {
    text: "Hello",
    variant: "primary",
});
```

## Unit test pattern

Standard Vitest in Node — no browser, no Svelte compilation.

```ts
import { describe, it, expect } from "vitest";
import { myFunction } from "./my-module";

describe("myFunction", () => {
    it("does the thing", () => {
        expect(myFunction(input)).toBe(expectedOutput);
    });
});
```

## Caveats

- **`$app/*` imports**: Component tests currently resolve `$lib` via the alias in
  `vitest.config.ts`. However, `$app/stores`, `$app/navigation`, etc. are SvelteKit
  runtime modules that don't exist in the vitest browser context. Avoid testing
  components that import from `$app/*` directly, or mock those modules in the vitest
  config if needed.
- **CSS/Tailwind**: Tailwind classes are available in component tests (the Tailwind Vite
  plugin runs), but computed styles won't match production (no full CSS in the test
  browser). Test class names, not computed styles.
- **Headless**: All browser tests run headless. To debug visually, temporarily set
  `headless: false` in `vitest.config.ts`.

## Future phases (TODO)

- **Integration tests**: Tests against the real database (ephemeral Postgres via
  docker-compose or testcontainers). Will be a third vitest project.
- **Playwright e2e tests**: Full end-to-end tests using `@playwright/test` directly
  against the running app (compose stack). Separate config, not part of vitest.
- **CI integration**: Configure the test scripts in CI with the Nix devShell so
  `PLAYWRIGHT_BROWSERS_PATH` is available.
