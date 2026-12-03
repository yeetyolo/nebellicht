const fs=require('fs'); let h=fs.readFileSync('dist/index.html','utf8');
const title=h.match(/<title>.*?<\/title>/)[0]; const links=h.match(/<link[^>]*>/g).filter(l=>l.includes('fonts.googleapis.com/css2')).join('\n');
const style=h.match(/<style>[\s\S]*?<\/style>/)[0]; const body=h.match(/<body>([\s\S]*)<\/body>/)[1];
const out=`${title}\n${links}\n${style}\n<script>window.NL_PREVIEW=true;</script>\n${body}`;
fs.writeFileSync('dist/nebellicht-vorschau.html',out); console.log('preview',out.length);
