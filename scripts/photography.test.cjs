const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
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
    for (const size of [800,1600]) {
      const file = p.id + '-' + size + '.webp';
      files.push(file);
      const data = fs.readFileSync(path.join(__dirname,'../site/images',file));
      assert.equal(data.toString('ascii',0,4), 'RIFF',file);
      assert.equal(data.toString('ascii',8,16), 'WEBPVP8 ',file);
      const length = data.readUInt32LE(16);
      assert.equal(data.length, 20 + length + (length % 2), file + ' must contain only image data');
      assert.ok(Math.max(data.readUInt16LE(26), data.readUInt16LE(28)) <= size);
    }
  }
  assert.deepEqual(fs.readdirSync(path.join(__dirname,'../site/images')).sort(),files.sort());
});
