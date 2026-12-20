// Applies the language and theme preferences to the <html> element and
// returns the translation function for the selected language.

import { useEffect, useMemo } from 'react';
import { createTranslator } from '../translations/index.js';

export function usePreferences(preferences, pageTitleKey) {
  const t = useMemo(() => createTranslator(preferences.language), [preferences.language]);

  useEffect(() => {
    // <html> is outside the React tree, so setting attributes here is safe.
    document.documentElement.lang = preferences.language;
    document.documentElement.dataset.theme = preferences.theme;
  }, [preferences.language, preferences.theme]);

  useEffect(() => {
    if (pageTitleKey) document.title = t(pageTitleKey);
  }, [t, pageTitleKey]);

  return t;
}
