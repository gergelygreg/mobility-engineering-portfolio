// Standalone fallback, intentionally NOT an Astro build. Uses the same components, CSS, JS and JSON.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const root=new URL('../',import.meta.url);
const read=f=>readFileSync(new URL(f,root),'utf8');
const json=f=>JSON.parse(read(f));
const e=json('catalogue.json'), a=json('thesis-catalogue.json'), v=json('visual-catalogue.json');
const data={fullCases:e.tests,groupMeta:e.groups,piTests:a.tests,piGroups:a.groups,visuals:v.diagrams.map(d=>({...d,svg:read(d.file)})),visualPhotos:v.photos,visualLinks:v.linkOnly,labRunSnapshot:json('automotive-lab/results/results.json')};
const declarations=Object.entries(data).map(([k,v])=>`const ${k}=${JSON.stringify(v).replace(/</g,'\\u003c')};`).join('\n');
const format=read('src/client/format.ts').replace(': Record<string, string>','').replace('export const','const').replace('value: unknown','value').replace('): string =>',') =>');
const examples=read('src/client/api-examples.js').replace(/^export /gm,'');
const client=read('src/client/portfolio.js').replace(/^import .*;\n/gm,'');
let shell=read('src/components/PortfolioShell.astro').replace(/^---[\s\S]*?---\s*/,'').replace(/<script>[\s\S]*?<\/script>/,'').replace('<Sidebar />',read('src/components/Sidebar.astro')).replace('<Header />',read('src/components/Header.astro'));
let page=read('src/layouts/BaseLayout.astro').replace(/^---[\s\S]*?---\s*/,'').replace('{title}','Mobility Engineering Portfolio v1.0.0 — Offline Preview').replace('</head>','<style>'+read('src/styles/global.css')+'</style></head>').replace('<slot />',()=>shell+'<script type="module">'+declarations+'\n'+format+'\n'+examples+'\n'+client+'</script>');
mkdirSync(new URL('preview/',root),{recursive:true});writeFileSync(new URL('preview/index.html',root),page);console.log('Generated preview/index.html (not an Astro build)');
