(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const root = document.documentElement;
  const nav = $('#navigation');
  const toggle = $('#toggle');
  const locale = $('#language');
  const copy = $('#copy-email');
  const notice = $('#notice');
  const title = document.title;
  const params = new URLSearchParams(location.search);
  let english = params.get('lang') === 'en';
  root.classList.add('js');

  // Retain Korean text and its explicit line breaks when switching languages.
  const labels = all('[data-en]').map(el => [el, Array.from(el.childNodes)]);
  const attributes = ['label', 'alt'].flatMap(field => {
    const name = field === 'label' ? 'aria-label' : field;
    return all('[data-' + field + ']').map(el => [el, name, el.getAttribute(name), el.dataset[field]]);
  });
  function translate() {
    root.lang = english ? 'en' : 'ko';
    document.title = english ? 'Chanwoo Kim | Robotics Engineer · SWAN Robotics' : title;
    labels.forEach(([el, nodes]) => {
      if (english) el.textContent = el.dataset.en;
      else el.replaceChildren(...nodes);
    });
    attributes.forEach(([el, name, ko, en]) => el.setAttribute(name, english ? en : ko));
    notice.textContent = '';
  }
  locale.hidden = false;
  if (english) translate();
  locale.addEventListener('click', () => {
    english = !english;
    translate();
    if (/^https?:$/.test(location.protocol)) {
      const url = new URL(location.href);
      if (english) url.searchParams.set('lang', 'en');
      else url.searchParams.delete('lang');
      history.replaceState(null, '', url);
    }
  });

  function menu(open) {
    nav.classList.toggle('expanded', open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.hidden = false;
  toggle.addEventListener('click', () => menu(!nav.classList.contains('expanded')));
  nav.addEventListener('click', () => menu(false));
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target) && !nav.contains(event.target)) menu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('expanded')) {
      menu(false);
      toggle.focus();
    }
  });
  $('header').addEventListener('focusout', event => {
    if (event.relatedTarget && !$('header').contains(event.relatedTarget)) menu(false);
  });
  const links = all('nav a').map(link => [link, $(link.hash)]);
  function highlight() {
    let selected;
    for (const [link, section] of links) {
      if (section.getBoundingClientRect().top <= innerHeight * 0.35) selected = link;
    }
    if (innerHeight + scrollY >= root.scrollHeight - 3) selected = links.at(-1)[0];
    for (const [link] of links) {
      if (link === selected) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  window.addEventListener('scroll', highlight, {passive:true});
  window.addEventListener('resize', () => { menu(false); highlight(); });
  highlight();

  const views = all('.views img');
  let index = 0;
  function rotate(offset) {
    index = (index + offset + views.length) % views.length;
    views.forEach((view, i) => {
      view.classList.toggle('current', index === i);
      view.setAttribute('aria-hidden', String(index !== i));
    });
    $('.count b').textContent = String(index + 1).padStart(2, '0');
  }
  $('.angles').hidden = false;
  $('#prev').addEventListener('click', () => rotate(-1));
  $('#next').addEventListener('click', () => rotate(1));
  $('.angles').addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      rotate(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  let start;
  $('.views').addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  $('.views').addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(38, Math.abs(dy) * 1.5)) rotate(dx < 0 ? 1 : -1);
    start = null;
  }, {passive:true});

  let timer;
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    const email = $('.email');
    try {
      await navigator.clipboard.writeText(email.textContent);
      notice.textContent = english ? 'Email copied.' : '이메일 주소를 복사했습니다.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(email.firstChild);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      notice.textContent = english ? 'Copy the selected email address.' : '선택한 이메일 주소를 복사해 주세요.';
    }
    clearTimeout(timer);
    timer = setTimeout(() => { notice.textContent = ''; }, 4000);
  });
})();
