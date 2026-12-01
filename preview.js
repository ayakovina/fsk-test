function initializePreview() {
  const offers = document.querySelector('.hero-month-offers');
  const swiper = offers.querySelector('.swiper');
  const previous = offers.querySelector('.v6-swiper-prev');
  const next = offers.querySelector('.v6-swiper-next');
  const pagination = offers.querySelector('.swiper-pagination');
  pagination.classList.add('preview-pagination');

  function maxScroll() {
    return swiper.scrollWidth - swiper.clientWidth;
  }

  function moveTo(position) {
    swiper.scrollTo({
      left: position,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
  }

  const dots = [0, 1].map(index => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Страница акций ${index + 1}`);
    dot.addEventListener('click', () => moveTo(index * maxScroll()));
    pagination.append(dot);
    return dot;
  });

  function updateCarousel() {
    const end = maxScroll();
    previous.hidden = swiper.scrollLeft < 2;
    next.hidden = swiper.scrollLeft >= end - 2;
    dots.forEach((dot, index) => {
      dot.setAttribute('aria-current', String(index === Number(swiper.scrollLeft > end / 2)));
    });
  }

  previous.setAttribute('aria-label', 'Предыдущие акции');
  next.setAttribute('aria-label', 'Следующие акции');
  previous.addEventListener('click', () => moveTo(0));
  next.addEventListener('click', () => moveTo(maxScroll()));
  swiper.addEventListener('scroll', updateCarousel, { passive: true });
  new ResizeObserver(updateCarousel).observe(swiper);
  updateCarousel();

  const layout = document.querySelector('.v6-layout');
  const menu = document.querySelector('.v6-main-menu');
  const menuInner = menu.querySelector('.menu-container-inner');
  const menuItems = [...menu.querySelectorAll('.menu-item')];
  const submenuByTitle = new Map(
    [...menu.querySelectorAll('.submenu[data-v-dd595e0e]')].map(submenu => [
      submenu.querySelector('.submenu-header-title').textContent.trim(), submenu
    ])
  );

  const moreSubmenu = submenuByTitle.get('О компании').cloneNode(true);
  moreSubmenu.querySelector('.submenu-header-title').textContent = 'Ещё';
  const moreGroup = moreSubmenu.querySelector('.submenu-list-group');
  const services = submenuByTitle.get('Услуги').querySelector('.submenu-list-group');
  moreGroup.prepend(...[...services.children].map(item => item.cloneNode(true)));
  submenuByTitle.get('О компании').after(moreSubmenu);
  submenuByTitle.set('Еще', moreSubmenu);
  submenuByTitle.get('Недвижимость').classList.add('wide');
  menu.querySelector('.more-menu').style.removeProperty('display');

  let activeMenuItem;

  function closeSubmenu() {
    submenuByTitle.forEach(submenu => {
      submenu.classList.remove('opened');
      submenu.inert = true;
    });
    menuInner.classList.remove('_submenu-opened');
    if (activeMenuItem) {
      activeMenuItem.setAttribute('aria-expanded', 'false');
      activeMenuItem.closest('.menu-item-container').classList.remove('opened');
      activeMenuItem = undefined;
    }
  }

  closeSubmenu();

  menuItems.forEach(item => {
    const title = item.textContent.trim();
    if (title === 'Услуги' || title === 'О компании') {
      item.closest('.menu-item-container').classList.add('preview-mobile-only');
    }
    const submenu = submenuByTitle.get(title);
    if (!submenu) return;
    item.setAttribute('aria-expanded', 'false');
    if (item.tagName === 'A') {
      item.setAttribute('role', 'button');
      item.tabIndex = 0;
      item.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          item.click();
        }
      });
    }
    item.addEventListener('click', () => {
      const wasOpen = activeMenuItem === item;
      closeSubmenu();
      if (wasOpen) return;
      activeMenuItem = item;
      submenu.inert = false;
      submenu.classList.add('opened');
      menuInner.classList.add('_submenu-opened');
      item.closest('.menu-item-container').classList.add('opened');
      item.setAttribute('aria-expanded', 'true');
    });
  });

  function setMenu(open) {
    layout.classList.toggle('-menu-opened', open);
    document.body.classList.toggle('-menu-opened', open);
    if (!open) closeSubmenu();
  }

  document.querySelector('.menu-toggle').addEventListener('click', () => {
    setMenu(!layout.classList.contains('-menu-opened'));
  });
  document.querySelectorAll('.close-menu').forEach(button => {
    button.addEventListener('click', () => setMenu(false));
  });
  menu.querySelectorAll('.submenu-header .icon-button:not(.close-menu)').forEach(button => {
    button.setAttribute('aria-label', 'Назад');
    button.addEventListener('click', closeSubmenu);
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) closeSubmenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') setMenu(false);
  });

  const contactIntro = document.querySelector('#contact-intro');
  const contactTrigger = document.querySelector('.contact-widget-ai > button');

  if (contactIntro && contactTrigger) {
    function setContactIntro(open) {
      contactIntro.hidden = !open;
      contactTrigger.setAttribute('aria-expanded', String(open));
    }

    contactTrigger.addEventListener('click', () => setContactIntro(contactIntro.hidden));
    contactIntro.querySelectorAll('button').forEach(button => {
      button.addEventListener('click', () => {
        setContactIntro(false);
        contactTrigger.focus();
      });
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !contactIntro.hidden) setContactIntro(false);
    });
  }

  const cookies = document.querySelector('#accept-cookies');
  cookies.hidden = localStorage.getItem('fsk-preview-cookies') === 'accepted';
  cookies.querySelector('button').addEventListener('click', () => {
    cookies.hidden = true;
    localStorage.setItem('fsk-preview-cookies', 'accepted');
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializePreview, { once: true });
} else {
  initializePreview();
}
