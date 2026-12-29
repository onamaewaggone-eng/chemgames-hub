import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { parseSync, traverse } from '@babel/core';
import { lamSach, BANG } from '../../scripts/lamSach.mjs';

const VIET = /[à-ỹđ]/i;
const EMOJI = /[\u{1F000}-\u{1FAFF}\u23E9-\u23FA\u2600-\u2604\u2614\u2615\u2618\u262F\u2639-\u263B\u2660-\u2668\u267B\u2692-\u26A1\u26BD-\u26FF\u2702-\u2712\u2728\u274C\u274E\u2753-\u2757\u2764\u2795-\u2797\u2B50\u2B55]\uFE0F?(?:\u200D[\u{1F000}-\u{1FAFF}\u2640\u2642\u2695]\uFE0F?)*/u;

function collectSourceFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== 'node_modules') collectSourceFiles(full, out);
    } else if (
      /\.(jsx?|mjs|json)$/.test(entry.name) &&
      !/lewis/i.test(entry.name) &&
      !/lamSach/i.test(entry.name)
    ) {
      out.push(full);
    }
  }
  return out;
}

function isAllowedLewisLightning(str) {
  return /⚡/u.test(str) && /\bion\b|\d tia|tia điện|lewis/i.test(str);
}

describe('Ra soat 10-11.2: Cau chu sach emoji va cum tu quang cao', () => {
  it('quet toan bo src tru file lewis: chuoi tieng Viet khong con emoji (tru tia dien Lewis) va lamSach(s) === s', () => {
    const files = collectSourceFiles(path.resolve(process.cwd(), 'src'));
    expect(files.length).toBeGreaterThan(100);

    const violations = [];

    for (const file of files) {
      const rel = path.relative(process.cwd(), file);
      const code = fs.readFileSync(file, 'utf8');

      const checkString = (raw) => {
        if (!VIET.test(raw)) return;
        if (/\\u[0-9a-fA-F]{4}/.test(raw)) return;
        if (EMOJI.test(raw) && !isAllowedLewisLightning(raw)) {
          violations.push(`${rel} [emoji]: ${raw.trim().slice(0, 90)}`);
        }
        const cleaned = lamSach(raw);
        if (cleaned !== raw) {
          violations.push(`${rel} [lamSach]: "${raw.trim().slice(0, 80)}" -> "${cleaned.trim().slice(0, 80)}"`);
        }
        for (const [re] of BANG) {
          const tester = new RegExp(re.source, re.flags.replace('g', ''));
          if (tester.test(raw)) {
            violations.push(`${rel} [BANG]: ${raw.trim().slice(0, 90)}`);
          }
        }
      };

      if (file.endsWith('.json')) {
        for (const m of code.matchAll(/"((?:[^"\\]|\\.)*)"(\s*:)?/g)) {
          if (!m[2]) checkString(m[1]);
        }
      } else {
        const ast = parseSync(code, {
          sourceType: 'module',
          configFile: false,
          babelrc: false,
          parserOpts: { plugins: ['jsx'] },
        });
        const inImportOrTag = (p) =>
          p.findParent(
            (x) =>
              x.isImportDeclaration() ||
              (x.isExportNamedDeclaration() && x.node.source) ||
              x.isTaggedTemplateExpression(),
          );
        traverse(ast, {
          StringLiteral(p) {
            if (!inImportOrTag(p)) checkString(code.slice(p.node.start + 1, p.node.end - 1));
          },
          TemplateElement(p) {
            if (!inImportOrTag(p)) checkString(code.slice(p.node.start, p.node.end));
          },
          JSXText(p) {
            checkString(code.slice(p.node.start, p.node.end));
          },
        });
      }
    }

    expect(violations, `Con chuoi chua lam sach:\n${violations.slice(0, 20).join('\n')}`).toEqual([]);
  }, 30000);
});
