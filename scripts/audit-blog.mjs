import {createServer} from 'vite';
const s=await createServer({configFile:false,server:{middlewareMode:true,watch:null},optimizeDeps:{noDiscovery:true}});
try{
const {getAllPosts}=await s.ssrLoadModule('/src/pages/blog/utils/content.ts');
for(const lang of ['fr','en']){
const posts=getAllPosts(lang);
const dated=posts.filter(p=>/\b20(2[0-6]|1\d)\b/.test(p.title));
console.log(lang,posts.length,'old title',dated.length,'no sources field',posts.filter(p=>!p.sources?.length).length,'no urls',posts.filter(p=>!p.sources?.length&&!/https?:/.test(p.content)).length,'dates', [...new Set(posts.map(p=>(p.lastUpdated||p.date).slice(0,4)))]);
console.log('missing dates',posts.filter(p=>(p.lastUpdated||p.date)=== '').map(p=>p.path).slice(0,4));console.log(dated.slice(0,4).map(p=>p.title))
}
}finally{await s.close()}
