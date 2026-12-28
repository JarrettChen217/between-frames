const fs = require('node:fs');
const path = require('node:path');

// The public JPEGs are baseline, single-scan files with a fixed, empty JFIF header.
// Reject APP markers, comments, previews, extra scans and trailing data.
function readJPEG(file) {
  const data = fs.readFileSync(file);
  const fail = () => { throw new Error('Expected a clean baseline JPEG in ' + path.basename(file)); };
  if (data.subarray(0,20).toString('hex') !== 'ffd8ffe000104a46494600010100000100010000') fail();
  let width, height, offset = 20;
  while (offset < data.length) {
    const marker = data.readUInt16BE(offset);
    const length = data.readUInt16BE(offset + 2);
    if (length < 2 || offset + 2 + length > data.length) fail();
    if (marker === 0xffc0) {
      if (width || length !== 17) fail();
      height = data.readUInt16BE(offset + 5);
      width = data.readUInt16BE(offset + 7);
    } else if (marker === 0xffda) {
      if (!width || !height || Math.max(width,height) !== 3200 || length !== 12) fail();
      offset += length + 2;
      while ((offset = data.indexOf(0xff,offset)) !== -1) {
        if (data[offset+1] === 0xd9 && offset + 2 === data.length) {
          return {width,height,bytes:data.length};
        }
        if (data[offset+1] !== 0) fail();
        offset += 2;
      }
      fail();
    } else if (marker !== 0xffdb && marker !== 0xffc4) fail();
    offset += length + 2;
  }
  fail();
}

function readWebP(file, size) {
  const data = fs.readFileSync(file);
  const length = data.readUInt32LE(16);
  const width = data.readUInt16LE(26), height = data.readUInt16LE(28);
  if (data.toString('ascii',0,4) !== 'RIFF' || data.readUInt32LE(4) !== data.length - 8 ||
      data.toString('ascii',8,16) !== 'WEBPVP8 ' || data.length !== 20 + length + length % 2 ||
      data.readUIntLE(23,3) !== 0x2a019d || !width || !height || Math.max(width,height) > size) {
    throw new Error('Expected a single image-only VP8 frame in ' + path.basename(file));
  }
  return {width,height,bytes:data.length};
}
module.exports = { readWebP, readJPEG };
