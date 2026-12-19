import en from './locales/en.json';
import zhHant from './locales/zh-Hant.json';

const catalogs = {
  en,
  'zh-Hant': zhHant,
};

const STORAGE_KEY = 'bey-launch-lang';

export function normalizeLang(value) {
  if (!value) return null;
  const raw = String(value);
  if (raw === 'zh-Hant' || raw.toLowerCase().startsWith('zh')) return 'zh-Hant';
  if (raw === 'en' || raw.toLowerCase().startsWith('en')) return 'en';
  return null;
}

function readSaved() {
  try {
    return normalizeLang(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

let current =
  readSaved() ||
  normalizeLang(typeof navigator !== 'undefined' ? navigator.language : 'en') ||
  'en';

export function getLang() {
  return current;
}

export function otherLang() {
  return current === 'en' ? 'zh-Hant' : 'en';
}

export function setLang(next) {
  current = normalizeLang(next) || 'en';
  try {
    localStorage.setItem(STORAGE_KEY, current);
  } catch {
    /* ignore quota / private mode */
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = current;
  }
  return current;
}

function lookup(catalog, key) {
  return key.split('.').reduce((acc, part) => (acc == null ? acc : acc[part]), catalog);
}

export function t(key, vars) {
  const raw = lookup(catalogs[current], key) ?? lookup(catalogs.en, key) ?? key;
  if (typeof raw !== 'string') return raw;
  if (!vars) return raw;
  return raw.replace(/\{(\w+)\}/g, (_, name) => (vars[name] ?? `{${name}}`));
}
