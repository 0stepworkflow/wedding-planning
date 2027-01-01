// Builds the locked hub pages. The readable pages stay in quotes/site/ and the key in quotes/hub-key.txt, both out of Git.
// Usage: node build-hub.mjs   (the same key must be in the Sheet's "hub-key" row, under "Who they are")
import {createCipheriv,createHash,randomBytes} from 'node:crypto';
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
const at=p=>new URL(p,import.meta.url),kf=at('quotes/hub-key.txt');
if(!existsSync(kf))writeFileSync(kf,'k:'+randomBytes(32).toString('base64url')+'\n',{mode:0o600});
const key=Buffer.from(readFileSync(kf,'utf8').trim().slice(2),'base64url');
const url=readFileSync(at('guest-list-site/sheet-url.txt'),'utf8').trim();
const js=readFileSync(at('hub/shared.js'),'utf8').replace(/URL_='[^']*'/,()=>`URL_='${url}'`);
writeFileSync(at('hub/shared.js'),js);
const v=b=>createHash('sha256').update(b).digest('hex').slice(0,8);
for(const d of ['hub','payment-plan','venue-comparison','venue-board','tour-prep','vendors','save-the-date']){
  const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',key,iv);
  const bin=Buffer.concat([iv,c.update(readFileSync(at(`quotes/site/${d}.html`))),c.final(),c.getAuthTag()]);
  mkdirSync(at(d),{recursive:true});writeFileSync(at(`${d}/content.bin`),bin);
  writeFileSync(at(`${d}/index.html`),`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex,nofollow">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Our wedding</title>
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=Gloock&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}[hidden]{display:none!important}
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#1f5fb4;color:#fff;font:16px/1.5 Figtree,system-ui,sans-serif;padding:24px}
main{width:100%;max-width:380px}h1{font:400 2.4rem/1.08 Gloock,Georgia,serif;margin:0 0 20px}
label{display:block;font-weight:600;margin-bottom:6px}p{margin:10px 0}#why{color:#ffe08a;font-weight:600;min-height:1.5em}
input,button{width:100%;min-height:48px;border-radius:12px;border:0;font:600 16px Figtree,system-ui,sans-serif;padding:0 14px}
input{background:#fff;color:#1b2233}button{background:#ffe08a;color:#1b2233;cursor:pointer}button:disabled{opacity:.7}
:focus-visible{outline:3px solid #eda100;outline-offset:3px}
</style>
</head>
<body><main><h1>Our wedding</h1>
<p id="wait">Opening…</p>
<form id="gate" hidden><label for="pass">Passcode</label><input type="password" id="pass" autocomplete="current-password" autocapitalize="none">
<p>It’s the same passcode as the guest list. You only enter it once on each device.</p><p id="why" role="alert"></p><button id="go">Open</button></form></main>
<script src="../hub/shared.js?v=${v(js)}"></script>
<script>HUB.start('content.bin?v=${v(bin)}')</script>
</body>
</html>
`)}
console.log('Built the locked pages.');
