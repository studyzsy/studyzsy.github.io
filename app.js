(() => {
  const root = document.documentElement;
  const languageButton = document.querySelector('#language-toggle');
  const search = document.querySelector('#publication-search');
  const papers = [...document.querySelectorAll('.publication')];
  const filters = [...document.querySelectorAll('.filter')];
  const resultCount = document.querySelector('#result-count');
  const emptyState = document.querySelector('#empty-state');
  const copyButton = document.querySelector('#copy-email');
  const menuButton = document.querySelector('#menu-toggle');
  const mobileNav = document.querySelector('#mobile-nav');
  let filter = 'all';
  let language = 'en';
  function applyFilters() {
    const query = search.value.trim().toLocaleLowerCase();
    let count = 0;
    papers.forEach(paper => {
      const matchesType = filter === 'all' || (filter === 'selected' ? paper.dataset.selected === 'true' : paper.dataset.type === filter);
      const visible = matchesType && paper.textContent.toLocaleLowerCase().includes(query);
      paper.hidden = !visible;
      if (visible) count++;
    });
    filters.forEach(button => {
      const active = button.dataset.filter === filter;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    emptyState.hidden = count !== 0;
    resultCount.textContent = language === 'en' ? `${count} publications shown` : `显示 ${count} 篇论文`;
  }
  function setLanguage(next) {
    language = next === 'zh' ? 'zh' : 'en';
    root.dataset.language = language;
    root.lang = language === 'zh' ? 'zh-CN' : 'en';
    languageButton.textContent = language === 'en' ? '中文' : 'EN';
    languageButton.setAttribute('aria-label', language === 'en' ? '切换为中文' : 'Switch to English');
    search.placeholder = language === 'en' ? 'Search papers…' : '搜索论文…';
    const copyLabel = language === 'en' ? 'Copy email address' : '复制邮箱地址';
    copyButton.setAttribute('aria-label', copyLabel);
    copyButton.title = copyLabel;
    menuButton.setAttribute('aria-label', language === 'en' ? 'Toggle navigation' : '展开或收起导航');
    document.querySelector('#copy-status').textContent = '';
    try { localStorage.setItem('shuyue-home-language', language); } catch {}
    applyFilters();
  }
  try { language = localStorage.getItem('shuyue-home-language') || 'en'; } catch {}
  setLanguage(language);
  languageButton.addEventListener('click', () => setLanguage(language === 'en' ? 'zh' : 'en'));
  filters.forEach(button => button.addEventListener('click', () => { filter = button.dataset.filter; applyFilters(); }));
  search.addEventListener('input', applyFilters);
  document.querySelector('#reset-search').addEventListener('click', () => {filter='all'; search.value=''; applyFilters(); search.focus();});
  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!open));
    mobileNav.hidden = open;
  });
  function closeMenu() { mobileNav.hidden = true; menuButton.setAttribute('aria-expanded','false'); }
  mobileNav.addEventListener('click', event => {if(event.target.closest('a')) closeMenu();});
  document.addEventListener('keydown', event => { if(event.key === 'Escape' && !mobileNav.hidden) {closeMenu(); menuButton.focus();} });
  window.matchMedia('(min-width: 761px)').addEventListener('change', event => {if(event.matches) closeMenu();});
  copyButton.addEventListener('click', async () => {
    const status = document.querySelector('#copy-status');
    try {
      await navigator.clipboard.writeText(copyButton.dataset.email);
      status.textContent = language === 'en' ? 'Email address copied.' : '邮箱地址已复制。';
    } catch {
      status.textContent = language === 'en' ? 'Please select and copy the email address above.' : '请选中上方邮箱地址进行复制。';
    }
  });
  const portrait = document.querySelector('.portrait-wrap img');
  portrait.addEventListener('error', () => {portrait.hidden = true;});
  if (portrait.complete && !portrait.naturalWidth) portrait.hidden = true;
  function revealLinkedPaper() {
    if (!location.hash.startsWith('#paper-')) return;
    const target = document.getElementById(location.hash.slice(1));
    if(target && target.hidden) {
      filter='all';search.value='';applyFilters();
      requestAnimationFrame(() => target.scrollIntoView({block:'start'}));
    }
  }
  document.addEventListener('click', event => {
    const anchor = event.target.closest('a[href^="#paper-"]');
    if(anchor) { filter='all';search.value='';applyFilters(); }
  });
  window.addEventListener('hashchange', revealLinkedPaper);
  revealLinkedPaper();
  const navLinks = [...document.querySelectorAll('.desktop-nav a, .mobile-nav a')];
  const sections = ['about','research','publications','education','contact'].map(id => document.getElementById(id));
  function updateNav() {
    let active=sections[0].id;
    sections.forEach(section => {if(section.getBoundingClientRect().top <= 160) active=section.id;});
    navLinks.forEach(link => {if(link.hash === `#${active}`) link.setAttribute('aria-current','location'); else link.removeAttribute('aria-current');});
  }
  let ticking=false;
  window.addEventListener('scroll', () => {if(!ticking){requestAnimationFrame(()=>{updateNav();ticking=false;});ticking=true;}},{passive:true});
  updateNav();
})();
