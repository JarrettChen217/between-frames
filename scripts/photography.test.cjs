const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { readJPEG, readWebP } = require('./assets.cjs');
const { works, subjects, countries, regions } = require('../site/works.js');

test('photography uses bilingual entries, broad regions, and image-only WebPs', () => {
  assert.equal(new Set(works.map(p => p.id)).size, works.length);
  for (const name of [...Object.values(subjects), ...Object.values(countries)]) {
    assert.equal(name.length, 2);
    assert.ok(name.every(Boolean));
  }
  const files = [];
  for (const p of works) {
    assert.deepEqual(Object.keys(p).sort(), ['country','id','note','region','tags','year']);
    assert.ok(countries[p.country] && regions[p.region][0] === p.country);
    assert.match(String(p.year), /^20\d\d$/);
    assert.ok(p.tags.length && p.tags.every(key => subjects[key]));
    assert.ok(p.note.length === 2 && p.note.every(Boolean));
    const hd = p.id + '-3200.jpg';
    files.push(hd);
    const {width,height} = readJPEG(path.join(__dirname,'../site/images',hd));
    for (const size of [800,1600]) {
      const file = p.id + '-' + size + '.webp';
      files.push(file);
      const data = fs.readFileSync(path.join(__dirname,'../site/images',file));
      assert.equal(data.toString('ascii',0,4), 'RIFF',file);
      assert.equal(data.toString('ascii',8,16), 'WEBPVP8 ',file);
      const length = data.readUInt32LE(16);
      assert.equal(data.length, 20 + length + (length % 2), file + ' must contain only image data');
      const scale = size / Math.max(width,height);
      assert.ok(Math.abs(width * scale - data.readUInt16LE(26)) <= 1);
      assert.ok(Math.abs(height * scale - data.readUInt16LE(28)) <= 1);
      assert.ok(Math.max(data.readUInt16LE(26), data.readUInt16LE(28)) <= size);
    }
  }
  assert.deepEqual(fs.readdirSync(path.join(__dirname,'../site/images')).sort(),files.sort());
});

test('JPEG validation rejects embedded metadata and trailing bytes', t => {
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(),'jpeg-test-'));
  t.after(()=>fs.rmSync(dir,{recursive:true}));
  const file = path.join(dir,'test.jpg');
  const input = fs.readFileSync(path.join(__dirname,'../site/images/beacon-3200.jpg'));
  const app1 = Buffer.from([255,225,0,6,69,120,105,102]);
  fs.writeFileSync(file,Buffer.concat([input.subarray(0,20),app1,input.subarray(20)]));
  assert.throws(()=>readJPEG(file),/clean baseline/);
  fs.writeFileSync(file,Buffer.concat([input,app1]));
  assert.throws(()=>readJPEG(file),/clean baseline/);
});

// Keep these fixtures in an isolated directory. Never commit private test photographs.
test('WebP validation rejects extra metadata chunks and undeclared trailing bytes', t => {
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(),'webp-test-'));
  t.after(()=>fs.rmSync(dir,{recursive:true}));
  const file = path.join(dir,'test.webp');
  const input = fs.readFileSync(path.join(__dirname,'../site/images/beacon-800.webp'));
  const extended = Buffer.concat([input,Buffer.from('455849460400000074657374','hex')]);
  fs.writeFileSync(file,extended);
  assert.throws(()=>readWebP(file,800),/image-only/);
  extended.writeUInt32LE(extended.length-8,4);
  fs.writeFileSync(file,extended);
  assert.throws(()=>readWebP(file,800),/image-only/);
});
