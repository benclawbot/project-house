import {wirePress} from './press.js?v=19';
import {wireSignatures} from './signatures.js?v=10';
import {projects} from './catalog.js?v=27';
import {renderGallery} from './gallery.js?v=10';
import {artwork} from './artwork.js?v=41';
const app=document.querySelector('#app'),home=app.firstElementChild.cloneNode(true);
const rooms={ai:['AI & developer tools','AI & tools','medusa'],games:['Games & simulations','Games','rosso-corsa'],creative:['Creative tools','Creative','pressure-deck'],research:['Markets & research','Research','faultlight']};
const priority={games:['legomania','rosso-corsa','caruggi-downhill','fir-pass-rally','long-range-fpv','apex-world-circuit','prism-strike','whitefall'],creative:['pressure-deck','stillroom','photo-review','photobook'],ai:['medusa','zeus'],research:['faultlight','tradeit']};
const own=(o,k)=>Object.hasOwn(o,k);
const galleryRoutes=['ai','games','creative','research'];
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n;};
const previousScroll=new Map(),filterState=new Map();let previousProject='',cleanup,indexRender;
let shouldFocus=false;
window.addEventListener('click',e=>{const a=e.target.closest('a[href^="#/"]');if(a&&a.hash!==location.hash&&!e.defaultPrevented&&e.button===0&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey)shouldFocus=true;});
function link(label,href,cls=''){const a=el('a',cls,label);a.href=href;return a;}
const allowedSite=/^https:\/\/[a-z0-9.-]+\.benclawbot\.chatgpt\.site\/?$/i;
const allowedRepo=/^https:\/\/github\.com\/[a-z0-9_\-.]+\/[a-z0-9_\-.]+\/?$/i;
function actions(item){const d=el('div','project-actions');for(const [label,url,rule,cls] of [['Open site',item.site,allowedSite,'action-live'],['GitHub',item.repo,allowedRepo,'action-source']]){if(!url||!rule.test(url))continue;const a=link(label,url,'action '+cls);a.target='_blank';a.rel='noopener';a.setAttribute('aria-label',label+' · '+item.name);d.append(a);}return d;}
function roomNav(room){const h=el('div','collection-spine');h.append(link('Collections','#/','back'));const nav=el('nav');nav.setAttribute('aria-label','Switch collection');for(const r of galleryRoutes){const a=link(rooms[r][1],'#/'+r);if(r===room)a.setAttribute('aria-current','page');nav.append(a);}h.append(nav);return h;}
const collator=new Intl.Collator('en',{sensitivity:'base',numeric:true});
function pathFor(p){return '#/'+p.room+'/'+encodeURIComponent(p.id);}
function searchable(p){return [p.name,p.category,p.description,p.id,p.repo?.split('/').pop(),p.fork?'fork':'',p.site?'live site':'',p.repo?'github':''].join(' ').toLowerCase().normalize('NFKD');}
function getState(){try{const [room,key]=location.hash.replace(/^#\/?/,'').split('/');return [room??'',key?decodeURIComponent(key):''];}catch{return ['',''];}}
function preservePosition(key){previousScroll.set(key,window.scrollY);}
function wireGalleryMotion(section){
  const stopSignatures=wireSignatures(section);
  const stopGlide=wirePress(section,'[data-print-frame]');
  return ()=>{stopGlide?.();stopSignatures?.();};
}
function render({first=false}={}){
  const [key,id]=getState();const route=own(rooms,key)||key==='find'?key:'';const concrete=route+':'+id;
  let projectHeading=null,projectCard=null;
  if(!first&&previousProject)preservePosition(previousProject);
  cleanup?.();cleanup=null;indexRender=null;app.replaceChildren();app.dataset.view=route||'home';document.body.dataset.view=route||'home';
  if(route==='find'){
    const section=el('section','room-content');app.append(section);
    const items=[...projects].sort((a,b)=>Number(!!a.fork)-Number(!!b.fork)||collator.compare(a.name,b.name));
    const gallery=renderGallery(section,{room:'find',title:'Find a project',projects:items,actions,pathFor,artwork,searchable,filterState});
    indexRender=gallery?.input;
    cleanup=wireGalleryMotion(section);
    document.title='Find a project · The Project House';
  }
  else if(!route){app.append(home.cloneNode(true));cleanup=wirePress(app);document.title='The Project House · @benclawbot';}
  else{
    const preferred=priority[route]??[];const rank=id=>preferred.includes(id)?preferred.indexOf(id):preferred.length;
    const list=projects.filter(x=>x.room===route).sort((a,b)=>rank(a.id)-rank(b.id)||collator.compare(a.name,b.name));
    const selected=id?list.find(x=>x.id===id):null;
    app.append(roomNav(route));
    const section=el('section','room-content');app.append(section);
    const gallery=renderGallery(section,{room:route,title:rooms[route][0],projects:list,actions,pathFor,artwork,searchable,filterState});
    if(selected){
      const findCard=()=>section.querySelector('[data-project-id="'+CSS.escape(selected.id)+'"]');
      const card=findCard();
      if(!card || card.closest('[hidden]'))gallery?.resetFilter?.();
      projectCard=findCard();
      projectHeading=projectCard?.querySelector('h2')??null;
      if(projectCard)projectCard.dataset.linked='true';
    }
    cleanup=wireGalleryMotion(section);
    document.title=(selected?.name||rooms[route][0])+' · The Project House';
  }
  previousProject=concrete;
  const saved=shouldFocus?undefined:previousScroll.get(concrete);
  if(saved!==undefined)window.scrollTo({top:saved,behavior:'instant'});
  else if(projectCard)projectCard.scrollIntoView({block:'start',behavior:'instant'});
  else if(!first)window.scrollTo({top:0,behavior:'instant'});
  if(shouldFocus||first&&projectHeading){
    const focus=indexRender??projectHeading??app.querySelector('h1[tabindex]')??app;
    focus.focus({preventScroll:true});
  }
  shouldFocus=false;
}
history.scrollRestoration='manual';
window.addEventListener('hashchange',()=>render());
render({first:true});
