import assert from 'node:assert/strict';
import { test } from 'node:test';
import { classify, renderNotes } from './notes.mjs';

test('a conventional subject keeps its scope and pull request number, and a plain one is other', () => {
  assert.deepEqual(classify('feat(gateway): handoff packet (W10) (#25)'), {
    section: 'feat',
    text: 'gateway: handoff packet (W10) (#25)',
  });
  assert.deepEqual(classify('fix: expired invite (#20)'), {
    section: 'fix',
    text: 'expired invite (#20)',
  });
  assert.deepEqual(classify('Handle both socket data types'), {
    section: 'other',
    text: 'Handle both socket data types',
  });
  // A prefix that is not a known type is words, not a section.
  assert.equal(classify('wip: something').section, 'other');
});

test('a "!" marks a breaking change, which is listed first', () => {
  const notes = renderNotes(['fix: a', 'feat(api)!: drop v1']);
  assert.ok(notes.indexOf('## Breaking changes') < notes.indexOf('## Fixes'));
  assert.ok(notes.includes('- api: drop v1'));
});

test('sections follow a fixed order, empty ones are left out, and blank lines are ignored', () => {
  const notes = renderNotes([
    '',
    'docs: d',
    'Plain words',
    'test(x): t',
    'feat: f',
    'deps: Bump a from 1 to 2',
  ]);
  const order = [
    '## Features',
    '## Dependencies',
    '## Documentation',
    '## Maintenance',
    '## Other changes',
  ];
  assert.deepEqual(
    order.map((heading) => notes.indexOf(heading)).sort((a, b) => a - b),
    order.map((h) => notes.indexOf(h)),
  );
  assert.ok(!notes.includes('## Fixes'));
  assert.ok(notes.includes('- x: t'));
});

test('no commits gives a plain sentence, not an empty list', () => {
  assert.match(renderNotes([]), /No changes between these refs\./);
});
