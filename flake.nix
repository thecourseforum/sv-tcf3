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
        pnpm = pkgs.pnpm_11;

        # Postgres client + server tools (psql, pg_dump, pg_restore, pg_ctl) for local DB work
        # and for loading ./latest.dump during the migration bootstrap.
        postgresql = pkgs.postgresql_17;

        # treefmt-nix evaluation
        treefmtEval = treefmt-nix.lib.evalModule pkgs ./treefmt.nix;

        # ─── App build derivation (pnpm + vite → adapter-node output) ───────
        pnpmDeps = pkgs.fetchPnpmDeps {
          pname = "sv-tcf3";
          version = "0.0.1";
          src = ./.;
          hash = "sha256-qAG9mmxyVe7yWaS/UYzg3pl7LSBmB3Gj/k6qFxiMvNs=";
          fetcherVersion = 4;
        };

        appBuild = pkgs.stdenv.mkDerivation {
          pname = "sv-tcf3";
          version = "0.0.1";

          src = pkgs.lib.cleanSourceWith {
            src = ./.;
            filter =
              path: type:
              let
                baseName = builtins.baseNameOf path;
              in
              !(builtins.elem baseName [
                "node_modules"
                ".svelte-kit"
                "build"
                "storybook-static"
                ".pnpm-home"
                ".jj"
                ".git"
                "result"
              ]);
          };

          nativeBuildInputs = [
            nodejs
            pnpm
            pkgs.pnpmConfigHook
          ];

          inherit pnpmDeps;

          # pnpmConfigHook installs deps from the offline store.
          # Then we run the SvelteKit vite build.
          # DATABASE_URL is needed at build time because SvelteKit's postbuild
          # analysis imports server modules that reference it. The value is not
          # used — it's overridden at runtime via environment.
          buildPhase = ''
            runHook preBuild
            export DATABASE_URL="postgres://build:build@localhost:5432/build"
            pnpm build
            runHook postBuild
          '';

          installPhase = ''
            runHook preInstall

            mkdir -p $out/app

            # Copy adapter-node output
            cp -r build $out/app/build
            cp package.json $out/app/package.json

            # Production node_modules: prune to production deps only
            pnpm prune --prod
            cp -r node_modules $out/app/node_modules

            runHook postInstall
          '';
        };

        # ─── Docker image (Nix-built via dockerTools) ───────────────────────
        dockerImage = pkgs.dockerTools.buildLayeredImage {
          name = "sv-tcf3";
          tag = "latest";

          contents = [
            pkgs.dockerTools.caCertificates
            nodejs
          ];

          config = {
            WorkingDir = "/app";
            Env = [
              "NODE_ENV=production"
              "PORT=3000"
              "HOST=0.0.0.0"
            ];
            ExposedPorts = {
              "3000/tcp" = { };
            };
            Entrypoint = [
              "${nodejs}/bin/node"
              "/app/build/index.js"
            ];
            Labels = {
              "org.opencontainers.image.title" = "sv-tcf3";
              "org.opencontainers.image.description" = "theCourseForum SvelteKit application";
              "org.opencontainers.image.source" = "https://github.com/thecourseforum/sv-tcf3";
            };
          };

          extraCommands = ''
            mkdir -p app
            cp -r ${appBuild}/app/* app/
          '';
        };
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
            # Playwright browsers (Nix-built, pinned to playwright-driver version)
            pkgs.playwright-driver.browsers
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

            # Playwright: use Nix-provided browsers instead of downloading
            export PLAYWRIGHT_BROWSERS_PATH="${pkgs.playwright-driver.browsers}"
            export PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1

            echo "sv-tcf3 dev shell  •  node $(node --version)  •  pnpm $(pnpm --version)  •  $(pg_restore --version)"
            echo "  Playwright browsers: $PLAYWRIGHT_BROWSERS_PATH"
          '';
        };

        # `nix build .#dockerImage` — reproducible production Docker image.
        packages.dockerImage = dockerImage;
        packages.default = dockerImage;
      }
    );
}
