# AGENTS.md

This is a Hugo + Hyas Doks static blog deployed to Cloudflare Workers Static Assets (`https://blog.cjlaidevlife.com/`) via `wrangler.jsonc` and `.github/workflows/deploy-github.yml`.

## Automated Checks (Run Before Declaring Done)

Deterministic checks live in `package.json` and `.github/workflows/deploy-github.yml`. Prefer fixing errors at the check/code layer instead of adding more prose rules here.

```bash
npm test                # Node unit tests for verification scripts
npm run lint            # ESLint (JS), Stylelint (SCSS), markdownlint (content/*.md)
npm run check:frontmatter # Required front matter fields, valid dates, existing local images
npm run build           # Hugo production build (hugo --minify --gc)
npm run verify:build    # Verify public/index.html, <title>, and local href/src targets
```

Run `npm run check` to execute the full pipeline (tests, lint, front matter, build, build verification).

## Judgment Rules

- Keep blog prose and UI text consistent with the repository's existing Traditional Chinese style.
- Store post images inside each post's page bundle (e.g. `content/blog/note/<slug>/images/`) and reference them with relative paths (`./images/...`).
- Do not commit generated output (`public/`, `resources/`).
- Leave legacy `*.bak` workflows untouched unless explicitly asked to clean them up.
- When finishing a task, report the exact commands run and their results—never treat "it builds" alone as proof that links or content work.
