/* A player's hands: node playtest/play.js NAME "command" ["command" ...]   (needs playtest/server.js running) */
'use strict';
const [name, ...cmds] = process.argv.slice(2);
if (!/^[\w-]+$/.test(name || '') || !cmds.length) { console.log('usage: play.js NAME "command" ...'); process.exit(1); }
const req = require('http').request({ host: '127.0.0.1', port: Number(process.env.PORT || 4777), method: 'POST' }, r => { let t = ''; r.setEncoding('utf8'); r.on('data', d => { t += d; }); r.on('end', () => console.log(t)); });
req.on('error', e => console.log('The playtest server is not running: ' + e.message));
req.end(JSON.stringify({ name, cmds }));
