// Only accept a reviewed, display-oriented sRGB derivative. Never import camera files.
const fs = require('node:fs');
const {execFileSync} = require('node:child_process');
const path = require('node:path');
const {readJPEG} = require('./assets.cjs');
const [source, id] = process.argv.slice(2);
if (!source || !/^[a-z][a-z-]*$/.test(id || '')) throw new Error('Usage: node scripts/prepare-hd.cjs JPEG ID');
const output = path.join(__dirname,'../site/images',id+'-3200.jpg');
const data = execFileSync('jpegtran',['-optimize','-copy','none',path.resolve(source)],{maxBuffer:16*1024*1024});
fs.writeFileSync(output,data,{flag:'wx'});
try {
  console.log(id,readJPEG(output));
} catch (error) {
  fs.unlinkSync(output);
  throw error;
}
