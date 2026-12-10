# Proposal: centralize relocatable tool configuration

This is a proposal, not an implementation. Most tools in this repository discover a conventional root config automatically; they do not scan an arbitrary project `.config/` directory. Relocating a file therefore requires updating the invoking command or script with its config-path option.

## Candidates to consolidate

Configs with an explicit path option can be considered for `.config/`, with package scripts acting as the stable entry points:

- Oxfmt and Oxlint: `--config`
- ESLint: `--config`
- Vite and Vitest: `--config`
- Playwright: `--config`
- Drizzle Kit: `--config`
- Storybook: `--config-dir`
- TypeScript checks: `--project` / `--tsconfig`

Before moving any file, verify path resolution for imports, presets, and referenced files, then run the corresponding CI check. Keep root scripts as the developer-facing commands so users do not need to remember CLI flags.

## Keep at their required/conventional locations

- `pnpm-workspace.yaml` and `.npmrc`: pnpm project configuration
- `svelte.config.js`: SvelteKit convention used by `svelte-kit sync`
- `.github/`: GitHub Actions and repository metadata
- `flake.nix`: Nix flake entry point
- `package.json` and lockfile: package-manager entry points

## Recommendation

Do not move every config just for visual tidiness. First test a small migration (for example, Oxfmt/Oxlint and ESLint), measure the added script/import complexity, and keep conventional root configs where relocating them offers little benefit. This PR is draft for feedback on the scope and directory name before changing tool discovery.
