# Repository Guidelines

## Conversation Focus
This is a personal blog project. When answering questions in this directory, focus primarily on the blog articles and their subject matter rather than the implementation details of the blog framework or theme. Explain topics in a learning-oriented, interactive way, helping build understanding through clear explanations, examples, and appropriate guidance.

## Project Structure & Module Organization
This repository supports dual static blog themes switched at build time via root `blog.config.json` (`"theme": "monogatari"` default, or `"butterfly"`), both sharing a single content source in `source/` and outputting static HTML to `public/`:

- `source/`: Single source of truth for all content and assets — blog posts in `source/_posts/`, data in `source/_data/` (`link.yaml`, `bangumis.json`, `widget.yml`), static images/fonts in `source/img/` and `source/static/`, plus root verification files.
- `themes/monogatari-astro/`: Default **Astro 5** Monogatari manuscript theme workspace (`astro.config.mjs`, `src/content.config.ts`, `src/data/site.ts`, `src/pages/`, `src/components/`, `src/layouts/`, `src/styles/`, `src/utils/`).
- `_config.yml`, `_config.butterfly.yml`, `scaffolds/`, `scripts/`: Preserved **Hexo 8 + Butterfly** theme configuration and Gitalk token helper (`scripts/replace-config.js`).
- `blog.config.json` & `tools/theme-runner.mjs`: Build-time theme selector and unified command dispatcher (`BLOG_THEME` env var overrides `blog.config.json`).

## Build, Test, and Development Commands
Use Node 20+.

- `npm install`: install both root Hexo dependencies and the `themes/monogatari-astro` workspace in one command.
- `npm run dev` (or `npm run server`): start the local dev server for the active theme.
- `npm run build`: build the static site into `public/`; treat this as the required pre-PR verification step.
- `npm run preview`: serve the built `public/` output locally for a full static check.
- `npm run build:monogatari` / `npm run build:butterfly`: build a specific theme regardless of `blog.config.json`.

## Coding Style & Naming Conventions
Keep changes small and follow the surrounding style. Use TypeScript/Astro conventions in `themes/monogatari-astro/src/` and 2-space indentation in YAML data files (`source/_data/link.yaml`, `_config*.yml`). New posts should stay in `source/_posts/` as descriptive Markdown filenames, usually matching the article title, and include front matter like `title`, `date` (Asia/Shanghai `+08:00` wall-clock time), `tags`, `categories`, `keywords`, `cover`, `description`, and optional `abbrlink` / `fragment`. Do not commit generated output such as `public/`, `dist/`, `.astro/`, `.synced-public/`, `db.json`, or `node_modules/`.

## Testing Guidelines
There is no dedicated unit test suite in this repository. Validate changes by running `npm run build` (and `BLOG_THEME=butterfly npm run build` when touching shared content/config), then inspect affected pages with `npm run dev` or `npm run preview`. For content updates, verify front matter parses cleanly, post/tag URLs remain compatible, and images load from `source/img/`.

## Commit & Pull Request Guidelines
Recent history uses short, direct commit subjects: concise Chinese summaries for content/theme updates and `Bump ...` messages for dependency upgrades. Keep commits focused on one concern. PRs should include a brief description, note any config or workflow changes, link the relevant issue if one exists, and attach screenshots for theme, layout, or page-level visual changes. Confirm `npm run build` passes before requesting review.

## Security & Configuration Tips
Do not hardcode secrets in config or source files. Inject `GITALK_TOKEN` via environment variables at build time, and review any workflow edits carefully since pushes to `main` / `hitagi` trigger automated deployment/mirroring.
