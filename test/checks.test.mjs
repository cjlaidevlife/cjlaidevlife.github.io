import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';
import {
  extractImageRefs,
  parseFrontmatter,
  validateMarkdownFile,
} from '../scripts/check-frontmatter.mjs';
import { extractLocalRefs, resolvePublicPath, validateRssXml } from '../scripts/verify-build.mjs';

test('parseFrontmatter reads YAML key/value pairs and strips quotes', () => {
  const md = '---\ntitle: "Hello World"\ndate: 2026-12-30T10:00:00+08:00\ndraft: false\n---\n\nBody text';
  const result = parseFrontmatter(md);
  assert.equal(result.title, 'Hello World');
  assert.equal(result.date, '2026-12-30T10:00:00+08:00');
  assert.equal(result.draft, 'false');
});

test('parseFrontmatter returns null when front matter is missing', () => {
  assert.equal(parseFrontmatter('# Heading only'), null);
});

test('extractImageRefs finds both Markdown and HTML image sources', () => {
  const md = '![alt](./images/a.png)\n<img src="./images/b.jpg" alt="b">\n';
  assert.deepEqual(extractImageRefs(md), ['./images/a.png', './images/b.jpg']);
});

test('validateMarkdownFile reports missing title and missing local image', () => {
  const md = '---\ndate: 2026-12-30\n---\n\n![missing](./images/nope.png)\n';
  const errors = validateMarkdownFile('/repo/content/blog/post/index.md', md, {
    existsSync: () => false,
  });
  assert.equal(errors.length, 2);
  assert.match(errors[0], /title/);
  assert.match(errors[1], /nope\.png/);
});

test('validateMarkdownFile passes valid front matter and existing image', () => {
  const md = '---\ntitle: "Valid Post"\ndate: 2024-06-05T22:28:37+08:00\n---\n\n![ok](./images/ok.png)\n';
  const errors = validateMarkdownFile('/repo/content/blog/post/index.md', md, {
    existsSync: () => true,
  });
  assert.deepEqual(errors, []);
});

test('validateMarkdownFile handles spaced YAML colons and Hugo timestamps', () => {
  const md = '---\ntitle : "Spaced Title"\ndate: 2023-11-18 13:13:56.431 +0800\n---\n\nBody';
  const errors = validateMarkdownFile('/repo/content/_index.md', md);
  assert.deepEqual(errors, []);
});

test('extractLocalRefs skips external, mailto, tel, data, javascript, and hash links', () => {
  const html = `
    <a href="https://example.com">ext</a>
    <a href="mailto:a@b.com">mail</a>
    <a href="#section">hash</a>
    <a href="/blog/">blog</a>
    <img src="/images/logo.png">
  `;
  assert.deepEqual(extractLocalRefs(html), ['/blog/', '/images/logo.png']);
});

test('resolvePublicPath expands extensionless routes to index.html and .html', () => {
  const candidates = resolvePublicPath('/site/public', '/site/public/index.html', '/blog/post');
  assert.deepEqual(candidates, [
    path.join('/site/public', 'blog/post'),
    path.join('/site/public', 'blog/post/index.html'),
    `${path.join('/site/public', 'blog/post')}.html`,
  ]);
});

test('validateMarkdownFile allows fragment without title', () => {
  const md = '---\ndate: 2027-01-01T18:00:00+08:00\ntype: "fragment"\ntopic: "漫遊"\ndraft: false\n---\n\n雨後巷口的咖啡味。\n';
  const errors = validateMarkdownFile('/repo/content/posts/2027-01-01-rain.md', md);
  assert.deepEqual(errors, []);
});

test('validateMarkdownFile rejects invalid type and topic', () => {
  const md = '---\ntitle: "Bad"\ndate: 2027-01-01\ntype: "essay"\ntopic: "科技"\n---\n\nBody\n';
  const errors = validateMarkdownFile('/repo/content/posts/bad.md', md);
  assert.equal(errors.length, 2);
  assert.match(errors[0], /type/);
  assert.match(errors[1], /topic/);
});

test('validateRssXml catches escaped CDATA and stray ]]>', () => {
  const broken = '<rss><channel><item><content:encoded>&lt;![CDATA[<p>hi</p>]]></content:encoded></item></channel></rss>';
  const errors = validateRssXml(broken);
  assert.equal(errors.length, 2);
  assert.match(errors[0], /CDATA/);
  assert.match(errors[1], /\]\]>/);
});

test('validateRssXml passes valid RSS with CDATA content', () => {
  const valid = '<?xml version="1.0"?><rss><channel><item><content:encoded><![CDATA[<p>hi</p>]]></content:encoded></item></channel></rss>';
  assert.deepEqual(validateRssXml(valid), []);
});


