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
  const update = () => {
    const lang = ru ? 'ru' : 'en';
    document.documentElement.lang = lang;
    document.title = ru ? 'Vansign — лента и личные сообщения' : 'Vansign — Posts and private messages';
    for (const entry of entries) entry.el[entry.key] = ru ? entry.ru : entry.en;
    button.textContent = ru ? 'English' : 'Русский';
    button.lang = ru ? 'en' : 'ru';
    button.hidden = false;
    for (const link of document.querySelectorAll('a[href^="https://vansign.pages.dev/"]')) {
      link.href = 'https://vansign.pages.dev/' + (ru ? '?lang=ru' : '');
    }
  };
  update();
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
