const fs = require('node:fs');
const path = require('node:path');
const { works } = require('../site/works.js');

const { readJPEG, readWebP } = require('./assets.cjs');
const dimensions = {};
const root = path.resolve(__dirname, '..');
const source = path.join(root, 'site');
const output = path.join(root, '_site');
const files = ['index.html','mark.svg','works.js','world.js','gallery.js','gallery.css',
  'photoswipe.umd.min.js','photoswipe.css','photoswipe.LICENSE.txt','viewer.css'];
for (const { id } of works) {
  if (!/^[a-z][a-z-]*$/.test(id)) throw new Error('Invalid photo identifier');
  dimensions[id] = {};
  for (const size of [800,1600,3200]) {
    const name = 'images/' + id + '-' + size + (size === 3200 ? '.jpg' : '.webp');
    const file = path.join(source,name);
    dimensions[id][size] = size === 3200 ? readJPEG(file) : readWebP(file,size);
    files.push(name);
  }
}

fs.rmSync(output, { recursive:true, force:true });
fs.mkdirSync(path.join(output, 'images'), { recursive:true });
for (const item of files) {
  const file = path.join(source, item);
  if (fs.realpathSync(file) !== fs.realpathSync(source) + path.sep + item || !fs.lstatSync(file).isFile()) {
    throw new Error('Refusing linked asset ' + item);
  }
  fs.copyFileSync(file, path.join(output,item));
}
fs.writeFileSync(path.join(output,'dimensions.js'),'const dimensions = ' + JSON.stringify(dimensions) + ';\n');
fs.writeFileSync(path.join(output,'.nojekyll'),'');
console.log('Built ' + works.length + ' photographs in _site/');
