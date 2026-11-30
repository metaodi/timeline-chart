import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toMermaid, normalize, peleFontSize, TEXT_SIZES } from '../js/model.js';
import { parseMermaid } from '../js/parser.js';
import { milestoneSpan } from '../js/gantt.js';
import { stackLabels } from '../js/gantt-deadlines.js';

const timeline = (extra) => ({ mode: 'timeline', periods: [{ label: '2027', events: ['A'] }], ...extra });
const gantt = (extra) => ({ mode: 'gantt', gantt: { sections: [{ name: 'W', tasks: [{ name: 'A', type: 'task', from: '2027-01-01', to: '2027-01-31' }] }] }, ...extra });

test('text size: 100 % by default, only known sizes are kept', () => {
  assert.deepEqual(TEXT_SIZES, [100, 125, 150]);
  assert.equal(normalize({}).textSize, 100);
  assert.equal(normalize({ textSize: 150 }).textSize, 150);
  assert.equal(normalize({ textSize: '125' }).textSize, 125);
  assert.equal(normalize({ textSize: 130 }).textSize, 100);
});

test("text size: Pele's fontSize option (16px base)", () => {
  assert.equal(peleFontSize({ textSize: 100 }), 16);
  assert.equal(peleFontSize({ textSize: 125 }), 20);
  assert.equal(peleFontSize({ textSize: 150 }), 24);
  assert.equal(peleFontSize({}), 16);
});

test('text size: kept as a frontmatter comment and read back (timeline and gantt)', () => {
  for (const make of [timeline, gantt]) {
    const code = toMermaid(make({ textSize: 125 }));
    assert.match(code, /^---\nconfig:\n(.*\n)*? {2}# timeline-builder text-size: 125\n/);
    assert.equal(parseMermaid(code).timeline.textSize, 125);
    // 100 % writes nothing
    assert.doesNotMatch(toMermaid(make({})), /text-size/);
    assert.equal(parseMermaid(toMermaid(make({}))).timeline.textSize, 100);
  }
  assert.equal(parseMermaid(toMermaid(gantt({ textSize: 150 })).replace('text-size: 150', 'text-size: 90')).timeline.textSize, 100);
});

test('text size: milestone ranges and deadline label stacking grow with the text', () => {
  assert.equal(milestoneSpan('Release', 10, 1.5), Math.ceil(((7 * 7.5 + 40) * 1.5) / 10));
  assert.ok(milestoneSpan('Release', 10, 1.5) > milestoneSpan('Release', 10));
  const labels = [{ x0: 0, x1: 100, y: 100, lines: 2 }, { x0: 50, x1: 150, y: 130, lines: 1 }];
  const [, at13] = stackLabels(labels);
  const [, at19] = stackLabels(labels, 19.5);
  assert.ok(at19 > at13, `${at19} > ${at13}`);
});
