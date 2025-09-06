
const $ = (s,el=document)=>el.querySelector(s);
const $$ = (s,el=document)=>Array.from(el.querySelectorAll(s));

const Store = {
  get(k,def){ try{return JSON.parse(localStorage.getItem(k))??def}catch(e){return def} },
  set(k,v){ localStorage.setItem(k, JSON.stringify(v)); }
};

// Seed data
(function seed(){
  if(Store.get('items',[]).length) return;
  const items=[
    {id:1,t:'Vintage Treasures',price:25,cat:'Furniture',img:'assets/p1.svg'},
    {id:2,t:'Glass Jars',price:5,cat:'Home',img:'assets/p2.svg'},
    {id:3,t:'Organic Cotton',price:12,cat:'Apparel',img:'assets/p3.svg'},
    {id:4,t:'Energy Saver Bulb',price:6,cat:'Electronics',img:'assets/p4.svg'},
    {id:5,t:'Recycled Glass',price:9,cat:'Accessories',img:'assets/p5.svg'},
    {id:6,t:'Wooden Blocks',price:8,cat:'Toys',img:'assets/p6.svg'},
  ];
  Store.set('items', items);
  Store.set('cart', []);
})();

const Router = {
  go(to){ location.hash = '#/'+to; },
  init(){ window.addEventListener('hashchange', Router.render); Router.render(); }
};

function topbar(title, rightIcon=null, rightAction=null, back=false){
  const r = rightIcon ? `<button class="iconbtn" id="right" style="background:none;border:0"><img src="${rightIcon}" class="icon"/></button>` : '';
  const b = back ? `<button class="iconbtn" id="back" style="background:none;border:0"><img src="assets/back.svg" class="icon"/></button>` : '';
  return `<div class="topbar">${b}<div class="title">${title}</div><div class="spacer"></div>${r}</div>`;
}
function nav(active='home'){
  const cartCount = Store.get('cart',[]).length;
  return `<div class="nav">
    <div class="tab ${active==='home'?'active':''}" data-tab="home"><img src="assets/home.svg" class="icon"><div>Home</div></div>
    <div class="tab ${active==='grid'?'active':''}" data-tab="grid"><img src="assets/grid.svg" class="icon"><div>Categories</div></div>
    <div class="tab ${active==='fav'?'active':''}" data-tab="fav"><img src="assets/heart.svg" class="icon"><div>Saved</div></div>
    <div class="tab ${active==='cart'?'active':''} badge" data-count="${cartCount||''}" data-tab="cart"><img src="assets/cart.svg" class="icon"><div>Cart</div></div>
    <div class="tab ${active==='user'?'active':''}" data-tab="user"><img src="assets/user.svg" class="icon"><div>Profile</div></div>
  </div>`;
}
function mount(html){
  const s = document.getElementById('screen');
  s.innerHTML = html;
  const tabs = $$('.tab', s);
  if(tabs.length){
    tabs.forEach(t=> t.onclick = ()=>{
      const k = t.dataset.tab;
      if(k==='home') Router.go('home');
      if(k==='grid') Router.go('categories');
      if(k==='fav') Router.go('saved');
      if(k==='cart') Router.go('cart');
      if(k==='user') Router.go('profile');
    });
  }
  $('#back')?.addEventListener('click', ()=> history.back());
  $('#right')?.addEventListener('click', ()=>{
    if($('#right').dataset.action==='editHero'){ alert('Edit banner clicked (demo)'); }
  });
}

