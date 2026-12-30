const fs = require('node:fs');
const path = require('node:path');
const { buildSync } = require('esbuild');

// Resolve all paths from this script, even when invoked from another directory.
const here = (...parts) => path.join(__dirname, ...parts);
const viewer = here('viewer');
const model = fs.readFileSync(here('Hoshimi-Sheep2027', 'Hoshimi-Sheep.vrm'));
const concept = fs.readFileSync(here('Hoshimi-V7', 'Concept.png'));
if (model.toString('ascii', 0, 4) !== 'glTF' ||
    concept.toString('hex', 0, 8) !== '89504e470d0a1a0a') {
  throw new Error('请检查仓库中的 VRM 模型与 PNG 原画是否已完整下载。');
}

const result = buildSync({
  absWorkingDir: viewer,
  entryPoints: ['v8.js'],
  bundle: true,
  minify: true,
  legalComments: 'inline',
  write: false,
});
const js = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
// Match the published template on all platforms, regardless of Git checkout settings.
const template = fs.readFileSync(here('viewer', 'v8.html'), 'utf8').replace(/\r?\n/g, '\r\n');
const page = template
  .replace('__CONCEPT__', () => concept.toString('base64'))
  .replace('__VRM__', () => model.toString('base64'))
  .replace('__JS__', () => js);

fs.mkdirSync(here('dist'), { recursive: true });
fs.writeFileSync(here('dist', 'Hoshimi-Live.html'), page);
fs.copyFileSync(here('Hoshimi-Sheep2027', 'Viewer-Licenses.txt'), here('dist', 'Viewer-Licenses.txt'));
console.log('已生成 dist/Hoshimi-Live.html 和第三方许可说明。');
