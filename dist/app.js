import {wirePress} from './press.js';
import {projects} from './catalog.js';
import {renderStudio} from './scene-studio.js';
import {renderLab} from './scene-lab.js';
const app=document.querySelector('#app'),home=app.firstElementChild.cloneNode(true);
const rooms={ai:['AI & developer tools','AI & tools','medusa'],games:['Games & simulations','Games','rosso-corsa'],creative:['Creative tools','Creative','pressure-deck'],research:['Markets & research','Research','faultlight']};
const priority={games:['rosso-corsa','apex-world-circuit','prism-strike','whitefall'],creative:['pressure-deck','stillroom','photo-review','photobook'],ai:['medusa','zeus'],research:['faultlight','tradeit']};
const own=(o,k)=>Object.hasOwn(o,k);
const assetIds=new Set(['rosso-corsa','apex-world-circuit','prism-strike','whitefall','pressure-deck','stillroom','photo-review','photobook','medusa','tradeit','faultlight','creative-table','little-leaps','slingshot-siege','salt-meadow','tie-breaker','lawn-defense','god-of-small-things','helios-accord','minecraft-world','silkwork','paperclips']);
const galleryRoutes=['ai','games','creative','research'];
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n;};
const navigate=(url)=>{if(location.hash!==url)location.hash=url;};
const previousScroll=new Map();let previousRoute='',previousProject='',cleanup,searchValue='',indexRender;
let shouldFocus=false;
window.addEventListener('click',e=>{const a=e.target.closest('a[href^="#/"]');if(a&&!e.defaultPrevented&&e.button===0&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey)shouldFocus=true;});
function link(label,href,cls=''){const a=el('a',cls,label);a.href=href;return a;}
const allowedSite=/^https:\/\/[a-z0-9.-]+\.benclawbot\.chatgpt\.site\/?$/i;
const allowedRepo=/^https:\/\/github\.com\/[a-z0-9_\-.]+\/[a-z0-9_\-.]+\/?$/i;
function actions(item){const d=el('div','project-actions');for(const [label,url,rule,cls] of [['Open site',item.site,allowedSite,'action-live'],['GitHub',item.repo,allowedRepo,'action-source']]){if(!url||!rule.test(url))continue;const a=link(label,url,'action '+cls);a.target='_blank';a.rel='noopener';a.setAttribute('aria-label',label+' · '+item.name);d.append(a);}return d;}
const art=(id)=>assetIds.has(id)?'./assets/'+id+'.webp':'';
function roomNav(room){const h=el('div','collection-spine');h.append(link('Collections','#/','back'));const nav=el('nav');nav.setAttribute('aria-label','Switch collection');for(const r of galleryRoutes){const a=link(rooms[r][1],'#/'+r);if(r===room)a.setAttribute('aria-current','page');nav.append(a);}h.append(nav);return h;}
const collator=new Intl.Collator('en',{sensitivity:'base',numeric:true});
const resolve=id=>projects.find(p=>p.id===id);
function pathFor(p){return '#/'+p.room+'/'+encodeURIComponent(p.id);}
function searchable(p){return [p.name,p.category,p.description,p.id,p.repo?.split('/').pop(),p.fork?'fork':'',p.site?'live site':'',p.repo?'github':''].join(' ').toLowerCase().normalize('NFKD');}
function findPage(){
  const d=el('section','find-page'), head=el('h1',null,'Find a project');d.append(link('All collections','#/','back'),head);
  const label=el('label','find-form','Search by name, topic or category');
  const input=el('input','find-input');input.type='search';input.name='q';input.autocomplete='off';input.placeholder='Try “racing” or “local-first”';input.value=searchValue;label.append(input);d.append(label);
  const status=el('p','find-summary');status.setAttribute('role','status');const ui=el('ul','results');d.append(status,ui);
  const items=[...projects].sort((a,b)=>Number(!!a.fork)-Number(!!b.fork)||collator.compare(a.name,b.name));
  const fill=()=>{const terms=input.value.trim().toLowerCase().normalize('NFKD').split(/\s+/).filter(Boolean); const found=items.filter(p=>terms.every(q=>searchable(p).includes(q)));status.textContent=found.length?found.length+' '+(found.length===1?'project':'projects'):'No projects match. Try a different word.';ui.replaceChildren(...found.map(p=>{const li=el('li','result'),left=el('div');left.append(link(p.name,pathFor(p),'result-title'),el('small','result-kind',p.category+(p.fork?' · Fork':'')+(p.repo?'':' · Site only')));li.append(left,actions(p));return li;}));};
  input.oninput=()=>{searchValue=input.value;fill()};fill();indexRender=input;return d;
}
function pickProject(id){const p=resolve(id);if(p){shouldFocus=true;navigate(pathFor(p));}}
function getState(){try{const [room,key]=location.hash.replace(/^#\/?/,'').split('/');return [room??'',key?decodeURIComponent(key):''];}catch{return ['',''];}}
function preservePosition(key){previousScroll.set(key,window.scrollY);}
function render({first=false}={}){
  const [key,id]=getState();const route=own(rooms,key)||key==='find'?key:'';const concrete=route+':'+id;const prior=previousRoute;
  if(!first&&previousProject)preservePosition(previousProject);
  cleanup?.();cleanup=null;indexRender=null;app.replaceChildren();app.dataset.view=route||'home';document.body.dataset.view=route||'home';
  if(route==='find'){app.append(findPage());document.title='Find a project · The Project House';}
  else if(!route){app.append(home.cloneNode(true));cleanup=wirePress(app);document.title='The Project House · @benclawbot';}
  else{
    const preferred=priority[route]??[];const rank=id=>preferred.includes(id)?preferred.indexOf(id):preferred.length;
    const list=projects.filter(x=>x.room===route).sort((a,b)=>rank(a.id)-rank(b.id)||collator.compare(a.name,b.name));
    const selected=list.find(x=>x.id===id)||list.find(x=>x.id===rooms[route][2])||list[0]||null;
    app.append(roomNav(route));const section=el('div','room-content'+(prior!==route?' room-enter':''));app.append(section);
    const props={room:route,projects:list,selected,select:pickProject,actions,art};
    cleanup=(route==='games'||route==='creative'?renderStudio:renderLab)(section,props);
    if(typeof cleanup!=='function')cleanup=null;
    document.title=(selected?.name||rooms[route][0])+' · The Project House';
  }
  previousRoute=route;previousProject=concrete;
  if(!first){let top=shouldFocus?0:(previousScroll.get(concrete)??0);window.scrollTo({top,behavior:'instant'});if(shouldFocus){const focus=indexRender??(route&&id?(app.querySelector('h2[tabindex]')??app.querySelector('h1[tabindex]')):null)??app;focus.focus({preventScroll:true});}}
  shouldFocus=false;
}
history.scrollRestoration='manual';
window.addEventListener('hashchange',()=>render());
render({first:true});
