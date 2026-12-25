(() => {
  const root = document.documentElement;
  root.dataset.js = '';
  const system = matchMedia('(prefers-color-scheme: dark)');
  let preference;
  try { preference = localStorage.getItem('theme'); } catch { /* storage can be blocked */ }
  const apply = (instant = false) => {
    if (instant) root.dataset.themeSwitching = '';
    root.dataset.theme = preference === 'dark' || (!preference && system.matches) ? 'dark' : 'light';
    if (instant) {
      void root.offsetHeight;
      delete root.dataset.themeSwitching;
    }
  };
  if (!['dark', 'light'].includes(preference)) preference = undefined;
  apply();
  system.addEventListener('change', () => apply(true));
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('.theme');
    if (!button) return;
    const sync = () => button.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
    button.addEventListener('click', () => {
      preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', preference); } catch { /* current page still works */ }
      apply(true);
      sync();
    });
    system.addEventListener('change', sync);
    sync();
  });

  document.addEventListener('DOMContentLoaded', () => {
    const toc = document.querySelector('.toc');
    const toggle = toc?.querySelector('.toc-toggle');
    const nav = toc?.querySelector('.toc-nav');
    if (!toggle || !nav) return;

    const items = [];
    for (const link of nav.querySelectorAll('a[href^="#"]')) {
      const heading = document.getElementById(decodeURIComponent(link.hash.slice(1)));
      if (heading) items.push({ heading, link });
    }
    let current = items[0]?.link;

    const keepLinkVisible = (link) => {
      if (!link || nav.inert || nav.scrollHeight <= nav.clientHeight) return;
      const navRect = nav.getBoundingClientRect();
      const linkRect = link.getBoundingClientRect();
      const pad = 24;
      if (linkRect.top < navRect.top + pad) {
        nav.scrollTop -= navRect.top + pad - linkRect.top;
      } else if (linkRect.bottom > navRect.bottom - pad) {
        nav.scrollTop += linkRect.bottom - (navRect.bottom - pad);
      }
    };

    const setExpanded = (expanded) => {
      toggle.setAttribute('aria-expanded', String(expanded));
      toggle.setAttribute('aria-label', expanded ? toggle.dataset.collapse : toggle.dataset.expand);
      if (!expanded && nav.contains(document.activeElement)) toggle.focus({ preventScroll: true });
      nav.inert = !expanded;
      nav.setAttribute('aria-hidden', String(!expanded));
      if (expanded) keepLinkVisible(current);
    };
    setExpanded(true);
    toggle.addEventListener('click', () => setExpanded(toggle.getAttribute('aria-expanded') === 'false'));

    if (!current) return;
    current.setAttribute('aria-current', 'location');

    const offset = 104;
    const setCurrent = (next) => {
      if (!next || next === current) return;
      current.removeAttribute('aria-current');
      next.setAttribute('aria-current', 'location');
      current = next;
      keepLinkVisible(current);
    };

    const update = () => {
      if (!toc.getClientRects().length) return;
      const atBottom = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) {
        const last = items[items.length - 1];
        if (last.heading.getBoundingClientRect().top < window.innerHeight) {
          setCurrent(last.link);
          return;
        }
      }
      let active = items[0].link;
      for (const item of items) {
        if (item.heading.getBoundingClientRect().top <= offset) active = item.link;
        else break;
      }
      setCurrent(active);
    };

    let ticking = false;
    const schedule = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        update();
      });
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    window.addEventListener('hashchange', schedule);
    update();
  });
})();
