# Repository Guidelines

## Conversation Focus
This is a personal blog project. When answering questions in this directory, focus primarily on the blog articles and their subject matter rather than the implementation details of the Astro blog framework or theme. Explain topics in a learning-oriented, interactive way, helping build understanding through clear explanations, examples, and appropriate guidance.

## Project Structure & Module Organization
This repository is a static blog built with **Astro 5** (`astro.config.mjs`, `output: 'static'`). Site metadata and Monogatari volume definitions live in `src/data/site.ts`, while friend links and Bangumi data live in `src/data/link.yaml` and `src/data/bangumis.json`. Blog posts are stored as Markdown in `src/content/posts/` (schema defined in `src/content.config.ts`) and helper utilities live in `src/utils/posts.ts`. Layouts, styles, and pages live under `src/layouts/`, `src/styles/`, and `src/pages/` (including `/posts/[slug]/`, `/archives/`, `/categories/`, `/tags/`, `/bangumis/`, `/link/`, `/about/`, `/search.json`, and `/atom.xml`). Static images, fonts, and verification files are served directly from `public/` (`public/img/`, `public/static/`). GitHub Actions for Pages deploy, mirroring, and IndexNow are in `.github/workflows/`.

## Build, Test, and Development Commands
Use Node 20+ to match CI.

- `npm install`: install Astro and project dependencies.
- `npm run dev` (or `npm run server`): start the local Astro dev server with HMR.
- `npm run build`: build the static site into `dist/`; treat this as the required pre-PR verification step.
- `npm run preview`: serve the built `dist/` output locally for a full static check.

## Coding Style & Naming Conventions
Keep changes small and follow the surrounding style. Use TypeScript/Astro conventions in `src/` and 2-space indentation in YAML data files (`src/data/link.yaml`). New posts should stay in `src/content/posts/` as descriptive Markdown filenames, usually matching the article title, and include front matter like `title`, `date` (Asia/Shanghai `+08:00` wall-clock time), `tags`, `categories`, `keywords`, `cover`, `description`, and optional `abbrlink` / `fragment`. Do not commit generated output such as `dist/`, `.astro/`, or `node_modules/`.

## Testing Guidelines
There is no dedicated unit test suite in this repository. Validate changes by running `npm run build`, then inspect the affected pages with `npm run dev` or `npm run preview`. For content updates, verify front matter parses cleanly, post/tag URLs remain compatible, and images load from `public/`.

## Commit & Pull Request Guidelines
Recent history uses short, direct commit subjects: concise Chinese summaries for content/theme updates and `Bump ...` messages for dependency upgrades. Keep commits focused on one concern. PRs should include a brief description, note any config or workflow changes, link the relevant issue if one exists, and attach screenshots for theme, layout, or page-level visual changes. Confirm `npm run build` passes before requesting review.

## Security & Configuration Tips
Do not hardcode secrets in config or source files. Inject `GITALK_TOKEN` via environment variables at build time, and review any workflow edits carefully since pushes to `main` / `hitagi` trigger GitHub Pages deployment.
