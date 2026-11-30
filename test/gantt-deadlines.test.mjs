import { test } from 'node:test';
import assert from 'node:assert/strict';
import { labelLines, plainName, stackLabels } from '../js/gantt-deadlines.js';
import { toMermaid } from '../js/model.js';
import { parseMermaid } from '../js/parser.js';

test('deadline labels: <br> splits into lines, empty lines dropped', () => {
  assert.deepEqual(labelLines('Frist<br>Abgabe'), ['Frist', 'Abgabe']);
  assert.deepEqual(labelLines('A <br/> B<BR />C'), ['A', 'B', 'C']);
  assert.deepEqual(labelLines('<br>Code freeze<br><br>'), ['Code freeze']);
  assert.deepEqual(labelLines('Code freeze'), ['Code freeze']);
  assert.deepEqual(labelLines(''), []);
  assert.equal(plainName('Frist<br>Abgabe Bericht'), 'Frist Abgabe Bericht');
});

test('deadline labels: overlapping labels move down below a taller one', () => {
  const two = { x0: 0, x1: 100, y: 100, lines: 2 };
  // overlaps horizontally (Pele had put it one row = 20px lower): moves below both lines
  const [a, b] = stackLabels([two, { x0: 50, x1: 150, y: 120, lines: 1 }]);
  assert.equal(a, 100);
  assert.ok(b >= 100 + 16 + 13 * 0.2, `moved down: ${b}`);
  // far enough to the side: stays where Pele put it
  assert.deepEqual(stackLabels([two, { x0: 200, x1: 300, y: 100, lines: 1 }]), [100, 100]);
  // single lines in separate rows stay as they are
  assert.deepEqual(stackLabels([{ x0: 0, x1: 100, y: 100, lines: 1 }, { x0: 50, x1: 150, y: 120, lines: 1 }]), [100, 120]);
});

test('deadline names keep <br> in the Mermaid code and on import', () => {
  const state = { mode: 'gantt', gantt: { sections: [{ name: 'W', tasks: [{ name: 'Frist<br>Abgabe', type: 'deadline', from: '2027-02-01' }] }] } };
  const code = toMermaid(state);
  assert.match(code, /Frist<br>Abgabe : vert, g0t0,/);
  assert.equal(parseMermaid(code).timeline.gantt.sections[0].tasks[0].name, 'Frist<br>Abgabe');
});
