import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const guideDir = path.join(root, 'guides/full');
const target = path.join(os.tmpdir(), `wsr-extract-${Date.now()}`);

const modules = {
    A: { guide: 'MODULE-A.md', source: 'module-a' },
    B: { guide: 'MODULE-B.md', source: 'module-b' },
    V: { guide: 'MODULE-V.md', source: 'module-v' },
};

const parseGuide = (file) => {
    const text = fs.readFileSync(file, 'utf8');
    const result = new Map();
    const re = /<!-- file: ([^\n]+) -->\n(`{4,})[a-z]*\n([\s\S]*?)\n\2/g;
    for (const m of text.matchAll(re)) {
        const rel = m[1].trim();
        const content = m[3];
        if (result.has(rel)) throw new Error(`Дубликат файла в гайде: ${rel}`);
        result.set(rel, content.endsWith('\n') ? content : content + '\n');
    }
    return result;
};

const hash = (text) => crypto.createHash('sha256').update(text).digest('hex').slice(0, 12);

fs.rmSync(target, { recursive: true, force: true });
fs.mkdirSync(target, { recursive: true });

let total = 0;
let mismatches = 0;
for (const [id, cfg] of Object.entries(modules)) {
    const files = parseGuide(path.join(guideDir, cfg.guide));
    let bytes = 0;
    let lines = 0;
    for (const [rel, content] of files) {
        const out = path.join(target, rel);
        fs.mkdirSync(path.dirname(out), { recursive: true });
        fs.writeFileSync(out, content, 'utf8');
        const source = path.join(root, rel);
        if (!fs.existsSync(source)) {
            console.log(`MISSING SOURCE ${rel}`);
            mismatches++;
            continue;
        }
        const original = fs.readFileSync(source, 'utf8');
        if (original !== content) {
            console.log(`DIFF ${rel}: guide ${hash(content)} != source ${hash(original)}`);
            mismatches++;
        }
        bytes += Buffer.byteLength(content, 'utf8');
        lines += content.split('\n').length;
        total++;
    }
    console.log(`${id}: ${files.size} файлов, ${lines} строк, ${bytes} байт`);
}

console.log(`Всего файлов: ${total}, расхождений: ${mismatches}`);
console.log(`Каталог восстановления: ${target}`);
process.exit(mismatches ? 1 : 0);
