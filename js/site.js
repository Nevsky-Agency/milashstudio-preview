(function () {
  'use strict';

  // 1. Mobile Drawer
  const drawer = document.querySelector('[data-drawer]');
  const overlay = document.querySelector('[data-drawer-overlay]');
  function openDrawer() {
    if (!drawer || !overlay) return;
    drawer.classList.add('open');
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeDrawer() {
    if (!drawer || !overlay) return;
    drawer.classList.remove('open');
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }
  document.querySelectorAll('[data-open-drawer]').forEach((btn) => btn.addEventListener('click', openDrawer));
  document.querySelectorAll('[data-close-drawer]').forEach((btn) => btn.addEventListener('click', closeDrawer));
  if (overlay) overlay.addEventListener('click', closeDrawer);

  // 2. Booking Modal
  const modal = document.getElementById('booking-modal');
  const modalTitle = document.getElementById('booking-modal-title');
  const modalImg = document.getElementById('booking-modal-img');
  const modalService = document.getElementById('booking-modal-service');
  const modalForm = document.getElementById('booking-modal-form');

  function openModal(variant, title, service) {
    if (!modal) return;
    if (modalTitle && title) modalTitle.textContent = title;
    if (modalImg) {
      if (variant === 'lpg') modalImg.src = modal.dataset.lpgImage || modal.dataset.defaultImage;
      else if (variant === 'nybox') modalImg.src = modal.dataset.nyboxImage || modal.dataset.defaultImage;
      else modalImg.src = modal.dataset.defaultImage;
    }
    if (modalService && service) {
      let found = false;
      for (const opt of modalService.options) {
        if (opt.value.toLowerCase() === service.toLowerCase()) {
          modalService.value = opt.value;
          found = true;
          break;
        }
      }
      if (!found) {
        const extra = document.createElement('option');
        extra.value = service;
        extra.textContent = service;
        extra.dataset.tempOption = '1';
        modalService.querySelectorAll('[data-temp-option]').forEach((o) => o.remove());
        modalService.insertBefore(extra, modalService.firstChild);
        modalService.value = service;
      }
    }
    if (modalForm) {
      const status = modalForm.querySelector('[data-form-status]');
      if (status) {
        status.textContent = '';
        status.className = 'form-status';
      }
    }
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-modal]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      openModal(
        trigger.dataset.openModal || 'default',
        trigger.dataset.modalTitle || 'Запишем вас на удобное время',
        trigger.dataset.modalService || ''
      );
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => btn.addEventListener('click', closeModal));
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      closeDrawer();
    }
  });

  // 3. Phone Mask (+7 (XXX) XXX-XX-XX)
  function formatRuPhone(raw) {
    let digits = raw.replace(/\D/g, '');
    if (!digits) return '';
    if (digits[0] === '8') digits = '7' + digits.slice(1);
    if (digits[0] !== '7') digits = '7' + digits;
    digits = digits.slice(0, 11);
    let out = '+7';
    if (digits.length > 1) out += ' (' + digits.slice(1, 4);
    if (digits.length >= 4) out += ') ' + digits.slice(4, 7);
    if (digits.length >= 7) out += '-' + digits.slice(7, 9);
    if (digits.length >= 9) out += '-' + digits.slice(9, 11);
    return out;
  }

  document.querySelectorAll('[data-phone-mask]').forEach((input) => {
    // In the studio design the country code is already visible next to the input.
    if (input.closest('.t-input-phonemask__wrap')) {
      input.addEventListener('input', () => {
        const digits = input.value.replace(/\D/g, '');
        input.value = digits ? formatRuPhone(digits.length > 10 ? digits : '7' + digits).slice(3) : '';
      });
      return;
    }
    input.addEventListener('input', () => {
      input.value = formatRuPhone(input.value);
    });
    input.addEventListener('focus', () => {
      if (!input.value) input.value = '+7 (';
    });
    input.addEventListener('blur', () => {
      if (input.value === '+7 (' || input.value === '+7') input.value = '';
    });
  });

  document.addEventListener('submit', event => {
    event.preventDefault();
    const status = event.target.querySelector('[data-form-status]');
    if (status) status.textContent = 'Демонстрационная версия. Отправка заявок отключена.';
  });
  // 5. FAQ Accordions
  document.querySelectorAll('[data-faq-trigger]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('[data-faq-item]');
      if (!item) return;
      const isOpen = item.classList.contains('open');
      item.classList.toggle('open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
    });
  });

  // 6. Horizontal Sliders
  document.querySelectorAll('[data-slider-prev]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const track = document.getElementById(btn.dataset.sliderPrev);
      if (track) track.scrollBy({ left: -360, behavior: 'smooth' });
    });
  });
  document.querySelectorAll('[data-slider-next]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const track = document.getElementById(btn.dataset.sliderNext);
      if (track) track.scrollBy({ left: 360, behavior: 'smooth' });
    });
  });

  // 7. Interactive Tabs (Prices on /lazer, Procedures on /contraindications)
  function switchTab(group, targetId) {
    document.querySelectorAll(`[data-tab-group="${group}"]`).forEach((btn) => {
      const active = btn.dataset.tabTarget === targetId;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll(`[data-tab-panel="${group}"]`).forEach((panel) => {
      panel.classList.toggle('active', panel.dataset.tabId === targetId);
    });
    const sel = document.querySelector(`[data-tab-select="${group}"]`);
    if (sel && sel.value !== targetId) sel.value = targetId;
  }

  document.querySelectorAll('[data-tab-group]').forEach((btn) => {
    btn.addEventListener('click', () => {
      switchTab(btn.dataset.tabGroup, btn.dataset.tabTarget);
    });
  });

  document.querySelectorAll('[data-tab-select]').forEach((sel) => {
    sel.addEventListener('change', () => {
      switchTab(sel.dataset.tabSelect, sel.value);
    });
  });

  // 8. Blog Category Filter
  const filterBtns = document.querySelectorAll('[data-blog-filter]');
  if (filterBtns.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.blogFilter;
        filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
        document.querySelectorAll('[data-blog-category]').forEach((card) => {
          const match = cat === 'all' || card.dataset.blogCategory === cat;
          card.classList.toggle('hidden', !match);
        });
      });
    });
  }

  // 9. Cookie Consent Banner
  const cookieBanner = document.getElementById('cookie-banner');
  const cookieAccept = document.getElementById('cookie-accept');
  if (cookieBanner && !localStorage.getItem('milash_cookie_ok')) {
    cookieBanner.classList.remove('hidden');
  }
  if (cookieAccept && cookieBanner) {
    cookieAccept.addEventListener('click', () => {
      localStorage.setItem('milash_cookie_ok', '1');
      cookieBanner.classList.add('hidden');
    });
  }
})();
