# Code Formatting

## Standard

- **4-space indent** (no tabs)
- **Double quotes** for strings
- Enforced by prettier (web files) and nixfmt-rfc-style (Nix files)

## How to format

### Whole repo (preferred)

```sh
nix fmt
```

This invokes treefmt which runs prettier (for JS/TS/Svelte/CSS/JSON/MD/HTML/YAML) and nixfmt (for \*.nix). It picks up `.prettierrc` including the svelte and tailwind plugins from `node_modules`.

### Web files only (inside devshell)

```sh
pnpm run format
```

Equivalent to `prettier --write .` using the project-local prettier with plugins.

### Check without writing

```sh
pnpm run lint        # prettier --check + eslint
nix flake check      # treefmt idempotency check (CI-ready)
```

## treefmt setup

The formatting pipeline is defined in `treefmt.nix` and wired into `flake.nix` via the `treefmt-nix` flake input. The generated treefmt wrapper is exposed as:

- `nix fmt` (the flake `formatter` output)
- Available directly in the devshell as `treefmt`

### Covered file types

| Formatter                              | File patterns                                                                      |
| -------------------------------------- | ---------------------------------------------------------------------------------- |
| prettier (project-local, with plugins) | `*.js`, `*.ts`, `*.svelte`, `*.css`, `*.json`, `*.md`, `*.html`, `*.yaml`, `*.yml` |
| nixfmt (RFC-style)                     | `*.nix`                                                                            |

### Excluded paths

- `node_modules/`, `.svelte-kit/`, `build/`, `storybook-static/`, `.pnpm-home/`
- `pnpm-lock.yaml`, `flake.lock`, `drizzle/meta/*`

## jj fix

`jj fix` is wired to run prettier and nixfmt on changed files. It operates on stdin/stdout (as jj requires) and assumes you are inside the Nix devshell.

Configuration lives in the repo-local jj config (migrated to `~/.config/jj/repos/<hash>/config.toml` by jj 0.42+). The tools:

```toml
[fix.tools.prettier]
command = ["node_modules/.bin/prettier", "--stdin-filepath", "$path"]
patterns = [
    "glob:**/*.ts",
    "glob:**/*.js",
    "glob:**/*.svelte",
    "glob:**/*.css",
    "glob:**/*.json",
    "glob:**/*.md",
    "glob:**/*.html",
    "glob:**/*.yaml",
    "glob:**/*.yml",
]

[fix.tools.nixfmt]
command = ["nixfmt", "-"]
patterns = ["glob:**/*.nix"]
```

### Usage

```sh
nix develop          # enter devshell (required for node_modules + nixfmt)
jj fix               # format all changed files in the working copy
jj fix -s @-        # also fix the parent commit
```

### Prerequisite

`jj fix` requires `node_modules/.bin/prettier` and `nixfmt` to be on PATH. Both are available inside `nix develop`. If you run `jj fix` outside the devshell, prettier will fail to resolve.
