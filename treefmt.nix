# treefmt-nix configuration for sv-tcf3
# Formats web files with the project-local prettier (which loads plugins from node_modules)
# and *.nix files with nixfmt (RFC-style).
{ pkgs, ... }:
let
  # Wrapper that calls the project-local prettier so that prettier-plugin-svelte
  # and prettier-plugin-tailwindcss are available (they live in node_modules).
  prettier-with-plugins = pkgs.writeShellScriptBin "prettier" ''
    # treefmt invokes formatters from the repo root, so node_modules is at ./node_modules.
    exec ./node_modules/.bin/prettier "$@"
  '';
in
{
  projectRootFile = "flake.nix";

  programs.nixfmt.enable = true; # nixfmt-rfc-style

  settings.formatter.prettier = {
    command = "${prettier-with-plugins}/bin/prettier";
    options = [
      "--write"
    ];
    includes = [
      "*.js"
      "*.ts"
      "*.svelte"
      "*.css"
      "*.json"
      "*.md"
      "*.html"
      "*.yaml"
      "*.yml"
    ];
    excludes = [
      "node_modules/*"
      ".svelte-kit/*"
      "build/*"
      "storybook-static/*"
      "pnpm-lock.yaml"
      "flake.lock"
      "drizzle/meta/*"
      ".pnpm-home/*"
    ];
  };

  settings.formatter.nixfmt = {
    excludes = [
      "node_modules/*"
    ];
  };

  # Global excludes
  settings.global.excludes = [
    "node_modules/*"
    ".svelte-kit/*"
    "build/*"
    "storybook-static/*"
    ".pnpm-home/*"
  ];
}
