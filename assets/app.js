(() => {
  'use strict';
  const title = {
    en: 'KV Tensor Bit-Flips in Quantized LLM Inference',
    zh: '量化大模型推理中的 KV 张量比特翻转',
  };
  // Keep immutable, independent templates. A language switch never reads a
  // section's translated DOM as its next source, and prior locale/storage
  // state cannot determine which template is selected.
  const originalSectionTemplates = Object.fromEntries(
    [...document.querySelectorAll('[data-section]')].map((element, index) => {
      const key = element.dataset.section || `section-${index}`;
      element.dataset.section = key;
      const curated = window.ARTICLE_EN_MINIMAL?.[key];
      return [key, typeof curated === 'string' ? curated : element.innerHTML];
    })
  );
  const sections = [...document.querySelectorAll('[data-section]')];
  const curatedEnglishTemplates = window.ARTICLE_EN_MINIMAL || originalSectionTemplates;
  function setLanguage(language) {
    const lang = language === 'zh' ? 'zh' : 'en';
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.querySelectorAll('[data-en][data-zh]').forEach((element) => {
      element.innerHTML = element.dataset[lang];
    });
    document.querySelectorAll('[data-en-label]').forEach((element) => {
      element.setAttribute('aria-label', element.dataset[`${lang}Label`]);
    });
    sections.forEach((element) => {
      const template = lang === 'zh'
        ? window.ARTICLE_ZH?.[element.dataset.section]
        : curatedEnglishTemplates[element.dataset.section];
      if (typeof template === 'string') element.innerHTML = template;
    });
    document.title = title[lang];
    const description = document.querySelector('meta[name="description"]');
    description.content = lang === 'zh'
      ? '在 Qwen2.5-7B-Instruct 上对比 BF16、W8A8、GPTQ-W4A16 与 AWQ-W4A16 的 K/V 张量比特注入实验，分析静默数据损坏、崩溃和容错。'
      : 'A study of silent data corruption after K/V tensor bit-flip injection in Qwen2.5-7B-Instruct across BF16, W8A8, GPTQ-W4A16 and AWQ-W4A16.';
    ['en', 'zh'].forEach((id) => {
      const pressed = id === lang ? 'true' : 'false';
      document.getElementById(`lang-${id}`).setAttribute('aria-pressed', pressed);
      const group = document.querySelector('.language-switch');
      group.setAttribute('aria-label', lang === 'zh' ? '选择语言 / Language' : 'Language / 选择语言');
    });
    try { localStorage.setItem('kv-post-language', lang); } catch (_) { /* Private mode remains usable. */ }
  }
  document.getElementById('lang-en').addEventListener('click', () => setLanguage('en'));
  document.getElementById('lang-zh').addEventListener('click', () => setLanguage('zh'));
  let language = 'en';
  const requested = new URLSearchParams(window.location.search).get('lang');
  if (requested === 'zh' || requested === 'en') {
    language = requested;
  } else {
    try { language = localStorage.getItem('kv-post-language') || 'en'; } catch (_) { /* Use English. */ }
  }
  setLanguage(language);
  let timer;
  document.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-copy]');
    if (!button) return;
    const source = document.querySelector(button.dataset.copy);
    try {
      await navigator.clipboard.writeText(source.textContent);
      const toast = document.getElementById('toast');
      toast.textContent = document.documentElement.lang === 'zh-CN' ? '引用已复制到剪贴板' : 'Citation copied to clipboard';
      toast.classList.add('visible');
      clearTimeout(timer);
      timer = setTimeout(() => toast.classList.remove('visible'), 2700);
    } catch (_) {
      window.getSelection().selectAllChildren(source);
    }
  });
})();
