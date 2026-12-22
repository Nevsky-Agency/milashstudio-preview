const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const loader = document.getElementById('preloader');
if (loader) {
  loader.addEventListener('animationend', () => loader.remove(), { once: true });
  // The fallback also covers pages opened with animations disabled.
  setTimeout(() => loader.remove(), 1400);
}

function fadeOut(element, duration) {
  if (reduceMotion.matches) {
    element.style.display = 'none';
    return;
  }
  const animation = element.animate([{ opacity: 1 }, { opacity: 0 }], { duration });
  animation.onfinish = () => { element.style.display = 'none'; };
}

function updateScale() {
  const width = document.documentElement.clientWidth;
  document.body.style.setProperty('--wide-zoom', +(width / 360).toFixed(3));
  document.body.style.setProperty('--zoom', width < 640 ? +(width / (width < 480 ? 320 : 480)).toFixed(3) : 1);
}
updateScale();
window.addEventListener('resize', updateScale);

const drawer = document.querySelector('.t450');
const shade = document.querySelector('.t450__overlay');
const services = document.querySelector('.t794__tm-link');
const submenu = document.querySelector('.t794__tooltip-menu');
let popup;
let opener;
let closeTimer;
let openTimer;

function hideMenu() {
  if (services.classList.contains('t794__tm-link_active')) fadeOut(submenu, 200);
  services.classList.remove('t794__tm-link_active');
  services.setAttribute('aria-expanded', 'false');
}

function showMenu() {
  clearTimeout(closeTimer);
  if (services.classList.contains('t794__tm-link_active')) return;
  submenu.getAnimations().forEach(a => a.cancel());
  const rect = services.getBoundingClientRect();
  Object.assign(submenu.style, {
    display: 'block', opacity: '1', position: 'fixed', top: rect.bottom + 25 + 'px',
    left: rect.left + rect.width / 2 + 'px', transform: 'translateX(-50%)',
  });
  if (!reduceMotion.matches) submenu.animate([{opacity: 0}, {opacity: 1}], {duration: 200});
  services.classList.add('t794__tm-link_active');
  services.setAttribute('aria-expanded', 'true');
}

for (const el of [services, submenu]) {
  el.addEventListener('mouseenter', showMenu);
  el.addEventListener('mouseleave', () => { closeTimer = setTimeout(hideMenu, 250); });
}

function closePanels() {
  hideMenu();
  for (const el of [drawer, shade]) el.classList.remove('t450__menu_show');
  if (popup) {
    clearTimeout(openTimer);
    const closing = popup;
    closing.classList.add('is-closing');
    closing.classList.remove('t-popup_show');
    popup = null;
    setTimeout(() => {
      if (closing !== popup) {
        closing.style.display = 'none';
        closing.classList.remove('is-closing');
      }
    }, reduceMotion.matches ? 0 : 300);
  }
  document.body.style.overflow = '';
  opener?.focus({ preventScroll: true });
  opener = null;
}

document.addEventListener('click', event => {
  const target = event.target;
  const link = target.closest('a');
  const hash = link?.getAttribute('href');
  if (hash === '#submenu:more') {
    event.preventDefault();
    showMenu();
    return;
  }
  if (!submenu.contains(target)) hideMenu();
  if (hash === '#menuopen') {
    event.preventDefault();
    opener = link;
    for (const el of [drawer, shade]) el.classList.add('t450__menu_show');
    document.body.style.overflow = 'hidden';
    drawer.querySelector('button').focus();
    return;
  }
  if (target.closest('.t450__close,.t450__overlay,.t450 a,.t-popup__close,.t-popup__bg') ||
      hash === '#closepopup' || target === popup) {
    if (hash === '#closepopup') event.preventDefault();
    closePanels();
    return;
  }
  if (!hash?.startsWith('#')) return;
  const panel = Array.from(document.querySelectorAll('.t-popup')).find(el => el.dataset.tooltipHook === hash);
  if (!panel) return;
  event.preventDefault();
  closePanels();
  opener = link;
  popup = panel;
  popup.classList.remove('is-closing');
  popup.style.display = 'block';
  // The original zero-block form waits 50 ms before fading in.
  if (reduceMotion.matches || !panel.classList.contains('t-popup-transition')) {
    panel.getBoundingClientRect();
    panel.classList.add('t-popup_show');
  } else {
    openTimer = setTimeout(() => panel.classList.add('t-popup_show'), 50);
  }
  document.body.style.overflow = 'hidden';
  popup.focus({ preventScroll: true });
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closePanels();
  if (['Enter', ' '].includes(event.key) && event.target.matches('div[role=button]')) {
    event.preventDefault();
    event.target.click();
  }
});

const cookie = document.querySelector('.t657');
if (cookie) {
  if (localStorage.getItem('milash_cookie_ok')) cookie.remove();
  cookie.querySelectorAll('.t657__btn,.t657__close-button').forEach(el => el.addEventListener('click', () => {
    localStorage.setItem('milash_cookie_ok', '1');
    cookie.remove();
  }));
}

