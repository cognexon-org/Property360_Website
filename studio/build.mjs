// Builds the studio into ../public/studio, where the website serves it.
import {build} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const app = path.join(root, 'app');
const out = path.resolve(root, '../public/studio');
const base = {bundle: true, write: false, minify: true, format: 'iife', target: 'es2022', legalComments: 'none'};

fs.rmSync(out, {recursive: true, force: true});
fs.mkdirSync(out, {recursive: true});

const worker = (await build({...base, entryPoints: [path.join(app, 'worker.js')]})).outputFiles[0].text;
await build({
  ...base,
  write: true,
  entryPoints: [path.join(app, 'app.js')],
  outdir: out,
  loader: {'.webp': 'file'},
  assetNames: 'tex/[name]-[hash]',
  publicPath: '.',
  define: {__WORKER__: JSON.stringify(worker)}
});
fs.writeFileSync(path.join(out, 'style.css'), fs.readFileSync(path.join(app, 'style.css'), 'utf8') + fs.readFileSync(path.join(app, 'theme.css'), 'utf8'));

const stamp = f => `${f}?v=${crypto.createHash('sha1').update(fs.readFileSync(path.join(out, f))).digest('hex').slice(0, 8)}`;
fs.writeFileSync(path.join(out, 'index.html'), fs.readFileSync(path.join(app, 'index.html'), 'utf8').replace('style.css', stamp('style.css')).replace('app.js', stamp('app.js')));
console.log('Studio built into public/studio');
