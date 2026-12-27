import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
const source = await build({
  entryPoints: ['demo/main.mjs'],
  bundle: true,
  write: false,
  minify: true,
  format: 'iife',
  target: 'es2022',
});
const license = readFileSync('node_modules/three/LICENSE', 'utf8');
writeFileSync(
  'demo/index.html',
  readFileSync('demo/template.html', 'utf8').replace(
    '/*BUNDLE*/',
    () =>
      '/* Three.js\n' +
      license +
      '*/\n' +
      source.outputFiles[0].text.replaceAll('</script', '<\\/script'),
  ),
);
