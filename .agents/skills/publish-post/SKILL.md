---
name: publish-post
description: >-
  Publish a new note or fragment to blog.cjlaidevlife.com safely with privacy checks,
  tone preservation, EXIF/GPS image stripping to WebP, Hugo validation, PR creation,
  and post-deploy verification. Use when the user asks to write, format, clean images for,
  or publish a new blog post, note, or fragment.
---

# Publish Post Workflow

1. **Read conventions**: Check `PUBLISH_GUIDE.md` and `BLOG_STRATEGY.md` (Anti-Goals, 4 topics: `漫遊` | `思緒` | `書頁` | `減法`).
2. **Privacy & tone check**:
   - Flag real names, internal company details, real-time travel locations, or identifiable home details before publishing.
   - Fix only typos and punctuation; preserve the user's original voice (do not rewrite into polished AI prose or motivational cliches).
3. **Create post file under `content/posts/`**:
   - Text-only: `content/posts/YYYY-MM-DD-<slug>.md`
   - With images: `content/posts/YYYY-MM-DD-<slug>/index.md` and `images/` (reference via `./images/<name>.webp` with optional Markdown title for `figcaption`).
   - Front matter: `type: "fragment"` (no `title` required) or `type: "note"` (`title` required), `date` with `+08:00`, `topic`, optional `summary`, `draft: false`.
4. **Strip EXIF/GPS & convert images**:
   - Run `npm run process:images -- content/posts/YYYY-MM-DD-<slug>/images` (outputs WebP max width 1600px, removes original).
5. **Verify & ship via PR**:
   - Run `npm run check` (or, if `node_modules`/`hugo` are absent locally, `npm test && npm run check:frontmatter` and rely on GitHub Actions `verify`).
   - Open a PR to `main`, wait for `verify` to pass, squash-merge, wait for Cloudflare Workers deploy.
   - Confirm `https://blog.cjlaidevlife.com/posts/YYYY-MM-DD-<slug>/` returns `200`, check `/llms.txt` contains the expected clean URL, and strictly parse `/index.xml` as XML.
