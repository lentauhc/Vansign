(() => {
  const entries = Array.from(document.querySelectorAll('[data-ru],[data-alt],[data-label]'),el => {
    const key = el.dataset.ru ? 'textContent' : el.dataset.alt ? 'alt' : 'ariaLabel';
    return {el,key,en:el[key],ru:el.dataset.ru || el.dataset.alt || el.dataset.label};
  });
  const button = document.getElementById('language');
  const url = new URL(location.href);
  const explicit = url.searchParams.get('lang');
  let ru = explicit === 'ru';
  if (!explicit) try { ru = localStorage.getItem('vansign.language') === 'ru' } catch {}
  const primary='https://vansign.pages.dev/',backup='https://vansign.netlify.app/';
  const links=Array.from(document.querySelectorAll('a[href="https://vansign.pages.dev/"]'));
  const alt=document.querySelector('a[href="https://vansign.netlify.app/"]');
  let selected=primary;
  const update = () => {
    const lang = ru ? 'ru' : 'en';
    document.documentElement.lang = lang;
    document.title = ru ? 'Vansign — лента и личные сообщения' : 'Vansign — Posts and private messages';
    for (const entry of entries) entry.el[entry.key] = ru ? entry.ru : entry.en;
    button.textContent = ru ? 'English' : 'Русский';
    button.lang = ru ? 'en' : 'ru';
    button.hidden = false;
    const suffix=ru?'?lang=ru':'';
    for (const link of links) link.href=selected+suffix;
    if(alt)alt.href=backup+suffix;
  };
  update();
  async function probe(origin){
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),3500);
    try{
      const res=await fetch(origin+'api/probe',{mode:'cors',cache:'no-store',credentials:'omit',redirect:'error',signal:controller.signal});
      return res.status===200&&res.headers.get('x-vansign-protocol')==='vansign/1'&&(await res.arrayBuffer()).byteLength===24576;
    }catch{return false}finally{clearTimeout(timer)}
  }
  if(location.origin==='https://vansign.sitey.one'){
    let done=false;
    const ready=(async()=>{
      if(!await probe(primary)&&await probe(backup))selected=backup;
      done=true;update();
    })();
    for(const link of links)link.addEventListener('click',async e=>{
      if(done||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      e.preventDefault();await ready;location.assign(link.href)
    });
  }
  button.addEventListener('click', () => {
    ru = !ru;
    try { localStorage.setItem('vansign.language', ru ? 'ru' : 'en') } catch {}
    update();
    if (explicit) {
      url.searchParams.set('lang',ru ? 'ru' : 'en');
      history.replaceState(null,'',url);
    }
  });
})();
