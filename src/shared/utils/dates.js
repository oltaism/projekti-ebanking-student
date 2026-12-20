// Date helpers. Dates are stored as ISO strings (e.g. "2026-12-11T09:30:00").

const LOCALES = { sq: 'sq-AL', en: 'en-GB' };

// Some browsers (e.g. embedded Chromium builds) ship without Albanian locale
// data. In that case Intl silently falls back to English, so we format with
// en-GB (same day-month-year order) and swap in the Albanian names ourselves.
const SQ_SUPPORTED = Intl.DateTimeFormat.supportedLocalesOf(['sq']).length > 0;
const SQ_MONTHS = ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor'];
const SQ_MONTHS_SHORT = ['jan', 'shk', 'mar', 'pri', 'maj', 'qer', 'korr', 'gush', 'sht', 'tet', 'nën', 'dhj'];
const SQ_WEEKDAYS = ['e diel', 'e hënë', 'e martë', 'e mërkurë', 'e enjte', 'e premte', 'e shtunë'];
const SQ_WEEKDAYS_SHORT = ['Die', 'Hën', 'Mar', 'Mër', 'Enj', 'Pre', 'Sht'];

/** Intl date formatting with a manual Albanian fallback. */
function formatWithLocale(date, language, options) {
  if (language !== 'sq' || SQ_SUPPORTED) {
    return new Intl.DateTimeFormat(LOCALES[language] || LOCALES.en, options).format(date);
  }
  const longNames = options.month === 'long';
  return new Intl.DateTimeFormat('en-GB', options)
    .formatToParts(date)
    .map((part) => {
      if (part.type === 'month' && !/^\d+$/.test(part.value)) {
        return (longNames ? SQ_MONTHS : SQ_MONTHS_SHORT)[date.getMonth()];
      }
      if (part.type === 'weekday') {
        return (options.weekday === 'long' ? SQ_WEEKDAYS : SQ_WEEKDAYS_SHORT)[date.getDay()];
      }
      if (part.type === 'dayPeriod') return '';
      return part.value;
    })
    .join('')
    .trim();
}

/** Returns an ISO string for a date that is `days` days before `fromDate`. */
export function daysAgoISO(days, hour = 10, minute = 0, fromDate = new Date()) {
  const date = new Date(fromDate);
  date.setDate(date.getDate() - days);
  date.setHours(hour, minute, 0, 0);
  return toLocalISO(date);
}

/** Returns an ISO string for a date that is `days` days after today. */
export function daysFromNowISO(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(12, 0, 0, 0);
  return toLocalISO(date);
}

/** Local ISO string without the timezone suffix: "YYYY-MM-DDTHH:mm:ss". */
export function toLocalISO(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  );
}

export function nowISO() {
  return toLocalISO(new Date());
}

export function formatDate(iso, language = 'sq', options = { day: '2-digit', month: 'short', year: 'numeric' }) {
  return formatWithLocale(new Date(iso), language, options);
}

export function formatDateTime(iso, language = 'sq') {
  return formatDate(iso, language, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatTime(iso, language = 'sq') {
  return formatDate(iso, language, { hour: '2-digit', minute: '2-digit' });
}

/** "YYYY-MM" key used to group transactions by month. */
export function monthKey(iso) {
  return iso.slice(0, 7);
}

/** Short month label for a "YYYY-MM" key, e.g. "Dec". */
export function monthLabel(key, language = 'sq') {
  const [year, month] = key.split('-').map(Number);
  return formatWithLocale(new Date(year, month - 1, 1), language, { month: 'short' });
}

/** Long month label, e.g. "December 2026". */
export function monthLongLabel(key, language = 'sq') {
  const [year, month] = key.split('-').map(Number);
  return formatWithLocale(new Date(year, month - 1, 1), language, { month: 'long', year: 'numeric' });
}

/** Returns the last `count` month keys, oldest first, ending with the current month. */
export function lastMonthKeys(count, fromDate = new Date()) {
  const keys = [];
  for (let i = count - 1; i >= 0; i--) {
    const date = new Date(fromDate.getFullYear(), fromDate.getMonth() - i, 1);
    keys.push(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
  }
  return keys;
}

/** Groups by day label: "today", "yesterday" or the formatted date. */
export function relativeDayKey(iso) {
  const today = toLocalISO(new Date()).slice(0, 10);
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = toLocalISO(yesterdayDate).slice(0, 10);
  const day = iso.slice(0, 10);
  if (day === today) return 'today';
  if (day === yesterday) return 'yesterday';
  return day;
}
