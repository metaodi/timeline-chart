/**
 * Line breaks in deadline labels. A deadline name may contain `<br>` (as in
 * Mermaid). Pele draws it as a space on one line, so after rendering the label
 * is split into lines, labels below it move down where they would overlap, and
 * the chart grows. Only deadlines: their labels sit below the axis with room to
 * grow; bars and milestones keep a single line.
 */

const SVG = 'http://www.w3.org/2000/svg';
/** `<br>`, `<br/>`, `<br />` in any case. */
const LINE_BREAK = /<br\s*\/?>/gi;
const FONT = 13; // Pele's size of deadline labels at 100 % (the Text size setting scales it)
const GAP = 6; // horizontal space kept between labels
const V_GAP = 3; // vertical space between a label and one moved below it
/** Line height and extent above / below the baseline for a font size. */
const metrics = (font) => ({ lineH: (font * 16) / 13, ascent: font * 0.8, descent: font * 0.25 });

/** Lines of a label: split at `<br>`, empty lines dropped. */
export function labelLines(name) {
  return String(name ?? '')
    .split(LINE_BREAK)
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

/** The name on one line (`<br>` → space), for tooltips and footnotes. */
export function plainName(name) {
  return labelLines(name).join(' ');
}

/**
 * Stacks label boxes: each keeps its place unless it overlaps one placed
 * before it (in reading order: top to bottom, left to right); then it moves
 * down below that one.
 * @param {{ x0: number, x1: number, y: number, lines: number }[]} labels y = baseline of the first line
 * @param {number} [font] font size of the labels (px)
 * @returns {number[]} new baselines, in the order given
 */
export function stackLabels(labels, font = FONT) {
  const { lineH: LINE_H, ascent: ASCENT, descent: DESCENT } = metrics(font);
  const order = labels.map((l, i) => i).sort((a, b) => labels[a].y - labels[b].y || labels[a].x0 - labels[b].x0);
  const placed = [];
  const ys = [];
  for (const i of order) {
    const l = labels[i];
    const height = (l.lines - 1) * LINE_H + ASCENT + DESCENT;
    let y = l.y;
    for (let moved = true; moved; ) {
      moved = false;
      for (const p of placed) {
        const top = y - ASCENT;
        if (l.x0 < p.x1 + GAP && p.x0 < l.x1 + GAP && top < p.bottom && p.top < top + height) {
          y = p.bottom + V_GAP + ASCENT;
          moved = true;
        }
      }
    }
    placed.push({ x0: l.x0, x1: l.x1, top: y - ASCENT, bottom: y - ASCENT + height });
    ys[i] = y;
  }
  return ys;
}

/**
 * Splits deadline labels with `<br>` into lines (`text.pele-vert-label`, by
 * data-id `g<section>t<index>`), restacks the labels and grows the viewBox.
 * @param {SVGSVGElement} svg rendered Pele gantt chart
 * @param {object} state app state
 */
export function breakDeadlineLabels(svg, state) {
  const g = state?.mode === 'gantt' ? state.gantt : null;
  if (!svg || !g) return;
  const labels = [...svg.querySelectorAll('text.pele-vert-label[data-id]')].map((el) => {
    const m = /^g(\d+)t(\d+)$/.exec(el.dataset.id);
    const task = m ? g.sections?.[Number(m[1])]?.tasks?.[Number(m[2])] : null;
    return { el, lines: task?.type === 'deadline' ? labelLines(task.name) : [] };
  });
  if (!labels.some((l) => l.lines.length > 1)) return;
  const font = Number(svg.querySelector('.pele-vert-labels')?.getAttribute('font-size')) || FONT;
  const { lineH: LINE_H } = metrics(font);

  const boxes = labels.map(({ el, lines }) => {
    const x = Number(el.getAttribute('x')) || 0;
    const y = Number(el.getAttribute('y')) || 0;
    if (lines.length > 1) {
      el.textContent = '';
      lines.forEach((line, i) => {
        const t = document.createElementNS(SVG, 'tspan');
        t.setAttribute('x', String(x));
        if (i) t.setAttribute('dy', String(LINE_H));
        t.textContent = line;
        el.append(t);
      });
    }
    const texts = lines.length > 1 ? lines : [el.textContent];
    const width = Math.max(...texts.map((s, i) => measure(el, i, s, lines.length > 1, font)));
    const anchor = el.getAttribute('text-anchor') || 'start';
    const x0 = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
    return { x0, x1: x0 + width, y, lines: Math.max(1, texts.length) };
  });

  const ys = stackLabels(boxes, font);
  let oldBottom = -Infinity;
  let newBottom = -Infinity;
  boxes.forEach((b, i) => {
    oldBottom = Math.max(oldBottom, b.y);
    newBottom = Math.max(newBottom, ys[i] + (b.lines - 1) * LINE_H);
    if (ys[i] !== b.y) labels[i].el.setAttribute('y', String(Math.round(ys[i] * 100) / 100));
  });
  const grow = newBottom - oldBottom;
  if (grow <= 0) return;
  const vb = svg.viewBox?.baseVal;
  const width = vb?.width || Number(svg.getAttribute('width')) || 800;
  const height = (vb?.height || Number(svg.getAttribute('height')) || 400) + Math.ceil(grow);
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  if (svg.hasAttribute('height')) svg.setAttribute('height', String(height));
}

/** Width of a label (line i), measured when the SVG is laid out, estimated otherwise. */
function measure(el, i, text, split, font) {
  try {
    const node = split ? el.children[i] : el;
    const w = node?.getComputedTextLength?.();
    if (w > 0) return w;
  } catch {
    /* not laid out */
  }
  return text.length * font * 0.58;
}
