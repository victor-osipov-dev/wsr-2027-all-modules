import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const srcDir = path.join(root, 'guides/full/_src');
const outDir = path.join(root, 'guides/full');

const langByFile = (file) => {
    if (file.endsWith('.blade.php')) return 'blade';
    if (file.endsWith('.php')) return 'php';
    if (file.endsWith('.vue')) return 'vue';
    if (file.endsWith('.css')) return 'css';
    if (file.endsWith('.html')) return 'html';
    if (file.endsWith('.js') || file.endsWith('.mjs')) return 'js';
    if (file.endsWith('.json')) return 'json';
    if (file.endsWith('.env') || file.endsWith('.env.example')) return 'ini';
    if (file.endsWith('.htaccess')) return 'apache';
    return 'text';
};

const fenceFor = (content) => {
    let fence = '````';
    while (content.includes(fence)) fence += '`';
    return fence;
};

const fileBlock = (rel) => {
    const abs = path.join(root, rel);
    if (!fs.existsSync(abs)) throw new Error(`Нет файла: ${rel}`);
    let content = fs.readFileSync(abs, 'utf8');
    if (!content.endsWith('\n')) content += '\n';
    const fence = fenceFor(content);
    return [
        `<!-- file: ${rel} -->`,
        `${fence}${langByFile(rel)}`,
        content.replace(/\n$/, ''),
        fence,
        '',
    ].join('\n');
};

const build = (name) => {
    const tplPath = path.join(srcDir, `${name}.md`);
    let text = fs.readFileSync(tplPath, 'utf8');
    const missing = [];
    text = text.replace(/\{\{FILE:([^}]+)\}\}/g, (_, rel) => {
        try {
            return fileBlock(rel.trim());
        } catch (error) {
            missing.push(error.message);
            return `<!-- MISSING: ${rel} -->`;
        }
    });
    if (missing.length) throw new Error(missing.join('\n'));
    const outPath = path.join(outDir, `MODULE-${name}.md`);
    fs.writeFileSync(outPath, text, 'utf8');
    console.log(`${path.basename(outPath)}: ${text.length} байт, ${text.split('\n').length} строк`);
};

for (const name of ['A', 'B', 'V']) build(name);
