/* Progressive enhancement for article navigation and charts. Content remains static HTML. */
(() => {
  'use strict';
  const sectionIds = ['abstract', 'method', 'results', 'localization', 'tokens', 'limitations', 'data', 'cite'];
  const articleSections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
  const navigationTemplate = document.createElement('nav');
  navigationTemplate.className = 'paper-nav';
  const nav = navigationTemplate;
  nav.innerHTML = '<div class="paper-nav-title">Research note</div>';
  for (const section of articleSections) {
    const link = document.createElement('a');
    link.href = '#' + section.id;
    link.dataset.sectionLink = section.id;
    const label = section.querySelector('.section-label');
    const number = label?.firstElementChild?.textContent || '';
    const title = label?.lastElementChild?.textContent || '';
    const numberSpan = document.createElement('span');
    numberSpan.textContent = number;
    const titleText = document.createTextNode(title);
    link.append(numberSpan);
    nav.append(link);
  }
  const download = document.createElement('a');
  download.className = 'nav-download';
  download.href = 'data/table1.xlsx';
  download.dataset.en = 'Source workbook · XLSX';
  download.dataset.zh = '原始工作簿 · XLSX';
  download.textContent = download.dataset.en;
  nav.append(download);
  let navigationLinks = [...document.querySelectorAll('a[href^="#"]')]
    .filter((link) => sectionIds.includes(link.getAttribute('href').slice(1)));
  function restoreTableSemanticsAfterTranslation() {
    document.querySelectorAll('.table-wrap th:not([scope])').forEach((header) => {
      header.scope = header.closest('thead') ? 'col' : 'row';
    });
  }
  document.querySelectorAll('.navigator').forEach((node) => node.remove());
  document.querySelectorAll('.article-body, .wide-figure, .additional-figures').forEach((node) => {
    node.style.removeProperty('grid-row');
  });
  document.querySelectorAll('.language-switch button').forEach((button) => {
    button.addEventListener('click', (event) => {
      requestNavigationLanguage();
      window.setTimeout(restoreTableSemanticsAfterTranslation, 0);
    });
  });
  restoreTableSemanticsAfterTranslation();
  const mobileContents = document.querySelector('.mobile-contents');
  const desktopContents = document.querySelector('.article-toc');
  desktopContents?.after(mobileContents);
  for (const section of articleSections.filter((element) => element.id !== 'abstract')) {
    const navClone = navigationTemplate.cloneNode(true);
    navClone.querySelectorAll('a').forEach((link) => {
      if (link.dataset.sectionLink) {
        link.href = '#' + link.dataset.sectionLink;
        const title = document.getElementById(link.dataset.sectionLink)?.querySelector('.section-label span:last-child')?.textContent || '';
        link.append(document.createTextNode(title));
        navigationLinks.push(link);
      } else if (link.classList.contains('nav-download')) {
        link.dataset.en = 'Source workbook · XLSX';
        link.dataset.zh = '原始工作簿 · XLSX';
        link.textContent = link.dataset.en;
        link.setAttribute('download', '');
      }
    });
    const aside = document.createElement('aside');
    aside.className = 'navigator';
    aside.setAttribute('aria-label', 'Article sections / 文章章节');
    aside.dataset.enLabel = 'Article sections';
    aside.dataset.zhLabel = '文章章节';
    aside.append(navClone);
    // Navigation is auxiliary to the reading column, never a grid row.
    // Keep exactly one menu outside article sections to avoid stretching short ones.
    if (!document.querySelector('main > .reading-navigation')) {
      aside.remove();
    }
  }
  function requestNavigationLanguage() {
    document.querySelectorAll('.navigator a[data-en][data-zh]').forEach((link) => {
      const lang = document.documentElement.lang === 'zh-CN' ? 'zh' : 'en';
      link.textContent = link.dataset[lang];
      navigationTemplate.querySelector(`.nav-download`).textContent = link.dataset[lang];
    });
  }
  requestNavigationLanguage();
  const currentSectionForScroll = () => {
    const threshold = Math.min(window.innerHeight * .32, 290);
    let active = articleSections[0];
    for (const section of articleSections) {
      if (section.getBoundingClientRect().top <= threshold) active = section;
    }
    if (window.scrollY < 180) active = null;
    const current = active?.id || null;
    navigationLinks.forEach((link) => {
      if (link.getAttribute('href') === '#' + current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };
  let frame = null;
  const requestUpdate = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      currentSectionForScroll();
      frame = null;
    });
  };
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(requestUpdate, { rootMargin: '0px 0px -50% 0px', threshold: [0, 1] });
    articleSections.forEach((section) => observer.observe(section));
  }
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
  requestUpdate();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || !sectionIds.includes(link.getAttribute('href').slice(1))) return;
    if (link.closest('.mobile-contents')) link.closest('details').removeAttribute('open');
    window.setTimeout(requestUpdate, reducedMotion.matches ? 0 : 160);
  });

  // A direct download for source XLSX data preserves exactly the original bytes.
  document.querySelectorAll('.table-wrap').forEach((wrapper) => {
    const table = wrapper.querySelector('table');
    if (!table) return;
    const region = wrapper.parentElement;
    region.setAttribute('tabindex', '0');
    region.setAttribute('role', 'region');
    region.setAttribute('aria-label', 'Scrollable research table');
    region.dataset.enLabel = 'Scrollable research table';
    region.dataset.zhLabel = '可滚动的研究数据表';
    table.querySelectorAll('th').forEach((header) => {
      header.scope = header.closest('thead') ? 'col' : 'row';
    });
    const hint = document.createElement('p');
    hint.className = 'table-hint';
    hint.setAttribute('role', 'note');
    hint.dataset.en = 'Scroll horizontally to inspect all columns. The first column stays visible.';
    hint.dataset.zh = '横向滚动查看全部列；首列保持可见。';
    hint.textContent = hint.dataset.en;
    wrapper.after(hint);
  });

  const dialog = document.createElement('dialog');
  dialog.className = 'figure-dialog';
  dialog.setAttribute('aria-label', 'Expanded research figure');
  dialog.innerHTML = '<div class="dialog-header"><div><span class="dialog-label">RESEARCH FIGURE</span><h2></h2><p></p></div><button class="dialog-close" type="button" aria-label="Close figure">×</button></div><img alt=""><div class="dialog-footer"><span class="dialog-instruction"></span><a target="_blank" rel="noopener"></a></div>';
  document.body.append(dialog);
  const closeButton = dialog.querySelector('.dialog-close');
  const figureImage = dialog.querySelector('img');
  const figureLink = dialog.querySelector('.dialog-footer a');
  const figureTitle = dialog.querySelector('h2');
  const figureInstructions = dialog.querySelector('.dialog-instruction');
  let trigger = null;
  function setDialogText() {
    const isChinese = document.documentElement.lang === 'zh-CN';
    dialog.setAttribute('aria-label', isChinese ? '放大研究图表' : 'Expanded research figure');
    dialog.querySelector('.dialog-label').textContent = isChinese ? '研究图表' : 'RESEARCH FIGURE';
    closeButton.setAttribute('aria-label', isChinese ? '关闭图表' : 'Close figure');
    figureInstructions.textContent = isChinese ? 'Esc / 点击背景关闭' : 'Esc / Backdrop to close';
    figureLink.textContent = isChinese ? '单独打开 SVG ↗' : 'Open SVG separately ↗';
  }
  document.querySelectorAll('.wide-figure > a[href$=".svg"], .additional-figures figure > a[href$=".svg"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0 || !HTMLDialogElement.prototype.showModal) return;
      event.preventDefault();
      trigger = link;
      const image = link.querySelector('img');
      const caption = link.closest('figure')?.querySelector('figcaption')?.textContent || '';
      figureImage.src = image.src;
      figureImage.alt = image.alt;
      figureTitle.textContent = link.closest('figure')?.querySelector('h2,h3')?.textContent || 'Study outcome figure';
      figureLink.href = link.href;
      setDialogText();
      dialog.querySelector('.dialog-header p').textContent = caption;
      dialog.showModal();
      closeButton.focus();
      document.body.classList.add('dialog-open');
    });
  });
  const closeDialog = () => {
    dialog.close();
    document.body.classList.remove('dialog-open');
    trigger?.focus({ preventScroll: true });
  };
  closeButton.addEventListener('click', closeDialog);
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const first = closeButton;
    const last = figureLink;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeDialog();
  });
  dialog.addEventListener('click', (event) => {
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeDialog();
  });
  // Let explicit language preferences win over storage, even when moving back to the home URL.
  const requestedLanguage = new URLSearchParams(window.location.search).get('lang');
  if (requestedLanguage === 'en' || requestedLanguage === 'zh') {
    document.getElementById(`lang-${requestedLanguage}`)?.setAttribute('data-explicit', 'true');
  }
})();
