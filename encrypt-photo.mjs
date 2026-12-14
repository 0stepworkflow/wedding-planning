// Scrambles the photo so it can sit in this public repo. Usage: node encrypt-photo.mjs photo.jpg
// Prints the key. It belongs in the private Sheet, in the "photo-key" row under "Who they are". Never commit it.
import {createCipheriv,randomBytes} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
const key=randomBytes(32),iv=randomBytes(12),c=createCipheriv('aes-256-gcm',key,iv);
const body=Buffer.concat([iv,c.update(readFileSync(process.argv[2])),c.final(),c.getAuthTag()]);
writeFileSync(new URL('photo.bin',import.meta.url),body);
console.log('k:'+key.toString('base64url'));
