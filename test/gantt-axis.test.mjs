import { test } from 'node:test';
import assert from 'node:assert/strict';
import { translateDateLabel } from '../js/gantt-axis.js';
import { toMermaid, normalize } from '../js/model.js';
import { parseMermaid } from '../js/parser.js';

test('axis labels: English month and weekday names become German', () => {
  const de = (t) => translateDateLabel(t, 'de');
  assert.deepEqual(['Jan 2027', 'Mar 2027', 'May 2027', 'Oct 27', '05 Dec'].map(de), ['Jan 2027', 'Mär 2027', 'Mai 2027', 'Okt 27', '05 Dez']);
  assert.deepEqual(['January 2027', 'March', 'October', 'December 2027'].map(de), ['Januar 2027', 'März', 'Oktober', 'Dezember 2027']);
  assert.deepEqual(['Mon 05', 'Thursday', 'Sun'].map(de), ['Mo 05', 'Donnerstag', 'So']);
  // numbers and other text stay; only whole words are replaced
  assert.deepEqual(['01.2027', 'KW 12', 'Mayday', 'Sprint 3'].map(de), ['01.2027', 'KW 12', 'Mayday', 'Sprint 3']);
});

test('axis labels: English (or an unknown language) leaves the text unchanged', () => {
  assert.equal(translateDateLabel('Mar 2027', ''), 'Mar 2027');
  assert.equal(translateDateLabel('Mar 2027', 'xx'), 'Mar 2027');
});

test('axis language: kept in a Mermaid comment and read back', () => {
  const plan = (g) => ({ mode: 'gantt', gantt: { sections: [{ name: 'W', tasks: [{ name: 'A', type: 'task', from: '2027-01-01', to: '2027-01-31' }] }], ...g } });
  const code = toMermaid(plan({ axisLang: 'de' }));
  assert.match(code, /\n  %% axis-language de\n/);
  assert.equal(parseMermaid(code).timeline.gantt.axisLang, 'de');
  // English is the default and writes nothing
  assert.doesNotMatch(toMermaid(plan({})), /axis-language/);
  assert.equal(parseMermaid(toMermaid(plan({}))).timeline.gantt.axisLang, '');
  // unknown values are dropped
  assert.equal(normalize(plan({ axisLang: 'fr' })).gantt.axisLang, '');
  assert.doesNotMatch(toMermaid(plan({ axisLang: 'fr' })), /axis-language/);
  assert.equal(parseMermaid(code.replace('axis-language de', 'axis-language xx')).timeline.gantt.axisLang, '');
});