const questions = document.querySelectorAll('.t668__trigger-button');
questions.forEach(button => button.addEventListener('click', () => {
  const expand = button.getAttribute('aria-expanded') !== 'true';
  for (const item of questions) {
    const open = expand && item === button;
    item.setAttribute('aria-expanded', String(open));
    item.closest('.t668__header').classList.toggle('t668__opened', open);
    const answer = document.getElementById(item.getAttribute('aria-controls'));
    if (!open && answer.hidden) continue;
    const start = answer.getBoundingClientRect().height;
    answer.getAnimations().forEach(animation => animation.cancel());
    answer.hidden = false;
    if (reduceMotion.matches) {
      answer.hidden = !open;
      continue;
    }
    const transition = answer.animate([
      { height: start + 'px' },
      { height: (open ? answer.scrollHeight : 0) + 'px' },
    ], { duration: 300, easing: 'ease-in-out' });
    transition.onfinish = () => { answer.hidden = !open; };
  }
}));

const priceTabs = [...document.querySelectorAll('.nlm113-btn')].reverse();
const prices = document.querySelectorAll('section[nlm113tab-id]');
priceTabs.forEach((tab, index) => tab.addEventListener('click', () => {
  priceTabs.forEach((button, i) => {
    button.classList.toggle('nlm113-active-btn713159026', i === index);
    button.classList.toggle('nlm113-notactive-btn713159026', i !== index);
    button.setAttribute('aria-pressed', String(i === index));
    prices[i].classList.toggle('nolimAutoScaleFix113', i !== index);
  });
}));

const procedures = document.querySelectorAll('.t1281__tab');
const select = document.querySelector('.t1281__select');
function selectProcedure(id) {
  for (const tab of procedures) {
    const active = tab.dataset.tabRecIds === id;
    tab.classList.toggle('t1281__tab_active', active);
    tab.classList.toggle('t1281__tab-style2_active', active);
    const button = tab.querySelector('button');
    button.setAttribute('aria-selected', String(active));
    button.tabIndex = active ? 0 : -1;
    document.getElementById('rec' + tab.dataset.tabRecIds).classList.toggle('t1281__off', !active);
  }
  select.value = id;
}
procedures.forEach(tab => tab.addEventListener('click', () => selectProcedure(tab.dataset.tabRecIds)));
select?.addEventListener('change', () => selectProcedure(select.value));

document.querySelectorAll('.scrollbooster-viewport').forEach(track => {
  const heading = track.closest('section').previousElementSibling;
  const arrows = [...heading.querySelectorAll('.tn-elem')].filter(el => /1766670515383000002|1766670506898/.test(el.dataset.elemId));
  const update = () => arrows.forEach(el => {
    const back = el.dataset.elemId === '1766670515383000002';
    el.classList.toggle('hidden_nlm127_arrow', back ? track.scrollLeft < 1 :
      track.scrollLeft >= track.scrollWidth - track.clientWidth - 1);
  });
  let frame;
  arrows.forEach(el => {
    const back = el.dataset.elemId === '1766670515383000002';
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', back ? 'Назад' : 'Вперёд');
    el.tabIndex = 0;
    el.addEventListener('click', () => {
      cancelAnimationFrame(frame);
      const reviews = track.dataset.carousel === 'reviews';
      let step = reviews ? 460 : 420;
      if (innerWidth <= 480) step = reviews ? 380 : 340;
      else if (innerWidth <= 960) step = 360;
      // The original offers strip jumps to the end at tablet landscape widths.
      else if (!reviews && innerWidth <= 1200) step = track.scrollWidth;
      const from = track.scrollLeft;
      const delta = back ? -step : step;
      const start = performance.now();
      function advance(now) {
        const progress = reduceMotion.matches ? 1 : Math.min(1, Math.max(0, now - start) / 300);
        track.scrollLeft = from + delta * (1 - Math.cos(Math.PI * progress)) / 2;
        if (progress < 1) frame = requestAnimationFrame(advance);
      }
      advance(start);
    });
  });
  track.addEventListener('pointerdown', () => cancelAnimationFrame(frame));
  track.addEventListener('scroll', update);
  window.addEventListener('resize', update);
  update();
});

// Keep subsequent sections on whole CSS pixels when scaled cards have fractional heights.
const alignRows = new ResizeObserver(entries => {
  for (const { target } of entries) {
    const height = target.getBoundingClientRect().height;
    target.parentElement.style.marginBottom = Math.round(height) - height + 'px';
  }
});
document.querySelectorAll('.auto-layout').forEach(board => alignRows.observe(board));

const procedureSlider = document.querySelector('.t1281__slider');
if (procedureSlider) {
  const hint = document.querySelector('.t1281__scroll-icon-container');
  const refresh = () => {
    const max = procedureSlider.scrollWidth - procedureSlider.clientWidth;
    hint.style.display = max > 1 ? 'flex' : 'none';
    procedureSlider.classList.toggle('t1281__fade_right', procedureSlider.scrollLeft < max - 1);
    procedureSlider.classList.toggle('t1281__fade_left', procedureSlider.scrollLeft > 1);
  };
  new ResizeObserver(refresh).observe(procedureSlider);
  procedureSlider.addEventListener('scroll', refresh);
  document.fonts.ready.then(refresh);
}
