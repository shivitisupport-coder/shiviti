const repo='shivitisupport-coder/shiviti-updates', base='https://github.com/'+repo+'/releases', get=document.querySelector('#get'), label=document.querySelector('#version'), share=document.querySelector('#share');
const site=new URL('updates.json',location.href).href;
const mirror='https://raw.githubusercontent.com/shivitisupport-coder/shiviti/main/updates.json';
function validate(v,url,size,sha){
 if(typeof v!=='string'||!/^\d{1,8}\.\d{1,8}\.\d{1,8}$/.test(v)||v==='0.0.0')return;
 if(url!==base+'/download/v'+v+'/Shiviti-'+v+'.apk')return;
 if(!Number.isSafeInteger(size)||size<=0||size>104857600||!/^([a-f0-9]{64})$/.test(sha))return;
 return {v,url,sha};
}
async function read(url){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6500);
 try{
  const res=await fetch(url,{cache:'no-store',signal:controller.signal,credentials:'omit',redirect:'error'});
  if(!res.ok)throw Error();
  return await res.json();
 }finally{clearTimeout(timer)}
}
async function fromFile(url){
 const m=await read(url);
 if(m.format===1)return validate(m.name,m.url,m.size,m.sha);
}
async function fromAPI(){
 for(let page=1;page<=10;page++){
  const list=await read('https://api.github.com/repos/'+repo+'/releases?per_page=100&page='+page);
  for(const r of list){
   if(r.draft!==false||r.prerelease!==false||!/^v\d+\.\d+\.\d+$/.test(r.tag_name))continue;
   const v=r.tag_name.slice(1);
   for(const a of r.assets||[]){
    if(a.state!=='uploaded'||a.name!=='Shiviti-'+v+'.apk')continue;
    const item=validate(v,a.browser_download_url,a.size,a.digest?.replace(/^sha256:/,''));
    if(item)return item;
   }
  }
  if(list.length<100)break;
 }
}
let busy=false,last;
function acceptable(item){
 if(!item)return false;
 if(!last)return true;
 const a=item.v.split('.'),b=last.v.split('.');
 for(let i=0;i<3;i++)if(+a[i]!==+b[i])return +a[i]>+b[i];
 return item.sha===last.sha;
}
async function refresh(){
 if(busy)return;
 busy=true;
 try{
  for(const check of [()=>fromFile(site),()=>fromFile(mirror),fromAPI]){
   const found=await check().catch(()=>null);
   if(!acceptable(found))continue;
   last=found;
   get.href=found.url;get.removeAttribute('aria-disabled');
   label.textContent='גרסה '+found.v+'  ·  APK  ·  ללא תשלום';
   get.querySelector('span').textContent='הורדה לאנדרואיד';
   return;
  }
  get.removeAttribute('aria-disabled');get.href=base;
  label.textContent='בדיקת הגרסה לא זמינה כרגע';
  get.querySelector('span').textContent='לגרסאות ב־GitHub';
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
