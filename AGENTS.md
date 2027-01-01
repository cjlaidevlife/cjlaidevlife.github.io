# AGENTS.md

This is a minimal pure-Hugo (v0.127.0 extended, zero theme/runtime dependencies) slow-media blog deployed to Cloudflare Workers Static Assets (`https://blog.cjlaidevlife.com/`) via `wrangler.jsonc` and `.github/workflows/deploy-github.yml`. Product/anti-goal specs live in `BLOG_STRATEGY.md`; publishing workflow lives in `PUBLISH_GUIDE.md`.

## Automated Checks (Run Before Declaring Done)

Deterministic checks live in `package.json` and `.github/workflows/deploy-github.yml`. Prefer fixing errors at the check/code layer instead of adding more prose rules here.

```bash
npm test                  # Node unit tests (front matter, links, RSS XML)
npm run lint              # ESLint (JS), Stylelint (assets/css/*.css), markdownlint (content/**/*.md)
npm run check:frontmatter # Note/fragment schema, 4 allowed topics, valid dates, local image existence
npm run build             # Hugo production build (hugo --minify --gc)
npm run verify:build      # Verify public/index.html, <title>, local href/src targets, and public/index.xml
```

Run `npm run check` to execute the full pipeline. For post images, run `npm run process:images -- <dir>` (strips EXIF/GPS/IPTC/XMP and converts to WebP, max width 1600px, via Python Pillow).

## Project Invariants & Known Gotchas

- **Branch protection**: `main` requires PRs, passing `verify` check, and no force pushes.
- **Cloudflare Workers Static Assets**:
  - Keep `wranglerVersion: '4'` in `.github/workflows/deploy-github.yml` (`wrangler-action@v3` defaults to `3.90.0`, which rejects `wrangler.jsonc`).
  - Keep `workers_dev: false`, `preview_urls: false`, and explicit `custom_domain: true` route for `blog.cjlaidevlife.com` in `wrangler.jsonc`.
  - GitHub Pages cannot be deleted via API on `*.github.io` user-site repos (HTTP 422); clear `cname` via `PUT /pages -f cname=""`.
- **Hugo `0.127.0` layout & config rules**:
  - Do not set `defaultContentLanguage` in single-language `config/_default/hugo.toml` (fails config decode without a `languages` table).
  - Keep the single-post template at `layouts/_default/single.html` (because `type: "note" | "fragment"` overrides `<section>/single.html` lookup).
  - Do not reintroduce `[permalinks] posts = "/posts/:slug/"` (titleless `fragment` entries collapse to `/posts/`); `:contentbasename` is also unsupported in Hugo `0.127.0`. Omit `[permalinks]` to use native filename/bundle URLs.
  - Go `html/template` supports `else if`, not `else with`.
  - In `layouts/index.rss.xml`, wrap CDATA with `printf "<![CDATA[%s]]>" (.Content | replaceRE "]]>" "]]]]><![CDATA[>") | safeHTML` so `html/template` never escapes `<![CDATA[` while leaving `]]>` raw. Keep the `/rss.xsl` stylesheet reference.
- **Content & verification rules**:
  - Store post images inside each post's page bundle (`content/posts/YYYY-MM-DD-<slug>/images/`) and reference them with relative paths (`./images/...`).
  - Keep prose and UI text in Traditional Chinese matching `BLOG_STRATEGY.md` Anti-Goals (no search box, comments, analytics, trackers, or unnecessary dependencies).
  - Do not commit generated output (`public/`, `resources/`). Leave legacy `*.bak` workflows untouched unless asked.
  - Report exact commands run and results. Never treat `HTTP 200` on `/index.xml` as proof the RSS feed works—verify strict XML well-formedness (e.g., `xml.etree.ElementTree`) and inspect rendered URLs in `/llms.txt` and `/archive/` after deploying.
