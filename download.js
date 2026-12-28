const repo='shivitisupport-coder/shiviti-updates', base='https://github.com/'+repo+'/releases', get=document.querySelector('#get'), label=document.querySelector('#version'), share=document.querySelector('#share');
function pick(list){
 for(const r of list){
 if(r.draft!==false||r.prerelease!==false||!/^v\d+\.\d+\.\d+$/.test(r.tag_name))continue;
 const v=r.tag_name.slice(1), name='Shiviti-'+v+'.apk',url=base+'/download/'+r.tag_name+'/'+name;
 const a=r.assets?.find(x=>x.name===name&&x.browser_download_url===url&&x.state==='uploaded'&&x.size>0);
 if(a)return {v,url};
 }
}
let busy=false;
async function refresh(){
 if(busy)return;busy=true;
 try{
 for(let page=1;page<=10;page++){
 const r=await fetch('https://api.github.com/repos/'+repo+'/releases?per_page=100&page='+page,{cache:'no-cache',signal:AbortSignal.timeout(7500)});
 if(!r.ok)throw Error();
 const list=await r.json(), found=pick(list);
 if(found){get.removeAttribute("aria-disabled");
 get.href=found.url;label.textContent='גרסה '+found.v+'  ·  APK  ·  ללא תשלום';get.querySelector('span').textContent='הורדה לאנדרואיד';return;
 }
 if(list.length<100)break;
 }
 throw Error()
 }catch{
 get.removeAttribute("aria-disabled");get.href=base;label.textContent='בדיקת הגרסה לא זמינה כרגע';get.querySelector('span').textContent='לגרסאות ב־GitHub';
 }finally{busy=false}
}
refresh();setInterval(()=>{if(!document.hidden)refresh()},300000);
window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
share.onclick=async()=>{
 const url=new URL('.',location.href).href;
 try{if(navigator.share)return await navigator.share({title:document.title,url});
 await navigator.clipboard.writeText(url);share.lastElementChild.textContent='הקישור הועתק';setTimeout(()=>share.lastElementChild.textContent='שיתוף העמוד',2300)
 }catch(e){if(e.name!=='AbortError')prompt('קישור לשיתוף',url)}
}
