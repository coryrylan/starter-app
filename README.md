# starter-app

A desktop app starter built with Tauri 2, Rust, Vite, TypeScript, and NVIDIA Elements.

- [`projects/app`](projects/app) contains the desktop app, including the standalone Vite frontend and the Tauri backend.
- [`projects/docs`](projects/docs) contains the Vite documentation site and starter guide.

## Get started

Install [mise](https://mise.jdx.dev/getting-started.html) and the [Tauri system dependencies](https://v2.tauri.app/start/prerequisites/#system-dependencies) for your operating system. Run these commands from the repository root.

```sh
mise trust
mise run install
mise exec -- pnpm --filter starter-app tauri dev
```

Run `mise run setup` for a clean setup and the full CI checks. It starts with `mise run clean`, which removes ignored files, including local dependency and build directories.

Select **Check runtime** to see the operating system reported by Rust. For browser-only development, run `mise exec -- pnpm --filter starter-app dev` and open `http://127.0.0.1:1420`. The same button reports **Browser preview**.

On macOS, run `mise exec -- pnpm --filter starter-app install:local` to build and install the app in `/Applications`. Set `STARTER_APP_DESTINATION` to use another directory. The task replaces an existing bundle only if its identifier matches the app’s configured identifier.

Packaged macOS builds require macOS Ventura 13.3 or later. Lit uses the constructable stylesheets introduced in WebKit 16.4 to style components under the production Content Security Policy. See the [WebKit 16.4 release notes](https://webkit.org/blog/13966/webkit-features-in-safari-16-4/#css-typed-om).

## Docs and checks

Run `mise exec -- pnpm --filter @starter-app/docs dev` and open `http://127.0.0.1:1421` for the user guide. It covers downloading an installer, installing the app, and checking the desktop runtime. Use `mise exec -- pnpm --filter @starter-app/docs build` to generate the static site in `projects/docs/dist`.

Run `mise exec -- pnpm run ci` for formatting, lint, tests, and builds. Publishing a GitHub release triggers CI to build from the release tag and upload `installer-` artifacts to the workflow run. Pull request runs upload `test-pr-` artifacts. The macOS artifact is an Apple Silicon development build without Developer ID signing or notarization.

## Template setup checklist

- In [the download guide](projects/docs/src/index.html), update the **GitHub**, installer workflow, **Developer setup**, and **MIT License** links to point to your repository before publishing the docs.
- Match the guide’s artifact names to your [CI workflow](.github/workflows/ci.yml).
