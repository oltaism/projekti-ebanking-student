// Translation system based on plain JavaScript objects.
// t("dashboard.welcome", { name: "Arta" }) -> "Mirë se erdhët, Arta"

import sq from './sq.js';
import en from './en.js';
import { fill } from '../utils/format.js';

export const dictionaries = { sq, en };
export const languages = [
  { code: 'sq', label: 'Shqip' },
  { code: 'en', label: 'English' },
];

/** Reads a nested value with a dotted path: lookup(obj, "a.b.c"). */
function lookup(dictionary, key) {
  return key.split('.').reduce((node, part) => (node && node[part] !== undefined ? node[part] : undefined), dictionary);
}

export function createTranslator(language) {
  const dictionary = dictionaries[language] || dictionaries.sq;
  return function t(key, params) {
    const value = lookup(dictionary, key) ?? lookup(dictionaries.en, key);
    if (typeof value !== 'string') return key;
    return params ? fill(value, params) : value;
  };
}
