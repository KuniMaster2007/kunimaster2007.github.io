import { translations, state } from './config.js';

export function initLanguage(onLangChange) {
  const savedLang = localStorage.getItem('language');
  if (savedLang && (savedLang === 'ru' || savedLang === 'en')) {
    state.currentLang = savedLang;
  } else {
    const sysLang = navigator.language || navigator.userLanguage || 'en';
    state.currentLang = sysLang.toLowerCase().startsWith('ru') ? 'ru' : 'en';
  }
  applyLanguage(onLangChange);
}

export function applyLanguage(onLangChange) {
  const langBtns = [
    document.getElementById('langToggleBtn'), 
    document.getElementById('welcomeLangBtn')
  ];
  
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (translations[state.currentLang][key]) {
      el.textContent = translations[state.currentLang][key];
    }
  });

  langBtns.forEach(btn => {
    if (btn) btn.textContent = state.currentLang === 'ru' ? 'RU' : 'EN';
  });

  updateThemeButtonText();

  if (typeof onLangChange === 'function') {
    onLangChange();
  }
}

export function toggleLanguage(onLangChange) {
  state.currentLang = state.currentLang === 'ru' ? 'en' : 'ru';
  localStorage.setItem('language', state.currentLang);
  applyLanguage(onLangChange);
}

function updateThemeButtonText() {
  const themeBtns = [
    document.getElementById('themeToggleBtn'), 
    document.getElementById('welcomeThemeBtn')
  ];
  
  const savedTheme = localStorage.getItem('theme');
  const isDark = document.body.classList.contains('dark-theme');
  
  let labelText = '';
  if (!savedTheme) {
    labelText = isDark 
      ? translations[state.currentLang].themeSystemDark 
      : translations[state.currentLang].themeSystemLight;
  } else {
    labelText = isDark 
      ? translations[state.currentLang].themeLight 
      : translations[state.currentLang].themeDark;
  }

  themeBtns.forEach(btn => {
    if (btn) btn.textContent = labelText;
  });
}

export function initTheme() {
  const savedTheme = localStorage.getItem('theme');
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

  const shouldBeDark = savedTheme ? savedTheme === 'dark' : mediaQuery.matches;

  if (shouldBeDark) {
    document.body.classList.add('dark-theme');
  } else {
    document.body.classList.remove('dark-theme');
  }

  updateThemeButtonText();

  mediaQuery.addEventListener('change', (e) => {
    if (!localStorage.getItem('theme')) {
      if (e.matches) {
        document.body.classList.add('dark-theme');
      } else {
        document.body.classList.remove('dark-theme');
      }
      updateThemeButtonText();
    }
  });
}

export function toggleTheme() {
  const savedTheme = localStorage.getItem('theme');
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  
  if (!savedTheme) {
    localStorage.setItem('theme', 'dark');
    document.body.classList.add('dark-theme');
  } else if (savedTheme === 'dark') {
    localStorage.setItem('theme', 'light');
    document.body.classList.remove('dark-theme');
  } else {
    localStorage.removeItem('theme');
    if (mediaQuery.matches) {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
  }

  updateThemeButtonText();
}