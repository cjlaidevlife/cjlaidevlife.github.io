import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT_DIR = process.cwd();
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

function walkHtmlFiles(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkHtmlFiles(fullPath, files);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      files.push(fullPath);
    }
  }
  return files;
}

export function extractLocalRefs(html) {
  const refs = [];
  const attrRegex = /\b(?:href|src)=["']([^"']+)["']/gi;
  for (const match of html.matchAll(attrRegex)) {
    const raw = match[1].trim();
    if (!raw) continue;
    if (/^(https?:|mailto:|tel:|javascript:|data:|#)/i.test(raw)) continue;
    refs.push(raw);
  }
  return refs;
}

export function resolvePublicPath(publicDir, htmlFile, ref) {
  const cleanRef = ref.split('#')[0].split('?')[0];
  if (!cleanRef) return null;

  let decodedRef = cleanRef;
  try {
    decodedRef = decodeURIComponent(cleanRef);
  } catch {
    decodedRef = cleanRef;
  }

  const basePath = decodedRef.startsWith('/')
    ? path.join(publicDir, decodedRef.slice(1))
    : path.resolve(path.dirname(htmlFile), decodedRef);

  const candidates = [basePath];
  if (!path.extname(basePath)) {
    candidates.push(path.join(basePath, 'index.html'));
    candidates.push(`${basePath}.html`);
  }
  return candidates;
}

export function validateRssXml(xml) {
  const errors = [];
  if (xml.includes('&lt;![CDATA[')) {
    errors.push('Found escaped "&lt;![CDATA[" sequence (broken CDATA wrapper)');
  }
  const stripped = xml.replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, '');
  if (stripped.includes(']]>')) {
    errors.push('Found stray "]]>" sequence outside CDATA section');
  }
  if (!xml.includes('<rss') || !xml.includes('</rss>')) {
    errors.push('Missing <rss> root element');
  }
  return errors;
}

export function verifyBuild(publicDir = PUBLIC_DIR) {
  if (!fs.existsSync(publicDir)) {
    return {
      pageCount: 0,
      failures: [{ file: 'public/', errors: ['Build output directory "public/" does not exist. Run "npm run build" first.'] }],
    };
  }

  const indexPath = path.join(publicDir, 'index.html');
  const failures = [];
  if (!fs.existsSync(indexPath)) {
    failures.push({ file: 'public/index.html', errors: ['Missing built homepage public/index.html'] });
  }

  const rssPath = path.join(publicDir, 'index.xml');
  if (fs.existsSync(rssPath)) {
    const rssXml = fs.readFileSync(rssPath, 'utf8');
    const rssErrors = validateRssXml(rssXml);
    if (rssErrors.length > 0) {
      failures.push({ file: 'public/index.xml', errors: rssErrors });
    }
  }

  const htmlFiles = walkHtmlFiles(publicDir);
  for (const htmlFile of htmlFiles) {
    const html = fs.readFileSync(htmlFile, 'utf8');
    const relFile = path.relative(ROOT_DIR, htmlFile);
    const errors = [];

    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    if (!titleMatch || titleMatch[1].trim() === '') {
      errors.push('Missing or empty <title> tag');
    }

    const seen = new Set();
    for (const ref of extractLocalRefs(html)) {
      if (seen.has(ref)) continue;
      seen.add(ref);

      const candidates = resolvePublicPath(publicDir, htmlFile, ref);
      if (!candidates) continue;

      const exists = candidates.some((candidate) => {
        if (!fs.existsSync(candidate)) return false;
        return fs.statSync(candidate).isFile();
      });

      if (!exists) {
        errors.push(`Broken local reference: ${ref}`);
      }
    }

    if (errors.length > 0) {
      failures.push({ file: relFile, errors });
    }
  }

  return { pageCount: htmlFiles.length, failures };
}

function main() {
  const { pageCount, failures } = verifyBuild();
  if (failures.length > 0) {
    console.error(`Build verification failed (${failures.length} issue group(s)):`);
    for (const failure of failures) {
      console.error(`- ${failure.file}`);
      for (const err of failure.errors) {
        console.error(`  - ${err}`);
      }
    }
    process.exit(1);
  }
  console.log(`Build verification passed (${pageCount} HTML page(s) checked).`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
