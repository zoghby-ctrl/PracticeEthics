import {readFileSync,writeFileSync} from 'node:fs';
import {basename,join} from 'node:path';
import {modules} from '../src/data/course-content.js';
const read=name=>readFileSync(join('dist','assets',basename(name)),'utf8');
const data=(name,mime)=>'data:'+mime+';base64,'+readFileSync(name).toString('base64');
let html=readFileSync('dist/index.html','utf8');
const sources = process.argv[3], pdfs={};
if(sources) for(const m of modules)pdfs['L'+Number(m.number)]=readFileSync(join(sources,m.pdf)).toString('base64');
const css=read(html.match(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/)[1])
  .replace(/url\(["'`]?([^'")]+\.woff2)["'`]?\)/g,(_,src)=>'url('+data(join('dist','assets',basename(src)),'font/woff2')+')');
let js=read(html.match(/<script[^>]*src="([^"]+)"/)[1]);
js=js.replace(/(["'`])(?:[^"'`]*\/)?(late-hours-[\w-]+\.mp3)\1/g,(_,quote,file)=>quote+data(join('dist','assets',file),'audio/mpeg')+quote);
html=html.replace(/<link[^>]*rel="icon"[^>]*>/,()=>'<link rel="icon" href="'+data('dist/favicon.svg','image/svg+xml')+'">')
  .replace(/<link[^>]*rel="stylesheet"[^>]*>/,()=>'<style>'+css+'</style>')
  .replace(/<script[^>]*src="[^"]+"[^>]*><\/script>/,'')
  .replace('</body>',()=>'<script>window.coursePDFs='+JSON.stringify(pdfs)+'</script><script type="module">'+js.replace(/<\/script/ig,'<\\/script')+'</script></body>');
if(/<link[^>]*rel="modulepreload"/.test(html))throw Error('Expected a single entry chunk');
const out=process.argv[2]||'PracticeEthics-2.0.html';
writeFileSync(out,html);
console.log('Portable file ready:',out,Object.keys(pdfs).length,'local lecture PDFs');