// VIEWS
const Views = {
  onboarding(){
    mount(`
      ${topbar('', null, null, false)}
      <div class="wrap">
        <div class="h1">EcoFinds</div>
        <p class="p">Discover sustainable second-hand treasures.</p>
      </div>
      <div class="hero"><img src="assets/onboard.svg" alt=""></div>
      <div class="wrap">
        <button class="btn mt-16" id="start">Get started</button>
      </div>
      ${nav('home')}
    `);
    $('#start').onclick = ()=> Router.go('choose');
  },
  choose(){
    const cats = ['Home','Electron','Books','Clothing','Toys','Fu','Outdoor gear','Sporting','Craf','Art','Kitchenware','Garden','Eco-','Sustainable'];
    mount(`
      ${topbar('', null, null, true)}
      <div class="wrap">
        <div class="h1">Choose your categories:</div>
        <p class="small">*select one or more</p>
        <div class="chips mt-12" id="chips">${cats.map(c=>`<div class="chip">${c}</div>`).join('')}</div>
        <div class="mt-24"><button class="btn" id="next">Next</button></div>
      </div>
      ${nav('home')}
    `);
    $('#chips').addEventListener('click', (e)=>{
      if(e.target.classList.contains('chip')) e.target.classList.toggle('active');
    });
    $('#next').onclick = ()=> Router.go('home');
  },
  home(){
    const items = Store.get('items',[]);
    mount(`
      ${topbar('SUSTAINABLE CHOICES', 'assets/edit.svg', null, false)}
      <div class="wrap">
        <div class="search"><img src="assets/filter.svg" class="icon"><input id="q" placeholder="Search on EcoFinds"></div>
        <div class="mt-16"><div class="small">New on EcoFinds</div></div>
        <div class="grid mt-8" id="grid"></div>
      </div>
      ${nav('home')}
    `);
    const render=()=>{
      const q = $('#q').value.toLowerCase();
      const filtered = items.filter(i => i.t.toLowerCase().includes(q));
      const g = $('#grid'); g.innerHTML='';
      filtered.forEach(i=>{
        const el = document.createElement('div');
        el.className='card';
        el.innerHTML = `
          <div class="img"><img src="${i.img}"/></div>
          <div class="meta">
            <div class="t">${i.t}</div>
            <div class="p"><span class="price">$${i.price.toFixed(2)}</span>
            <button class="btn green" style="padding:8px 10px; font-size:12px">Add</button></div>
          </div>`;
        el.querySelector('.btn').onclick = ()=>{
          const cart = Store.get('cart',[]);
          if(!cart.find(x=>x.id===i.id)){ cart.push(i); Store.set('cart',cart); }
          Router.go('cart');
        };
        g.appendChild(el);
      });
    };
    $('#q').oninput = render;
    render();
  },
  categories(){
    const all = ['Eco Beauty','Batteries','Vehicles','Gifts','Gardening','Kitchenware','Apparel','Footwear','Books','Toys','Home','Electronics','Furniture','Decor'];
    mount(`
      ${topbar('Categories', null, null, true)}
      <div class="wrap">
        <div class="chips" id="chips">${all.map(c=>`<div class="chip">${c}</div>`).join('')}</div>
        <hr class="sep"/>
        <div class="list" id="list"></div>
      </div>
      ${nav('grid')}
    `);
    const list = $('#list');
    all.forEach(c=>{
      const row = document.createElement('div');
      row.className='row';
      row.innerHTML = `<div class="l"><img src="assets/grid.svg" class="icon"><strong>${c}</strong></div><img src="assets.chev.svg" class="icon">`;
      row.onclick = ()=> Router.go('home');
      list.appendChild(row);
    });
  },
  cart(){
    const items = Store.get('cart',[]);
    mount(`
      ${topbar('Eco Checkout', null, null, true)}
      <div class="wrap">
        <div class="small">Delivery options available</div>
        <hr class="sep"/>
        <div class="list" id="cart"></div>
        <hr class="sep"/>
        <button class="btn" id="pay">Pay $${items.reduce((s,i)=>s+i.price,0).toFixed(2)}</button>
      </div>
      ${nav('cart')}
    `);
    const c = $('#cart');
    if(!items.length){ c.innerHTML = '<div class="small">Cart is empty.</div>'; }
    items.forEach(i=>{
      const row = document.createElement('div');
      row.className='row';
      row.innerHTML = `<div class="l"><img src="${i.img}" style="width:48px;height:48px;border-radius:8px;border:1px solid var(--line)"><div><div><strong>${i.t}</strong></div><div class="small">$${i.price.toFixed(2)}</div></div></div><button class="btn" style="padding:8px 12px" data-id="${i.id}">Remove</button>`;
      c.appendChild(row);
    });
    c.addEventListener('click', (e)=>{
      if(e.target.dataset.id){
        const id = Number(e.target.dataset.id);
        const left = Store.get('cart',[]).filter(x=>x.id!=id);
        Store.set('cart', left); Router.go('cart');
      }
    });
    $('#pay').onclick = ()=>{ alert('Payment successful (demo)'); Store.set('cart', []); Router.go('home'); };
  },
  profile(){
    mount(`
      ${topbar('Profile', null, null, true)}
      <div class="wrap">
        <div class="list">
          <div class="row"><div class="l"><img src="assets/user.svg" class="icon"><div>My Listings</div></div><div class="small">›</div></div>
          <div class="row"><div class="l"><img src="assets/user.svg" class="icon"><div>My Purchases</div></div><div class="small">›</div></div>
          <div class="row"><div class="l"><img src="assets/user.svg" class="icon"><div>Profile Settings</div></div><div class="small">›</div></div>
          <div class="row"><div class="l"><img src="assets/user.svg" class="icon"><div>Environmental Impact</div></div><div class="small">›</div></div>
          <div class="row"><div class="l"><img src="assets/user.svg" class="icon"><div>Log out</div></div></div>
        </div>
      </div>
      ${nav('user')}
    `);
  },
  saved(){
    mount(`${topbar('Saved', null, null, true)}<div class="wrap"><p class="small">No saved items.</p></div>${nav('fav')}`);
  }
};

Router.render = function(){
  const [,path] = location.hash.split('/');
  const map = {
    '': Views.onboarding,
    'onboard': Views.onboarding,
    'choose': Views.choose,
    'home': Views.home,
    'categories': Views.categories,
    'cart': Views.cart,
    'profile': Views.profile,
    'saved': Views.saved
  };
  (map[path||'onboard']||Views.onboarding)();
};

Router.init();
