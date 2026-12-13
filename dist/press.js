// The website never embeds a mockup. The book photographs are unlettered;
// all labels, previews and routes here are ordinary accessible HTML.
const exhibits = {
  ai: {title:'AI & developer tools', short:'AI & developer tools', file:'press-ai.webp'},
  games: {title:'Games & simulations', short:'Games & simulations', file:'press-games.webp'},
  creative: {title:'Creative tools', short:'Creative tools', file:'press-creative.webp'},
  research: {title:'Markets & research', short:'Markets & research', file:'press-research.webp'}
};
const keys=Object.keys(exhibits);
let remembered='creative';
export function wirePress(root) {
  const home=root.querySelector('.press');
  if (!home) return;
  const stage=home.querySelector('.press-picture'), label=home.querySelector('.press-selected'),
    go=home.querySelector('.press-go'), next=home.querySelector('.press-next');
  const links=[...home.querySelectorAll('[data-press-room]')];
  const layers=new Map();
  const first=stage.querySelector('img');
  layers.set('creative',first);
  let rendered='creative', requested='creative', version=0;
  const getImg=(key)=>{
    if(layers.has(key))return layers.get(key);
    const image=new Image(1487,1058);
    image.alt=''; image.decoding='async'; image.className='press-art';
    image.src='./assets/'+exhibits[key].file; image.dataset.plate=key;
    stage.append(image); layers.set(key,image); return image;
  };
  const select=async(key)=>{
    if(!Object.hasOwn(exhibits,key))return;
    requested=key;remembered=key;const change=++version;
    home.dataset.preview=key;home.dataset.previewState='loading';
    label.textContent=exhibits[key].short;
    go.href='#/'+key;
    go.setAttribute('aria-label','Open collection: '+exhibits[key].title);
    next.setAttribute('aria-label','Preview next collection after '+exhibits[key].title);
    for(const a of links) {
      if(a.dataset.pressRoom===key)a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    }
    const image=getImg(key);
    if(!(image.complete&&image.naturalWidth)) {
      try{await image.decode()}catch{
        if(change===version)home.dataset.previewState='fallback';
        return;
      }
    }
    if(change!==version||!home.isConnected)return;
    if(rendered!==key){layers.get(rendered)?.classList.remove('is-showing');image.classList.add('is-showing');rendered=key;}
    home.dataset.previewState='ready';
  };
  for (const a of links) {
    a.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')void select(a.dataset.pressRoom)});
    a.addEventListener('focus',()=>void select(a.dataset.pressRoom));
    a.addEventListener('click',()=>{remembered=a.dataset.pressRoom});
  }
  next.addEventListener('click',()=>void select(keys[(keys.indexOf(requested)+1)%keys.length]));
  go.addEventListener('click',()=>{remembered=requested});
  void select(remembered);
}
