(() => {
  'use strict';

  // All content and navigation are usable before JavaScript is available.
  const menu = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#site-navigation');
  if (menu && navigation) {
    document.documentElement.classList.add('js');
    menu.hidden = false;
    const setMenu = (open) => {
      menu.setAttribute('aria-expanded', String(open));
      navigation.classList.toggle('is-open', open);
      menu.querySelector('span').textContent = open ? '−' : '+';
    };
    menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
    navigation.addEventListener('click', (event) => {
      if (event.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menu.focus();
      }
    });
    window.matchMedia('(min-width: 641px)').addEventListener('change', () => setMenu(false));
  }

  const previewControls = document.querySelector('.preview-controls');
  if (previewControls) {
    previewControls.hidden = false;
    previewControls.addEventListener('click', (event) => {
      const selected = event.target.closest('[data-preview]');
      if (!selected) return;
      previewControls.querySelectorAll('button').forEach((button) => {
        const active = button === selected;
        button.setAttribute('aria-pressed', String(active));
        document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
      });
    });
  }

  const filterBar = document.querySelector('.filter-bar');
  const cards = Array.from(document.querySelectorAll('.library-card'));
  const status = document.querySelector('#filter-status');
  const pauseMedia = (container) => container.querySelectorAll('video').forEach((video) => video.pause());
  const setFilter = (category) => {
    let count = 0;
    cards.forEach((card) => {
      card.hidden = category !== 'all' && card.dataset.category !== category;
      if (card.hidden) pauseMedia(card);
      else count += 1;
    });
    document.querySelectorAll('[data-filter]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.filter === category));
    });
    if (status) status.textContent = `${count} project${count === 1 ? '' : 's'}`;
  };
  if (filterBar) {
    filterBar.hidden = false;
    filterBar.addEventListener('click', (event) => {
      const button = event.target.closest('[data-filter]');
      if (button) setFilter(button.dataset.filter);
    });
  }

  // Existing project permalinks keep working even after a visitor filters the library.
  const revealHash = () => {
    let id;
    try { id = decodeURIComponent(window.location.hash.slice(1)); }
    catch { return; }
    const target = document.getElementById(id);
    if (target && target.hidden && target.matches('.library-card')) {
      setFilter('all');
      target.scrollIntoView({ block: 'start' });
    }
  };
  window.addEventListener('hashchange', revealHash);
  revealHash();

  // Highlight the navigation link for the section currently in view.
  if (navigation && 'IntersectionObserver' in window) {
    const links = new Map();
    navigation.querySelectorAll('a[href^="#"]:not(.nav-contact)').forEach((link) => {
      const section = document.getElementById(link.getAttribute('href').slice(1));
      if (section) links.set(section, link);
    });
    const visible = new Set();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      });
      const current = Array.from(links.keys()).find((section) => visible.has(section));
      links.forEach((link, section) => link.classList.toggle('is-active', section === current));
    }, { rootMargin: '-35% 0px -55% 0px' });
    links.forEach((_, section) => observer.observe(section));
  }

  // No autoplay: demos are visitor-controlled, and hidden media stops playing.
  document.querySelectorAll('details').forEach((details) => {
    details.addEventListener('toggle', () => {
      if (!details.open) pauseMedia(details);
    });
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseMedia(document);
  });
})();
