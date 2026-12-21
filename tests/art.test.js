import test from 'node:test';
import assert from 'node:assert/strict';
import { DESIGNS, renderDesign, renderSpare } from '../js/art.js';

test('hell に必要な35種がある', () => assert.equal(DESIGNS.length, 35));

test('どの2種も、形・色・表情・小物のうち2つ以上が違う', () => {
  const keys = ['shape', 'color', 'face', 'item'];
  DESIGNS.forEach((a, i) => DESIGNS.slice(i + 1).forEach((b) => {
    const diff = keys.filter((k) => a[k] !== b[k]).length;
    assert.ok(diff >= 2, `${a.name} と ${b.name} が似すぎ`);
  }));
  assert.equal(new Set(DESIGNS.map((d) => d.name)).size, 35);
});

test('全絵柄が欠けなくSVGになる', () => {
  const all = [...DESIGNS.map((_, i) => renderDesign(i)), renderSpare()];
  for (const svg of all) {
    assert.match(svg, /^<svg[\s\S]*<\/svg>$/);
    assert.doesNotMatch(svg, /undefined|NaN/);
  }
  assert.equal(new Set(all).size, 36);
});
