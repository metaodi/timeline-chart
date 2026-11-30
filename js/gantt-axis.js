/**
 * Language of the time axis. Pele writes month and weekday names in English
 * (`%b`, `%B`, `%a`, `%A` of the axis format) and has no locale option, so the
 * labels are translated after rendering (preview and export alike).
 */

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const NAMES = {
  de: {
    months: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
    monthsShort: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'],
    days: ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'],
    daysShort: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
  },
};

/** English name → name in each language (full names before abbreviations). */
const TABLES = Object.fromEntries(
  Object.entries(NAMES).map(([lang, n]) => [
    lang,
    new Map([
      ...MONTHS.map((m, i) => [m, n.months[i]]),
      ...DAYS.map((d, i) => [d, n.days[i]]),
      ...MONTHS.map((m, i) => [m.slice(0, 3), n.monthsShort[i]]),
      ...DAYS.map((d, i) => [d.slice(0, 3), n.daysShort[i]]),
    ]),
  ]),
);
const WORDS = new RegExp(`\\b(${[...TABLES.de.keys()].join('|')})\\b`, 'g');

/**
 * Translates the English month and weekday names in an axis label.
 * @param {string} text label as Pele writes it ("Mar 2027", "05 Oct")
 * @param {string} lang '' (English, unchanged) or a key of NAMES ('de')
 */
export function translateDateLabel(text, lang) {
  const table = TABLES[lang];
  return table ? String(text).replace(WORDS, (w) => table.get(w)) : text;
}

/**
 * Translates the tick labels of a rendered gantt chart (`state.gantt.axisLang`).
 * @param {SVGSVGElement} svg rendered Pele diagram
 * @param {object} state app state
 */
export function localizeAxis(svg, state) {
  const lang = state?.mode === 'gantt' ? state.gantt?.axisLang : '';
  if (!svg || !TABLES[lang]) return;
  for (const t of svg.querySelectorAll('.pele-axis text')) {
    const text = translateDateLabel(t.textContent, lang);
    if (text !== t.textContent) t.textContent = text;
  }
}
