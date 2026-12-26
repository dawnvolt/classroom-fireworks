'use strict';
// Bundle the standalone classroom edition with Node.js built-ins only.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const filename = '元旦班会烟花秀.html';
const local = name => path.join(__dirname, name);
const read = name => fs.readFileSync(local(name), 'utf8').replace(/\r\n/g, '\n');

const records = read('recordings.json').trim();
if (!Object.keys(JSON.parse(records)).length) throw Error('Missing recordings');
const marker = '/*FIELD_RECORDINGS*/{}';
const audio = read('audio.js');
if (!audio.includes(marker)) throw Error('Audio marker not found');
const scripts = [
  'gfx.js', 'sky.js', 'fireworks.js', 'show.js', 'river.js',
  'finale.js', 'audio.js', 'sparks.js', 'main.js'
];
const blocks = {
  css: read('ui.css') + '\n' + read('room.css'),
  city: read('city.js'),
  tracking: read('tracking.js'),
  main: scripts.map(name => name === 'audio.js'
    ? audio.replace(marker, () => records)
    : read(name)).join('\n;\n')
};
for (const key of ['city', 'tracking', 'main']) new Function(blocks[key]);
const output = read('page.html').replace(/@@(\w+)@@/g, (_, name) => {
  if (!Object.hasOwn(blocks, name)) throw Error('Unknown placeholder ' + name);
  return blocks[name];
});
if ((output.match(/<\/script>/g) || []).length !== 3 || /@@\w+@@/.test(output))
  throw Error('Incomplete HTML bundle');

const bytes = Buffer.from(output);
if (process.argv.includes('--check')) {
  if (!bytes.equals(fs.readFileSync(local(filename)))) {
    throw Error('Saved HTML differs from the source. Run node build.cjs to rebuild.');
  }
} else {
  fs.writeFileSync(local(filename), bytes);
}
console.log(filename, bytes.length, 'bytes', crypto.createHash('sha256').update(bytes).digest('hex'));
