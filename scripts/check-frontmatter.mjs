import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT_DIR = process.cwd();
const CONTENT_DIR = path.join(ROOT_DIR, 'content');

function walkMarkdownFiles(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkMarkdownFiles(fullPath, files);
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      files.push(fullPath);
    }
  }
  return files;
}

export function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) {
    return null;
  }

  const raw = match[1];
  const data = {};
  for (const line of raw.split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (!kv) {
      continue;
    }
    const key = kv[1];
    let value = kv[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith('\'') && value.endsWith('\''))
    ) {
      value = value.slice(1, -1);
    }
    data[key] = value;
  }
  return data;
}

export function normalizeDate(value) {
  const match = value.match(/^(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2}:\d{2}(?:\.\d+)?)\s*([+-]\d{2})(\d{2})$/);
  if (match) {
    return `${match[1]}T${match[2]}${match[3]}:${match[4]}`;
  }
  return value.replace(' ', 'T');
}

export function extractImageRefs(content) {
  const refs = [];
  const mdImageRegex = /!\[[^\]]*]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  const htmlImageRegex = /<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi;

  for (const match of content.matchAll(mdImageRegex)) {
    refs.push(match[1]);
  }
  for (const match of content.matchAll(htmlImageRegex)) {
    refs.push(match[1]);
  }
  return refs;
}

function isLocalRelativeRef(ref) {
  if (!ref) return false;
  if (/^(https?:|data:|mailto:|tel:|#)/i.test(ref)) return false;
  return !ref.startsWith('/');
}

export function validateMarkdownFile(filePath, content, options = {}) {
  const existsSync = options.existsSync || fs.existsSync;
  const errors = [];
  const frontmatter = parseFrontmatter(content);

  if (!frontmatter) {
    errors.push('Missing YAML front matter block (--- ... ---)');
    return errors;
  }

  const normalizedPath = filePath.replaceAll('\\', '/');
  const isPost = normalizedPath.includes('/content/posts/');
  const allowedTypes = new Set(['note', 'fragment']);
  const allowedTopics = new Set(['漫遊', '思緒', '書頁', '減法']);

  if (isPost && frontmatter.type && !allowedTypes.has(frontmatter.type)) {
    errors.push(`Front matter field "type" must be "note" or "fragment", got: ${frontmatter.type}`);
  }

  if (isPost && frontmatter.topic && !allowedTopics.has(frontmatter.topic)) {
    errors.push(`Front matter field "topic" must be one of 漫遊/思緒/書頁/減法, got: ${frontmatter.topic}`);
  }

  const isFragment = isPost && frontmatter.type === 'fragment';
  if (!isFragment && (!frontmatter.title || frontmatter.title.trim() === '')) {
    errors.push('Front matter field "title" is required and cannot be empty');
  }

  for (const dateField of ['date', 'lastmod']) {
    if (frontmatter[dateField]) {
      const normalized = normalizeDate(frontmatter[dateField]);
      const parsed = Date.parse(normalized);
      if (Number.isNaN(parsed)) {
        errors.push(`Front matter field "${dateField}" has an invalid date: ${frontmatter[dateField]}`);
      }
    }
  }

  const dir = path.dirname(filePath);
  for (const ref of extractImageRefs(content)) {
    if (!isLocalRelativeRef(ref)) continue;
    const cleanRef = ref.split('#')[0].split('?')[0];
    const resolved = path.resolve(dir, cleanRef);
    if (!existsSync(resolved)) {
      errors.push(`Missing local image asset: ${ref}`);
    }
  }

  return errors;
}

export function checkAllContent(contentDir = CONTENT_DIR) {
  const files = walkMarkdownFiles(contentDir);
  const failures = [];

  for (const filePath of files) {
    const content = fs.readFileSync(filePath, 'utf8');
    const errors = validateMarkdownFile(filePath, content);
    if (errors.length > 0) {
      failures.push({
        file: path.relative(ROOT_DIR, filePath),
        errors,
      });
    }
  }

  return { fileCount: files.length, failures };
}

function main() {
  const { fileCount, failures } = checkAllContent();
  if (failures.length > 0) {
    console.error(`Front matter / asset check failed (${failures.length} file(s)):`);
    for (const failure of failures) {
      console.error(`- ${failure.file}`);
      for (const err of failure.errors) {
        console.error(`  - ${err}`);
      }
    }
    process.exit(1);
  }
  console.log(`Front matter and image checks passed (${fileCount} Markdown file(s)).`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
