const fs = require('fs');
const path = require('path');
const ts = require('/opt/nvm/versions/node/v22.16.0/lib/node_modules/typescript/lib/typescript.js');

const root = path.resolve(__dirname, '..');
const srcRoot = path.join(root, 'src');
const distRoot = path.join(root, 'dist');
const appRoot = path.join(distRoot, 'app');

fs.rmSync(distRoot, { recursive: true, force: true });
fs.mkdirSync(appRoot, { recursive: true });
fs.mkdirSync(path.join(distRoot, 'vendor'), { recursive: true });

const diagnostics = [];

function rewriteImports(js) {
  return js
    .replace(/^import\s+["']\.\/styles\.css["'];?\s*$/gm, '')
    .replace(/(from\s+["'])(\.{1,2}\/[^"']+)(["'])/g, (full, prefix, spec, suffix) => {
      if (/\.(js|mjs|json|css|svg)$/.test(spec)) return full;
      return `${prefix}${spec}.js${suffix}`;
    })
    .replace(/(import\s+["'])(\.{1,2}\/[^"']+)(["'])/g, (full, prefix, spec, suffix) => {
      if (/\.(js|mjs|json|css|svg)$/.test(spec)) return full;
      return `${prefix}${spec}.js${suffix}`;
    });
}

function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    const input = path.join(dir, name);
    const stat = fs.statSync(input);
    if (stat.isDirectory()) {
      walk(input);
      continue;
    }
    if (!/\.(ts|tsx)$/.test(name)) continue;
    const relative = path.relative(srcRoot, input).replace(/\.(ts|tsx)$/, '.js');
    const output = path.join(appRoot, relative);
    fs.mkdirSync(path.dirname(output), { recursive: true });
    const source = fs.readFileSync(input, 'utf8');
    const result = ts.transpileModule(source, {
      fileName: input,
      reportDiagnostics: true,
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
        isolatedModules: true,
        esModuleInterop: true,
        removeComments: false,
        importsNotUsedAsValues: ts.ImportsNotUsedAsValues.Remove
      }
    });
    if (result.diagnostics?.length) diagnostics.push(...result.diagnostics);
    fs.writeFileSync(output, rewriteImports(result.outputText));
  }
}

walk(srcRoot);

const sourceCss = fs.readFileSync(path.join(srcRoot, 'styles.css'), 'utf8');
const browserCss = sourceCss
  .replace(/^@tailwind\s+(base|components|utilities);\s*$/gm, '')
  .replace(/color-mix\(in srgb, var\(--item-color\) 30%, white\)/g, 'rgba(255,255,255,.16)')
  .replace(/color-mix\(in srgb, var\(--item-color\) 22%, #0c1514\)/g, '#15201e');
fs.writeFileSync(path.join(distRoot, 'styles.css'), browserCss);
fs.copyFileSync(path.join(root, 'public', 'brand-mark.svg'), path.join(distRoot, 'brand-mark.svg'));

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#07100f" />
  <meta name="description" content="PropertyTour360 — immersive property tours and a browser-based 3D interior design studio." />
  <link rel="icon" type="image/svg+xml" href="./brand-mark.svg" />
  <link rel="stylesheet" href="./styles.css" />
  <title>PropertyTour360 — Tour reality. Design possibility.</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          fontFamily: {
            sans: ['Inter','ui-sans-serif','system-ui','sans-serif'],
            display: ['Sora','Inter','ui-sans-serif','system-ui','sans-serif']
          },
          boxShadow: {
            glow: '0 0 70px rgba(73, 255, 196, 0.16)',
            panel: '0 24px 80px rgba(0, 0, 0, 0.28)'
          }
        }
      }
    };
  </script>
  <script type="importmap">
  {
    "imports": {
      "react": "https://esm.sh/react@19.1.0",
      "react/jsx-runtime": "https://esm.sh/react@19.1.0/jsx-runtime",
      "react-dom/client": "https://esm.sh/react-dom@19.1.0/client?deps=react@19.1.0",
      "lucide-react": "https://esm.sh/lucide-react@0.468.0?deps=react@19.1.0",
      "three": "https://esm.sh/three@0.171.0",
      "three/examples/jsm/controls/OrbitControls.js": "https://esm.sh/three@0.171.0/examples/jsm/controls/OrbitControls.js",
      "three/examples/jsm/controls/TransformControls.js": "https://esm.sh/three@0.171.0/examples/jsm/controls/TransformControls.js",
      "three/examples/jsm/geometries/RoundedBoxGeometry.js": "https://esm.sh/three@0.171.0/examples/jsm/geometries/RoundedBoxGeometry.js",
      "three/examples/jsm/environments/RoomEnvironment.js": "https://esm.sh/three@0.171.0/examples/jsm/environments/RoomEnvironment.js"
    }
  }
  </script>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="./app/main.js"></script>
</body>
</html>`;
fs.writeFileSync(path.join(distRoot, 'index.html'), html);

if (diagnostics.length) {
  const errors = diagnostics.filter((d) => d.category === ts.DiagnosticCategory.Error);
  for (const diagnostic of errors) {
    const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n');
    console.error(message);
  }
  if (errors.length) process.exitCode = 1;
}

console.log(`Static build written to ${distRoot}`);
