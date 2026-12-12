import { copyFileSync, writeFileSync } from 'node:fs';
copyFileSync('node_modules/galmuri/dist/Galmuri11-Bold.woff2', 'public/art/galmuri.woff2');
copyFileSync('node_modules/galmuri/ofl.md', 'public/art/galmuri-license.txt');
// Production builds get an ordered release key shared by clients and functions.
const release = process.env.VERCEL_ENV === 'production' ? Date.now() : 0;
writeFileSync('public/release.mjs', `export const release = ${release};\n`);
