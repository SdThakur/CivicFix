// Lists English strings passed to t('...') that have no entry in src/locales/es.ts.
// Exits 1 when any are missing. Strings passed to t() as variables (labels kept in
// data arrays) aren't seen here; add those to the catalog by hand.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IGNORE = new Set(['CivicFix', 'citizen@civicfix.gov', 'jane@example.com', 'pwd: password123']);

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else if (/\.(tsx?|jsx?)$/.test(entry.name) && !entry.name.endsWith('.d.ts')) out.push(p);
  }
  return out;
}

const catalogSrc = fs.readFileSync(path.join(root, 'src/locales/es.ts'), 'utf8');
const catalogFile = ts.createSourceFile('es.ts', catalogSrc, ts.ScriptTarget.Latest, true);
const keys = new Set();
catalogFile.forEachChild(function visit(node) {
  if (ts.isPropertyAssignment(node) && (ts.isStringLiteral(node.name) || ts.isIdentifier(node.name))) keys.add(node.name.text);
  node.forEachChild(visit);
});

const missing = new Map();
for (const file of walk(path.join(root, 'src'))) {
  const src = fs.readFileSync(file, 'utf8');
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  sf.forEachChild(function visit(node) {
    if (ts.isCallExpression(node) && node.expression.getText(sf) === 't') {
      const arg = node.arguments[0];
      if (arg && (ts.isStringLiteral(arg) || ts.isNoSubstitutionTemplateLiteral(arg))) {
        const text = arg.text;
        const isKey = /^[a-z]+\.[A-Za-z_]+$/.test(text); // dictionary keys like 'nav.home'
        if (!isKey && !keys.has(text) && !IGNORE.has(text)) {
          const where = `${path.relative(root, file)}:${sf.getLineAndCharacterOfPosition(arg.getStart(sf)).line + 1}`;
          if (!missing.has(text)) missing.set(text, where);
        }
      }
    }
    node.forEachChild(visit);
  });
}

if (missing.size) {
  console.error(`${missing.size} string(s) have no Spanish translation in src/locales/es.ts:`);
  for (const [text, where] of missing) console.error(`  ${where}  ${JSON.stringify(text)}`);
  process.exit(1);
}
console.log(`i18n: all t() strings have Spanish entries (${keys.size} in catalog).`);
