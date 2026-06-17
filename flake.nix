{
  description = "sv-tcf3 — theCourseForum rewrite (SvelteKit + Drizzle + Postgres)";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";
    flake-utils.url = "github:numtide/flake-utils";
    treefmt-nix.url = "github:numtide/treefmt-nix";
    treefmt-nix.inputs.nixpkgs.follows = "nixpkgs";
  };

  outputs =
    {
      nixpkgs,
      flake-utils,
      treefmt-nix,
      ...
    }:
    flake-utils.lib.eachDefaultSystem (
      system:
      let
        pkgs = import nixpkgs { inherit system; };

        nodejs = pkgs.nodejs_22;
        # pnpm pinned to the node's corepack-compatible major; nixpkgs `pnpm` tracks 10/11.
        pnpm = pkgs.pnpm;

        # Postgres client + server tools (psql, pg_dump, pg_restore, pg_ctl) for local DB work
        # and for loading ./latest.dump during the migration bootstrap.
        postgresql = pkgs.postgresql_17;

        # treefmt-nix evaluation
        treefmtEval = treefmt-nix.lib.evalModule pkgs ./treefmt.nix;
      in
      {
        # `nix fmt` — runs treefmt (prettier + nixfmt) over the whole repo.
        formatter = treefmtEval.config.build.wrapper;

        # Expose the full treefmt check as a flake check (useful for CI).
        checks.formatting = treefmtEval.config.build.check (
          builtins.path {
            path = ./.;
            name = "sv-tcf3-src";
          }
        );

        devShells.default = pkgs.mkShell {
          packages = [
            nodejs
            pnpm
            postgresql
            pkgs.docker-compose
            pkgs.jq
            # Formatting tools available directly in the devShell
            treefmtEval.config.build.wrapper
            pkgs.nixfmt-rfc-style
          ];

          # Keep node/pnpm fully self-contained inside the project; never touch any
          # system-global node/npm (the host may have a stray one — we ignore it).
          shellHook = ''
            export PNPM_HOME="$PWD/.pnpm-home"
            export PATH="$PNPM_HOME:$PATH"
            export COREPACK_ENABLE_STRICT=0
            # Default local dev database URL (overridden by .env / docker-compose).
            export DATABASE_URL="''${DATABASE_URL:-postgres://tcf:tcf@localhost:5432/tcf}"
            export NODE_ENV="''${NODE_ENV:-development}"
            echo "sv-tcf3 dev shell  •  node $(node --version)  •  pnpm $(pnpm --version)  •  $(pg_restore --version)"
          '';
        };

        # `nix build .#dockerImage` — built in a later phase once the app + node adapter exist.
        # Will use pkgs.dockerTools.buildLayeredImage over a pnpm-built SvelteKit node server.
        # Placeholder kept here so the output contract is visible from day one.
      }
    );
}
