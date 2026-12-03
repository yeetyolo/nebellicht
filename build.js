const fs=require('fs');
const order=['core','net','r3','atlas','models','city','dice','gfx','gesture','mg_base','mg_arena','mg_mind','host','lobby','ctrl','main'];
const app=order.map(f=>`// ---- ${f}.js ----\n`+fs.readFileSync(`src/${f}.js`,'utf8')).join('\n');
const libs=fs.readFileSync('lib/peerjs.min.js','utf8')+'\n'+fs.readFileSync('lib/qrcode.js','utf8');
const safe=s=>s.replace(/<\/script/gi,'<\\/script');
let html=fs.readFileSync('src/index.html','utf8');
html=html.replace('/*LIBS*/',()=>safe(libs)).replace('/*APP*/',()=>safe(app));
fs.mkdirSync('dist',{recursive:true});fs.writeFileSync('dist/index.html',html);
console.log('built',html.length);
